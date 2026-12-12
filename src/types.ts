export type BusinessKind = 'builtin' | 'custom' | 'all';

export type AccentKey = 'emerald' | 'amber' | 'violet' | 'sky' | 'rose' | 'teal';

/** Language register used for the daily summary note. */
export type LanguageMode = 'en' | 'hinglish' | 'hi' | 'both';

export type CompanyColor =
  | 'indigo'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'emerald'
  | 'sky'
  | 'teal'
  | 'slate';

/** A brand / company the shop buys from — used to filter dues and stock. */
export interface Company {
  id: string;
  name: string;
  color: CompanyColor;
  kind: 'builtin' | 'custom';
}

export interface Business {
  id: string;
  name: string;
  /** Human readable business type, e.g. "Kirana Store", "Paan Shop". */
  typeLabel: string;
  emoji: string;
  accent: AccentKey;
  kind: BusinessKind;
  createdAt: string;
  /** Per-business show/hide toggle for the summary note. */
  noteVisible: boolean;
  /** Uploaded shop logo as a data URL; null means the inline SVG banner is used. */
  logo?: string | null;
}

export interface DueEntry {
  id: string;
  kind: 'credit' | 'payment';
  amount: number;
  at: string;
  note?: string;
}

export interface CustomerDue {
  id: string;
  name: string;
  phone: string;
  companyId?: string;
  createdAt: string;
  entries: DueEntry[];
  /** Only set on rows merged into the combined "All Shops" view. */
  shopName?: string;
}

export interface StockItem {
  id: string;
  name: string;
  unit: string;
  qty: number;
  /** Reorder level — item is low when qty <= threshold. */
  threshold: number;
  companyId?: string;
  updatedAt: string;
  /** Only set on rows merged into the combined "All Shops" view. */
  shopName?: string;
}

export interface SummaryNote {
  hindi: string;
  english: string;
  hinglish?: string;
  /** 0-100 confidence in the low-stock reading. */
  confidence: number;
  source: 'local' | 'adaption';
  generatedAt: string;
  /** Present when an Adaption call was attempted and the local fallback was used. */
  fallbackReason?: string;
}

export interface BusinessData {
  dues: CustomerDue[];
  stock: StockItem[];
  summary: SummaryNote | null;
}

export interface Settings {
  adaptionKey: string;
  adaptionEndpoint: string;
  language: LanguageMode;
}

export interface AppState {
  version: number;
  activeId: string;
  businesses: Business[];
  data: Record<string, BusinessData>;
  companies?: Company[];
  settings: Settings;
}

/** One stock row in a shop template. `company` references a seeded company id. */
export interface StockSeed {
  name: string;
  unit: string;
  qty: number;
  threshold: number;
  company: string;
}

/** One customer due row in a shop template. */
export interface DueSeed {
  name: string;
  phone: string;
  amount: number;
  daysAgo: number;
  paid?: number;
  company: string;
}

export interface ShopTemplate {
  id: string;
  label: string;
  emoji: string;
  accent: AccentKey;
  blurb: string;
  stock: StockSeed[];
  dues: DueSeed[];
}

/** Legacy tuple-based template still consumed by the old data files. */
export interface BusinessTemplate {
  id: string;
  label: string;
  emoji: string;
  accent: AccentKey;
  /** [name, unit, qty, threshold] */
  stock: Array<[string, string, number, number]>;
  /** [name, phone, amount, daysAgo, amountAlreadyPaid] */
  dues: Array<[string, string, number, number, number?]>;
}
