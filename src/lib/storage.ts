import type {
  AccentKey,
  AppState,
  Business,
  BusinessData,
  CustomerDue,
  DueEntry,
  Settings,
  StockItem,
  SummaryNote,
} from '../types';
import { buildSeedState, emptyBusinessData } from '../data/seed';

export const STORAGE_KEY = 'bahi-khata.store.v1';

const ACCENTS: AccentKey[] = ['emerald', 'amber', 'violet', 'sky', 'rose', 'teal'];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function isAccent(value: unknown): value is AccentKey {
  return typeof value === 'string' && (ACCENTS as string[]).includes(value);
}

function normaliseEntry(value: unknown): DueEntry | null {
  const entry = asRecord(value);
  if (!entry) return null;
  const kind = entry.kind === 'payment' ? 'payment' : 'credit';
  const amount = num(entry.amount, 0);
  if (amount <= 0) return null;
  return {
    id: str(entry.id) || `entry-${Math.random().toString(36).slice(2, 9)}`,
    kind,
    amount,
    at: str(entry.at, new Date().toISOString()),
    note: typeof entry.note === 'string' ? entry.note : undefined,
  };
}

function normaliseDue(value: unknown): CustomerDue | null {
  const due = asRecord(value);
  if (!due) return null;
  const name = str(due.name).trim();
  if (!name) return null;
  const entriesRaw = Array.isArray(due.entries) ? due.entries : [];
  const entries = entriesRaw
    .map(normaliseEntry)
    .filter((entry): entry is DueEntry => entry !== null);
  return {
    id: str(due.id) || `due-${Math.random().toString(36).slice(2, 9)}`,
    name,
    phone: str(due.phone),
    createdAt: str(due.createdAt, new Date().toISOString()),
    entries,
  };
}

function normaliseStockItem(value: unknown): StockItem | null {
  const item = asRecord(value);
  if (!item) return null;
  const name = str(item.name).trim();
  if (!name) return null;
  return {
    id: str(item.id) || `stock-${Math.random().toString(36).slice(2, 9)}`,
    name,
    unit: str(item.unit, 'pcs'),
    qty: Math.max(0, num(item.qty, 0)),
    threshold: Math.max(0, num(item.threshold, 0)),
    updatedAt: str(item.updatedAt, new Date().toISOString()),
  };
}

function normaliseSummary(value: unknown): SummaryNote | null {
  const summary = asRecord(value);
  if (!summary) return null;
  const hindi = str(summary.hindi).trim();
  const english = str(summary.english).trim();
  if (!hindi || !english) return null;
  return {
    hindi,
    english,
    confidence: Math.min(100, Math.max(0, Math.round(num(summary.confidence, 50)))),
    source: summary.source === 'adaption' ? 'adaption' : 'local',
    generatedAt: str(summary.generatedAt, new Date().toISOString()),
    fallbackReason: typeof summary.fallbackReason === 'string' ? summary.fallbackReason : undefined,
  };
}

function normaliseData(value: unknown): BusinessData {
  const data = asRecord(value);
  if (!data) return emptyBusinessData();
  const dues = Array.isArray(data.dues)
    ? data.dues.map(normaliseDue).filter((due): due is CustomerDue => due !== null)
    : [];
  const stock = Array.isArray(data.stock)
    ? data.stock.map(normaliseStockItem).filter((item): item is StockItem => item !== null)
    : [];
  return { dues, stock, summary: normaliseSummary(data.summary) };
}

function normaliseSettings(value: unknown): Settings {
  const settings = asRecord(value);
  const language = settings?.language;
  return {
    adaptionKey: str(settings?.adaptionKey),
    adaptionEndpoint: str(settings?.adaptionEndpoint, 'https://api.adaption.ai/v1/summarise'),
    language: language === 'hi' || language === 'en' ? language : 'both',
  };
}

function normaliseBusiness(value: unknown): Business | null {
  const business = asRecord(value);
  if (!business) return null;
  const id = str(business.id).trim();
  const name = str(business.name).trim();
  if (!id || !name) return null;
  return {
    id,
    name,
    typeLabel: str(business.typeLabel).trim() || 'Business',
    emoji: str(business.emoji) || '🏪',
    accent: isAccent(business.accent) ? business.accent : 'emerald',
    kind: business.kind === 'custom' ? 'custom' : 'builtin',
    createdAt: str(business.createdAt, new Date().toISOString()),
    noteVisible: business.noteVisible !== false,
  };
}

export function normaliseState(value: unknown): AppState | null {
  const root = asRecord(value);
  if (!root) return null;

  const businessesRaw = Array.isArray(root.businesses) ? root.businesses : [];
  const businesses = businessesRaw
    .map(normaliseBusiness)
    .filter((business): business is Business => business !== null);
  if (businesses.length === 0) return null;

  const dataRaw = asRecord(root.data) ?? {};
  const data: Record<string, BusinessData> = {};
  for (const business of businesses) {
    data[business.id] = normaliseData(dataRaw[business.id]);
  }

  const requestedActive = str(root.activeId);
  const activeId = businesses.some((business) => business.id === requestedActive)
    ? requestedActive
    : businesses[0].id;

  return {
    version: 1,
    activeId,
    businesses,
    data,
    settings: normaliseSettings(root.settings),
  };
}

export function loadState(): AppState {
  if (typeof localStorage === 'undefined') return buildSeedState();
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return buildSeedState();
  }
  if (!raw) return buildSeedState();

  try {
    const restored = normaliseState(JSON.parse(raw));
    if (restored) return restored;
  } catch {
    // Corrupt payload — fall back to a clean seeded store.
  }
  return buildSeedState();
}

export function saveState(state: AppState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked (private mode); the app keeps working in memory.
  }
}

export function clearState(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
