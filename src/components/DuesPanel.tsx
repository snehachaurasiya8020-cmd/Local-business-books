import { useMemo, useState, type FormEvent } from 'react';
import type { CustomerDue } from '../types';
import { balanceOf, isSettled, outstandingDues, totalOutstanding } from '../lib/dues';
import { daysSince, formatINR, formatRelative, initials } from '../lib/format';
import type { NewDueInput } from '../lib/useStore';
import { Modal } from './Modal';

interface Props {
  dues: CustomerDue[];
  onAdd: (input: NewDueInput) => void;
  onEntry: (dueId: string, kind: 'credit' | 'payment', amount: number, note?: string) => void;
  onRemove: (dueId: string) => void;
}

interface EntryTarget {
  dueId: string;
  kind: 'credit' | 'payment';
}

export function DuesPanel({ dues, onAdd, onEntry, onRemove }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<EntryTarget | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', amount: '', note: '' });
  const [formError, setFormError] = useState('');

  const sorted = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = term
      ? dues.filter(
          (due) =>
            due.name.toLowerCase().includes(term) || due.phone.toLowerCase().includes(term),
        )
      : dues;
    return filtered.slice().sort((a, b) => {
      const openA = isSettled(a) ? 1 : 0;
      const openB = isSettled(b) ? 1 : 0;
      if (openA !== openB) return openA - openB;
      return balanceOf(b) - balanceOf(a);
    });
  }, [dues, search]);

  const outstanding = totalOutstanding(dues);
  const openCount = outstandingDues(dues).length;
  const activeDue = target ? dues.find((due) => due.id === target.dueId) ?? null : null;

  const openEntry = (dueId: string, kind: 'credit' | 'payment') => {
    const due = dues.find((item) => item.id === dueId);
    setTarget({ dueId, kind });
    setAmount(kind === 'payment' && due ? String(Math.max(0, Math.round(balanceOf(due)))) : '');
    setNote('');
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim();
    const value = Number(form.amount);
    if (!name) {
      setFormError('Customer name is required.');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      setFormError('Enter a credit amount greater than zero.');
      return;
    }
    onAdd({ name, phone: form.phone.trim(), amount: value, note: form.note.trim() || undefined });
    setForm({ name: '', phone: '', amount: '', note: '' });
    setFormError('');
    setFormOpen(false);
  };

  const handleEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return;
    onEntry(target.dueId, target.kind, value, note.trim() || undefined);
    setTarget(null);
  };

  return (
    <section className="card panel" aria-labelledby="dues-heading">
      <header className="panel__head">
        <div>
          <h2 className="panel__title" id="dues-heading">
            Customer dues
          </h2>
          <p className="panel__sub">
            <strong>{formatINR(outstanding)}</strong> outstanding · {openCount} of {dues.length}{' '}
            {dues.length === 1 ? 'customer' : 'customers'} open
          </p>
        </div>
        <button
          type="button"
          className="btn btn--soft"
          onClick={() => {
            setFormOpen((open) => !open);
            setFormError('');
          }}
          aria-expanded={formOpen}
        >
          {formOpen ? 'Close' : '+ Add due'}
        </button>
      </header>

      {formOpen ? (
        <form className="inline-form" onSubmit={handleAdd} noValidate>
          <div className="inline-form__grid">
            <div className="field">
              <label htmlFor="due-name">Customer</label>
              <input
                id="due-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Customer name"
              />
            </div>
            <div className="field">
              <label htmlFor="due-phone">Phone</label>
              <input
                id="due-phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="Optional"
                inputMode="tel"
              />
            </div>
            <div className="field">
              <label htmlFor="due-amount">Credit ₹</label>
              <input
                id="due-amount"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
                placeholder="0"
                inputMode="decimal"
              />
            </div>
            <div className="field">
              <label htmlFor="due-note">Note</label>
              <input
                id="due-note"
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Goods on credit"
              />
            </div>
          </div>
          {formError ? (
            <p className="field__error" role="alert">
              {formError}
            </p>
          ) : null}
          <div className="inline-form__actions">
            <button type="submit" className="btn btn--primary btn--sm">
              Save due
            </button>
          </div>
        </form>
      ) : null}

      {dues.length > 2 ? (
        <div className="panel__tools">
          <input
            type="search"
            className="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or phone"
            aria-label="Search customers"
          />
        </div>
      ) : null}

      {dues.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No credit records yet</p>
          <p className="empty__text">
            Add a customer and the amount they owe — the summary note will start tracking it.
          </p>
        </div>
      ) : sorted.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No match for “{search}”</p>
          <p className="empty__text">Try another name or phone number.</p>
        </div>
      ) : (
        <ul className="ledger">
          {sorted.map((due) => {
            const balance = balanceOf(due);
            const settled = isSettled(due);
            return (
              <li className="ledger__row" key={due.id}>
                <span className="avatar" aria-hidden="true">
                  {initials(due.name)}
                </span>
                <div className="ledger__main">
                  <p className="ledger__name">{due.name}</p>
                  <p className="ledger__meta">
                    {due.phone ? due.phone : 'No phone'} · {formatRelative(due.createdAt)}
                  </p>
                </div>
                <div className="ledger__amount">
                  <span className={settled ? 'amount amount--settled' : 'amount amount--due'}>
                    {formatINR(balance)}
                  </span>
                  <span className="ledger__age">
                    {settled ? 'settled' : `${daysSince(due.createdAt)}d`}
                  </span>
                </div>
                <div className="ledger__actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => openEntry(due.id, 'payment')}
                    aria-label={`Record payment from ${due.name}`}
                  >
                    Received
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => openEntry(due.id, 'credit')}
                    aria-label={`Add credit for ${due.name}`}
                  >
                    + Credit
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Delete ${due.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete the credit record for ${due.name}?`)) {
                        onRemove(due.id);
                      }
                    }}
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {target && activeDue ? (
        <Modal
          title={target.kind === 'payment' ? 'Record payment' : 'Add credit'}
          subtitle={`${activeDue.name} · balance ${formatINR(balanceOf(activeDue))}`}
          onClose={() => setTarget(null)}
        >
          <form className="form" onSubmit={handleEntry}>
            <div className="field">
              <label htmlFor="entry-amount">Amount ₹</label>
              <input
                id="entry-amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                inputMode="decimal"
                autoFocus
              />
            </div>
            {target.kind === 'payment' && balanceOf(activeDue) > 0 ? (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setAmount(String(Math.round(balanceOf(activeDue))))}
              >
                Full balance {formatINR(balanceOf(activeDue))}
              </button>
            ) : null}
            <div className="field">
              <label htmlFor="entry-note">Note</label>
              <input
                id="entry-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={target.kind === 'payment' ? 'Cash received' : 'Goods on credit'}
              />
            </div>
            <div className="form__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setTarget(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                {target.kind === 'payment' ? 'Save payment' : 'Save credit'}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}
    </section>
  );
}
