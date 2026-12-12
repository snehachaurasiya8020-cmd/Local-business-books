import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { STORAGE_KEY } from '../lib/storage';

interface StoredBusiness {
  id: string;
  name: string;
  typeLabel: string;
  kind: string;
  noteVisible: boolean;
}

interface StoredState {
  activeId: string;
  businesses: StoredBusiness[];
  data: Record<string, { dues: unknown[]; stock: unknown[]; summary: unknown }>;
}

function storedState(): StoredState {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as StoredState;
}

function setupUser() {
  return userEvent.setup({ delay: null });
}

async function openAddBusiness(user: ReturnType<typeof setupUser>) {
  const sidebar = screen.getByRole('complementary');
  await user.click(within(sidebar).getByRole('button', { name: /Add Business/ }));
  return screen.findByRole('dialog');
}

beforeEach(() => {
  localStorage.clear();
});

describe('+ Add Business flow', () => {
  it('creates a custom business type from a quick pick and makes it active', async () => {
    const user = setupUser();
    render(<App />);

    const dialog = await openAddBusiness(user);
    await user.click(within(dialog).getByRole('button', { name: /Dairy/ }));
    await user.type(within(dialog).getByLabelText('Business name'), 'Verma Dairy');
    await user.click(within(dialog).getByRole('button', { name: 'Create business' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Verma Dairy' })).toBeInTheDocument();
    expect(screen.getByText('Custom type')).toBeInTheDocument();
    expect(screen.getByText('Rakesh Kumar')).toBeInTheDocument();
    expect(screen.getByText('Full Cream Milk')).toBeInTheDocument();

    const saved = storedState();
    const created = saved.businesses.find((business) => business.name === 'Verma Dairy');
    expect(created?.kind).toBe('custom');
    expect(created?.typeLabel).toBe('Dairy');
    expect(saved.activeId).toBe(created?.id);
  });

  it('accepts any typed business type and keeps its books separate from built-in types', async () => {
    const user = setupUser();
    render(<App />);

    const dialog = await openAddBusiness(user);
    await user.type(within(dialog).getByLabelText('Business type'), 'Repair Shop');
    await user.type(within(dialog).getByLabelText('Business name'), 'Kumar Repair Works');
    await user.click(within(dialog).getByRole('button', { name: 'Create business' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Kumar Repair Works' })).toBeInTheDocument();
    expect(screen.getByText('No credit records yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '+ Add due' }));
    await user.type(screen.getByLabelText('Customer'), 'Suresh Mechanic');
    await user.type(screen.getByLabelText(/Credit/), '900');
    await user.click(screen.getByRole('button', { name: 'Save due' }));
    expect(screen.getByText('Suresh Mechanic')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '+ Add item' }));
    await user.type(screen.getByLabelText('Item'), 'Screen Guard');
    await user.type(screen.getByLabelText('In stock'), '2');
    await user.type(screen.getByLabelText('Reorder at'), '10');
    await user.click(screen.getByRole('button', { name: 'Save item' }));
    expect(screen.getByText('Screen Guard')).toBeInTheDocument();
    expect(screen.getByText('Low')).toBeInTheDocument();

    const sidebar = screen.getByRole('complementary');
    await user.click(within(sidebar).getByRole('button', { name: /Nayak Medical/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Nayak Medical' })).toBeInTheDocument();
    expect(screen.getByText('Farhan Ali')).toBeInTheDocument();
    expect(screen.queryByText('Suresh Mechanic')).not.toBeInTheDocument();
    expect(screen.queryByText('Screen Guard')).not.toBeInTheDocument();

    await user.click(within(sidebar).getByRole('button', { name: /Kumar Repair Works/ }));
    expect(screen.getByText('Suresh Mechanic')).toBeInTheDocument();
    expect(screen.getByText('Screen Guard')).toBeInTheDocument();
    expect(screen.queryByText('Farhan Ali')).not.toBeInTheDocument();
  });

  it('blocks an unnamed business and a duplicate name', async () => {
    const user = setupUser();
    render(<App />);

    let dialog = await openAddBusiness(user);
    await user.click(within(dialog).getByRole('button', { name: 'Create business' }));
    expect(within(dialog).getByText('Name the business type — for example Dairy or Repair Shop.')).toBeInTheDocument();
    expect(within(dialog).getByText('Give this business a name.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Business type'), 'Sweet Shop');
    await user.type(within(dialog).getByLabelText('Business name'), 'Sharma Kirana Store');
    await user.click(within(dialog).getByRole('button', { name: 'Create business' }));
    expect(within(dialog).getByText('A business with this name already exists.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  });
});

describe('per-business summary note', () => {
  it('shows Hindi and English with a low-stock confidence score, and toggles visibility', async () => {
    const user = setupUser();
    render(<App />);

    const hindi = await screen.findByText(/वसूली बाकी है/);
    expect(hindi).toBeInTheDocument();
    expect(screen.getByText(/customers owe/)).toBeInTheDocument();
    expect(screen.getByText('Local fallback')).toBeInTheDocument();
    expect(screen.getByText('No Adaption key set — using the on-device summary.')).toBeInTheDocument();

    const meter = screen.getByRole('meter', { name: 'Low-stock confidence' });
    expect(Number(meter.getAttribute('aria-valuenow'))).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Hide note' }));
    expect(screen.getByText(/Note hidden for this business/)).toBeInTheDocument();
    expect(screen.queryByText(/वसूली बाकी है/)).not.toBeInTheDocument();

    const activeId = storedState().activeId;
    expect(storedState().businesses.find((business) => business.id === activeId)?.noteVisible).toBe(
      false,
    );

    await user.click(screen.getByRole('button', { name: 'Show note' }));
    expect(await screen.findByText(/वसूली बाकी है/)).toBeInTheDocument();
  });

  it('keeps a separate note per business type', async () => {
    const user = setupUser();
    render(<App />);
    await screen.findByText(/वसूली बाकी है/);

    const sidebar = screen.getByRole('complementary');
    await user.click(within(sidebar).getByRole('button', { name: /Nayak Medical/ }));
    expect(await screen.findByText('Farhan Ali')).toBeInTheDocument();

    const state = storedState();
    const summaries = state.businesses
      .map((business) => state.data[business.id]?.summary)
      .filter((summary) => summary !== null && summary !== undefined);
    expect(summaries.length).toBeGreaterThanOrEqual(2);
  });
});

describe('persistence', () => {
  it('restores a custom business, its rows and its note state after a reload', async () => {
    const user = setupUser();
    const first = render(<App />);

    const dialog = await openAddBusiness(user);
    await user.click(within(dialog).getByRole('button', { name: /Hardware/ }));
    await user.type(within(dialog).getByLabelText('Business name'), 'Mehta Hardware');
    await user.click(within(dialog).getByRole('button', { name: 'Create business' }));
    await user.click(await screen.findByRole('button', { name: 'Hide note' }));

    first.unmount();

    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Mehta Hardware' })).toBeInTheDocument();
    expect(screen.getByText('Irfan Contractor')).toBeInTheDocument();
    expect(screen.getByText('PVC Pipe 1 inch')).toBeInTheDocument();
    expect(screen.getByText(/Note hidden for this business/)).toBeInTheDocument();

    const sidebar = screen.getByRole('complementary');
    await user.click(within(sidebar).getByRole('button', { name: /Sharma Kirana Store/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Sharma Kirana Store' })).toBeInTheDocument();
    expect(await screen.findByText(/वसूली बाकी है/)).toBeInTheDocument();
  });
});
