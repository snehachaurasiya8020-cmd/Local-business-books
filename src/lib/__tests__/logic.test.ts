import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Business, BusinessData, Settings } from '../../types';
import { makeDue, makeStockItem } from '../../data/seed';
import { balanceOf, collectedSince, oldestOpenDays, totalOutstanding } from '../dues';
import { lowStockItems, stockConfidence } from '../stock';
import { buildLocalSummary, generateSummary } from '../summary';
import { STORAGE_KEY, loadState, normaliseState, saveState } from '../storage';

const settings = (overrides: Partial<Settings> = {}): Settings => ({
  adaptionKey: '',
  adaptionEndpoint: 'https://api.adaption.ai/v1/summarise',
  language: 'both',
  ...overrides,
});

const business: Business = {
  id: 'biz-test',
  name: 'Verma Dairy',
  typeLabel: 'Dairy',
  emoji: '🥛',
  accent: 'teal',
  kind: 'custom',
  createdAt: new Date().toISOString(),
  noteVisible: true,
};

function sampleData(): BusinessData {
  return {
    dues: [
      makeDue('Rakesh Kumar', '9812345670', 640, 9),
      makeDue('Anita Sharma', '9876543211', 320, 4, 320),
    ],
    stock: [
      makeStockItem('Full Cream Milk', 'litre', 12, 20),
      makeStockItem('Paneer', 'kg', 30, 5),
    ],
    summary: null,
  };
}

describe('dues ledger', () => {
  it('subtracts payments from credits', () => {
    const due = makeDue('Ramesh', '', 1500, 10, 500);
    expect(balanceOf(due)).toBe(1000);
  });

  it('counts only open balances as outstanding', () => {
    const dues = [makeDue('A', '', 500, 2), makeDue('B', '', 900, 5, 900)];
    expect(totalOutstanding(dues)).toBe(500);
  });

  it('reports the age of the oldest open credit', () => {
    const dues = [makeDue('A', '', 500, 12), makeDue('B', '', 300, 3)];
    expect(oldestOpenDays(dues)).toBe(12);
  });

  it('sums payments inside the window', () => {
    const dues = [makeDue('A', '', 900, 10, 400)];
    const weekAgo = new Date(Date.now() - 7 * 86_400_000);
    expect(collectedSince(dues, weekAgo)).toBe(400);
    expect(collectedSince(dues, new Date(Date.now() + 1000))).toBe(0);
  });
});

describe('low stock', () => {
  it('treats items at or below the reorder level as low', () => {
    const stock = [
      makeStockItem('Milk', 'litre', 12, 20),
      makeStockItem('Paneer', 'kg', 5, 5),
      makeStockItem('Ghee', 'litre', 9, 4),
    ];
    expect(lowStockItems(stock).map((item) => item.name)).toEqual(['Paneer', 'Milk']);
  });

  it('scores confidence higher when every item has a reorder level', () => {
    const complete = [
      makeStockItem('Milk', 'litre', 12, 20),
      makeStockItem('Paneer', 'kg', 3, 5),
    ];
    const noThresholds = [
      makeStockItem('Milk', 'litre', 12, 0),
      makeStockItem('Paneer', 'kg', 3, 0),
    ];
    expect(stockConfidence(complete).score).toBeGreaterThan(stockConfidence(noThresholds).score);
  });

  it('stays inside 10-97 and drops to a low band with no data', () => {
    const empty = stockConfidence([]);
    expect(empty.score).toBe(15);
    expect(empty.label).toBe('Low');
    const many = Array.from({ length: 12 }, (_, index) =>
      makeStockItem(`Item ${index}`, 'pcs', index, 5),
    );
    const score = stockConfidence(many).score;
    expect(score).toBeGreaterThanOrEqual(10);
    expect(score).toBeLessThanOrEqual(97);
  });
});

describe('summary note', () => {
  it('builds Hindi and English locally with a confidence score', () => {
    const note = buildLocalSummary({ business, data: sampleData() });
    expect(note.source).toBe('local');
    expect(note.hindi).toMatch(/[\u0900-\u097F]/);
    expect(note.hindi).toContain('₹');
    expect(note.english).toMatch(/owe|collected/);
    expect(note.confidence).toBeGreaterThan(0);
    expect(note.confidence).toBeLessThanOrEqual(100);
  });

  it('falls back to the local note when no Adaption key is set', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const note = await generateSummary({ business, data: sampleData() }, settings());

    expect(note.source).toBe('local');
    expect(note.fallbackReason).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('uses the local note when the Adaption call fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    const note = await generateSummary(
      { business, data: sampleData() },
      settings({ adaptionKey: 'test-key' }),
    );

    expect(note.source).toBe('local');
    expect(note.fallbackReason).toContain('network down');
    expect(note.hindi).toMatch(/[\u0900-\u097F]/);
  });

  it('uses the Adaption text when the call succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ hindi: 'दूध खत्म हो रहा है।', english: 'Milk is running out.', confidence: 140 }),
      }),
    );

    const note = await generateSummary(
      { business, data: sampleData() },
      settings({ adaptionKey: 'test-key' }),
    );

    expect(note.source).toBe('adaption');
    expect(note.hindi).toBe('दूध खत्म हो रहा है।');
    expect(note.english).toBe('Milk is running out.');
    expect(note.confidence).toBe(100);
  });
});

describe('persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('seeds built-in business types on a first run', () => {
    const state = loadState();
    expect(state.businesses.length).toBeGreaterThanOrEqual(3);
    expect(state.businesses.every((item) => item.kind === 'builtin')).toBe(true);
  });

  it('round-trips a custom business with its own dues, stock and note', () => {
    const state = loadState();
    const data = sampleData();
    data.summary = {
      hindi: 'नमस्ते',
      english: 'Hello',
      confidence: 72,
      source: 'local',
      generatedAt: new Date().toISOString(),
    };

    saveState({
      ...state,
      activeId: business.id,
      businesses: [...state.businesses, business],
      data: { ...state.data, [business.id]: data },
    });

    const restored = loadState();
    expect(restored.activeId).toBe(business.id);
    expect(restored.businesses.some((item) => item.id === business.id && item.kind === 'custom')).toBe(
      true,
    );
    expect(restored.data[business.id].dues).toHaveLength(2);
    expect(restored.data[business.id].stock).toHaveLength(2);
    expect(restored.data[business.id].summary?.confidence).toBe(72);
    expect(restored.data[business.id].summary?.hindi).toBe('नमस्ते');
  });

  it('falls back to the seed when the stored payload is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadState().businesses.length).toBeGreaterThanOrEqual(3);
  });

  it('rejects payloads without usable businesses', () => {
    expect(normaliseState({ businesses: [] })).toBeNull();
    expect(normaliseState(null)).toBeNull();
    expect(normaliseState({ businesses: [{ id: 'x', name: 'Shop' }] })?.businesses[0].name).toBe('Shop');
  });
});
