import type {
  AccentKey,
  AppState,
  Business,
  BusinessData,
  BusinessTemplate,
  CustomerDue,
  DueEntry,
  StockItem,
} from '../types';
import { daysAgoIso, newId } from '../lib/format';

type StockSpec = [string, string, number, number];
type DueSpec = [string, string, number, number, number?];

export interface NewBusinessInput {
  name: string;
  typeLabel: string;
  emoji: string;
  accent: AccentKey;
  kind: Business['kind'];
  template?: BusinessTemplate;
  withSampleData: boolean;
}

export function emptyBusinessData(): BusinessData {
  return { dues: [], stock: [], summary: null };
}

export function createBusiness(input: NewBusinessInput): Business {
  return {
    id: newId('biz'),
    name: input.name.trim(),
    typeLabel: input.typeLabel.trim(),
    emoji: input.emoji,
    accent: input.accent,
    kind: input.kind,
    createdAt: new Date().toISOString(),
    noteVisible: true,
  };
}

export function makeStockItem(
  name: string,
  unit: string,
  qty: number,
  threshold: number,
  now: Date = new Date(),
): StockItem {
  return {
    id: newId('stock'),
    name,
    unit,
    qty,
    threshold,
    updatedAt: now.toISOString(),
  };
}

export function makeDue(
  name: string,
  phone: string,
  amount: number,
  daysAgo: number,
  paid = 0,
  now: Date = new Date(),
): CustomerDue {
  const entries: DueEntry[] = [
    {
      id: newId('entry'),
      kind: 'credit',
      amount,
      at: daysAgoIso(daysAgo, now),
      note: 'Goods on credit',
    },
  ];

  if (paid > 0) {
    entries.push({
      id: newId('entry'),
      kind: 'payment',
      amount: paid,
      at: daysAgoIso(Math.max(0, Math.floor(daysAgo / 3)), now),
      note: 'Part payment received',
    });
  }

  return {
    id: newId('due'),
    name,
    phone,
    createdAt: daysAgoIso(daysAgo, now),
    entries,
  };
}

export function dataFromSpecs(
  stock: StockSpec[],
  dues: DueSpec[],
  now: Date = new Date(),
): BusinessData {
  return {
    dues: dues.map(([name, phone, amount, daysAgo, paid]) =>
      makeDue(name, phone, amount, daysAgo, paid ?? 0, now),
    ),
    stock: stock.map(([name, unit, qty, threshold]) => makeStockItem(name, unit, qty, threshold, now)),
    summary: null,
  };
}

export function dataFromTemplate(template: BusinessTemplate | undefined, now: Date = new Date()): BusinessData {
  if (!template) return emptyBusinessData();
  return dataFromSpecs(template.stock, template.dues, now);
}

interface BuiltinSpec {
  id: string;
  name: string;
  typeLabel: string;
  emoji: string;
  accent: AccentKey;
  stock: StockSpec[];
  dues: DueSpec[];
}

const BUILTINS: BuiltinSpec[] = [
  {
    id: 'biz-sharma-kirana',
    name: 'Sharma Kirana Store',
    typeLabel: 'Kirana / Grocery',
    emoji: '🛒',
    accent: 'emerald',
    stock: [
      ['Basmati Rice', 'kg', 4, 10],
      ['Toor Dal', 'kg', 22, 8],
      ['Sunflower Oil', 'litre', 6, 6],
      ['Amul Butter', 'pcs', 18, 6],
      ['Tea Leaves', 'kg', 3, 5],
      ['Sugar', 'kg', 30, 10],
    ],
    dues: [
      ['Ramesh Yadav', '9876543210', 1500, 12, 500],
      ['Sunita Devi', '9800011122', 450, 8],
      ['Imran Khan', '9871234560', 800, 20, 800],
      ['Meena Kumari', '9777888999', 260, 2],
    ],
  },
  {
    id: 'biz-nayak-medical',
    name: 'Nayak Medical',
    typeLabel: 'Pharmacy',
    emoji: '💊',
    accent: 'sky',
    stock: [
      ['Paracetamol 500mg', 'strip', 12, 20],
      ['ORS Sachets', 'pcs', 40, 15],
      ['Cough Syrup', 'bottle', 4, 8],
      ['Bandage Roll', 'pcs', 25, 10],
      ['Vitamin D3', 'strip', 9, 6],
    ],
    dues: [
      ['Anil Verma', '9877700011', 350, 5],
      ['Farhan Ali', '9822110099', 980, 30, 300],
      ['Kavita Joshi', '9900112233', 150, 1],
    ],
  },
  {
    id: 'biz-gupta-mobile',
    name: 'Gupta Mobile Point',
    typeLabel: 'Mobile & Electronics',
    emoji: '📱',
    accent: 'violet',
    stock: [
      ['Tempered Glass', 'pcs', 6, 15],
      ['USB-C Cable', 'pcs', 11, 10],
      ['Earphones', 'pcs', 3, 8],
      ['Power Bank 10000mAh', 'pcs', 7, 4],
    ],
    dues: [
      ['Rohit Sain', '9811223344', 1500, 18],
      ['Priya Nair', '9899001122', 700, 9, 700],
      ['Sahil Ansari', '9700123456', 420, 3],
    ],
  },
];

/** First-run state: three built-in business types, each with its own books. */
export function buildSeedState(now: Date = new Date()): AppState {
  const businesses: Business[] = [];
  const data: Record<string, BusinessData> = {};

  for (const spec of BUILTINS) {
    businesses.push({
      id: spec.id,
      name: spec.name,
      typeLabel: spec.typeLabel,
      emoji: spec.emoji,
      accent: spec.accent,
      kind: 'builtin',
      createdAt: daysAgoIso(90, now),
      noteVisible: true,
    });
    data[spec.id] = dataFromSpecs(spec.stock, spec.dues, now);
  }

  return {
    version: 1,
    activeId: businesses[0].id,
    businesses,
    data,
    settings: {
      adaptionKey: '',
      adaptionEndpoint: 'https://api.adaption.ai/v1/summarise',
      language: 'both',
    },
  };
}
