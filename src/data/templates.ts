import type { BusinessTemplate, ShopTemplate } from '../types';

/**
 * The six shop types that ship with the app. They seed the business selector in
 * this order, right after "All Shops".
 */
export const SHOP_TYPES: ShopTemplate[] = [
  {
    id: 'kirana',
    label: 'Kirana Store',
    emoji: '🛒',
    accent: 'emerald',
    blurb: 'Daily grocery, staples and packaged brands.',
    stock: [
      { name: 'Basmati Rice', unit: 'kg', qty: 4, threshold: 10, company: 'co-local' },
      { name: 'Amul Butter', unit: 'pcs', qty: 18, threshold: 6, company: 'co-amul' },
      { name: 'Parle-G Biscuits', unit: 'pcs', qty: 3, threshold: 12, company: 'co-parle' },
      { name: 'Toor Dal', unit: 'kg', qty: 22, threshold: 8, company: 'co-local' },
      { name: 'Tata Tea', unit: 'kg', qty: 3, threshold: 5, company: 'co-itc' },
      { name: 'Sugar', unit: 'kg', qty: 30, threshold: 10, company: 'co-local' },
    ],
    dues: [
      { name: 'Ramesh Yadav', phone: '9876543210', amount: 1500, daysAgo: 12, paid: 500, company: 'co-local' },
      { name: 'Sunita Devi', phone: '9800011122', amount: 450, daysAgo: 8, company: 'co-amul' },
      { name: 'Imran Khan', phone: '9871234560', amount: 800, daysAgo: 20, paid: 800, company: 'co-parle' },
      { name: 'Meena Kumari', phone: '9777888999', amount: 260, daysAgo: 2, company: 'co-itc' },
    ],
  },
  {
    id: 'paan',
    label: 'Paan Shop',
    emoji: '🍃',
    accent: 'amber',
    blurb: 'Paan, supari, cold drinks and tobacco counter.',
    stock: [
      { name: 'Paan Leaves', unit: 'bundle', qty: 6, threshold: 15, company: 'co-local' },
      { name: 'Betel Nut (Supari)', unit: 'kg', qty: 4, threshold: 3, company: 'co-local' },
      { name: 'Mango Bite Toffee', unit: 'pcs', qty: 20, threshold: 10, company: 'co-parle' },
      { name: 'Chuna Tube', unit: 'pcs', qty: 3, threshold: 4, company: 'co-local' },
      { name: 'Cigarette Pack', unit: 'pcs', qty: 8, threshold: 12, company: 'co-itc' },
      { name: 'Kattha Pouch', unit: 'pouch', qty: 2, threshold: 6, company: 'co-local' },
    ],
    dues: [
      { name: 'Bunty Seth', phone: '9812345670', amount: 620, daysAgo: 9, company: 'co-local' },
      { name: 'Ravi Paanwala', phone: '9876543211', amount: 240, daysAgo: 4, company: 'co-itc' },
      { name: 'Salim Bhai', phone: '9911223344', amount: 180, daysAgo: 1, company: 'co-parle' },
    ],
  },
  {
    id: 'medical',
    label: 'Medical / Chemist Shop',
    emoji: '💊',
    accent: 'sky',
    blurb: 'Tablets, syrups, first aid and monthly refills.',
    stock: [
      { name: 'Paracetamol 500mg', unit: 'strip', qty: 12, threshold: 20, company: 'co-cipla' },
      { name: 'ORS Sachets', unit: 'pcs', qty: 40, threshold: 15, company: 'co-cipla' },
      { name: 'Cough Syrup', unit: 'bottle', qty: 4, threshold: 8, company: 'co-cipla' },
      { name: 'Dettol 100ml', unit: 'bottle', qty: 5, threshold: 6, company: 'co-hul' },
      { name: 'Bandage Roll', unit: 'pcs', qty: 25, threshold: 10, company: 'co-local' },
      { name: 'Vitamin D3', unit: 'strip', qty: 9, threshold: 6, company: 'co-hul' },
    ],
    dues: [
      { name: 'Anil Verma', phone: '9877700011', amount: 350, daysAgo: 5, company: 'co-cipla' },
      { name: 'Farhan Ali', phone: '9822110099', amount: 980, daysAgo: 30, paid: 300, company: 'co-cipla' },
      { name: 'Kavita Joshi', phone: '9900112233', amount: 150, daysAgo: 1, company: 'co-hul' },
    ],
  },
  {
    id: 'bakery',
    label: 'Bakery & Snacks',
    emoji: '🥐',
    accent: 'rose',
    blurb: 'Bread, cakes, namkeen and packaged snacks.',
    stock: [
      { name: 'Britannia Bread', unit: 'pcs', qty: 3, threshold: 10, company: 'co-britannia' },
      { name: 'Paneer Patties', unit: 'pcs', qty: 8, threshold: 6, company: 'co-local' },
      { name: 'Amul Cream', unit: 'litre', qty: 2, threshold: 4, company: 'co-amul' },
      { name: 'Parle Monaco', unit: 'pcs', qty: 24, threshold: 12, company: 'co-parle' },
      { name: 'Chocolate Truffle', unit: 'pcs', qty: 5, threshold: 4, company: 'co-local' },
      { name: 'Cake Base', unit: 'pcs', qty: 1, threshold: 3, company: 'co-local' },
    ],
    dues: [
      { name: 'Deepak Mishra', phone: '9822334455', amount: 1200, daysAgo: 12, company: 'co-local' },
      { name: 'Suman Gupta', phone: '9700112233', amount: 450, daysAgo: 3, company: 'co-britannia' },
      { name: 'Arjun Nair', phone: '9812311111', amount: 260, daysAgo: 6, company: 'co-amul' },
    ],
  },
  {
    id: 'salon-repair',
    label: 'Salon / Repair Shop',
    emoji: '💅',
    accent: 'violet',
    blurb: 'Grooming services plus small appliance repairs.',
    stock: [
      { name: 'Trimmer Blade', unit: 'pcs', qty: 2, threshold: 5, company: 'co-bajaj' },
      { name: 'Hair Colour', unit: 'pcs', qty: 4, threshold: 8, company: 'co-hul' },
      { name: 'Shampoo Sachet', unit: 'pcs', qty: 30, threshold: 15, company: 'co-hul' },
      { name: 'Fan Regulator', unit: 'pcs', qty: 3, threshold: 6, company: 'co-bajaj' },
      { name: 'Screwdriver Set', unit: 'pcs', qty: 1, threshold: 2, company: 'co-local' },
      { name: 'Extension Board', unit: 'pcs', qty: 2, threshold: 5, company: 'co-bajaj' },
    ],
    dues: [
      { name: 'Ajay Patil', phone: '9811122233', amount: 850, daysAgo: 8, company: 'co-bajaj' },
      { name: 'Neha Joshi', phone: '9822334466', amount: 400, daysAgo: 2, company: 'co-hul' },
      { name: 'Irfan Contractor', phone: '9898989898', amount: 220, daysAgo: 15, company: 'co-local' },
    ],
  },
  {
    id: 'general',
    label: 'General Local Shop',
    emoji: '🏪',
    accent: 'teal',
    blurb: 'Everything small: household, pooja and stationery.',
    stock: [
      { name: 'Matchbox', unit: 'pcs', qty: 40, threshold: 20, company: 'co-local' },
      { name: 'Candle Pack', unit: 'pcs', qty: 6, threshold: 10, company: 'co-local' },
      { name: 'Surf Excel', unit: 'pcs', qty: 3, threshold: 8, company: 'co-hul' },
      { name: 'Notebook', unit: 'pcs', qty: 12, threshold: 10, company: 'co-local' },
      { name: 'Agarbatti', unit: 'pcs', qty: 5, threshold: 6, company: 'co-itc' },
      { name: 'Mustard Oil', unit: 'litre', qty: 4, threshold: 6, company: 'co-local' },
    ],
    dues: [
      { name: 'Ramesh Yadav', phone: '9812340000', amount: 260, daysAgo: 2, company: 'co-local' },
      { name: 'Sunil Verma', phone: '9765432109', amount: 890, daysAgo: 6, company: 'co-hul' },
      { name: 'Pooja Rani', phone: '9812347788', amount: 340, daysAgo: 11, company: 'co-itc' },
    ],
  },
];

/** Extra starting points offered in "+ Add Business" alongside the six shop types. */
export const EXTRA_TEMPLATES: ShopTemplate[] = [
  {
    id: 'dairy',
    label: 'Dairy',
    emoji: '🥛',
    accent: 'teal',
    blurb: 'Milk, curd, paneer and ghee by the day.',
    stock: [
      { name: 'Full Cream Milk', unit: 'litre', qty: 12, threshold: 20, company: 'co-amul' },
      { name: 'Paneer', unit: 'kg', qty: 3, threshold: 5, company: 'co-local' },
      { name: 'Curd', unit: 'kg', qty: 8, threshold: 6, company: 'co-local' },
      { name: 'Butter', unit: 'pcs', qty: 4, threshold: 10, company: 'co-amul' },
      { name: 'Desi Ghee', unit: 'litre', qty: 5, threshold: 4, company: 'co-amul' },
    ],
    dues: [
      { name: 'Rakesh Kumar', phone: '9812345670', amount: 640, daysAgo: 9, company: 'co-amul' },
      { name: 'Anita Sharma', phone: '9876543211', amount: 320, daysAgo: 4, company: 'co-local' },
      { name: 'Vikram Singh', phone: '9911223344', amount: 180, daysAgo: 1, company: 'co-amul' },
    ],
  },
  {
    id: 'sweet-shop',
    label: 'Sweet Shop',
    emoji: '🍬',
    accent: 'rose',
    blurb: 'Mithai by the kilo, festival boxes and khoya.',
    stock: [
      { name: 'Motichoor Laddoo', unit: 'kg', qty: 2, threshold: 5, company: 'co-local' },
      { name: 'Kaju Katli', unit: 'kg', qty: 1, threshold: 3, company: 'co-local' },
      { name: 'Soan Papdi', unit: 'box', qty: 14, threshold: 6, company: 'co-parle' },
      { name: 'Rasgulla', unit: 'kg', qty: 6, threshold: 4, company: 'co-local' },
      { name: 'Khoya', unit: 'kg', qty: 3, threshold: 5, company: 'co-local' },
    ],
    dues: [
      { name: 'Deepak Mishra', phone: '9822334455', amount: 1200, daysAgo: 12, company: 'co-local' },
      { name: 'Suman Gupta', phone: '9700112233', amount: 450, daysAgo: 3, company: 'co-local' },
    ],
  },
  {
    id: 'hardware',
    label: 'Hardware',
    emoji: '🔧',
    accent: 'amber',
    blurb: 'Pipes, putty, paint and building material.',
    stock: [
      { name: 'PVC Pipe 1 inch', unit: 'pcs', qty: 9, threshold: 25, company: 'co-local' },
      { name: 'Wall Putty', unit: 'bag', qty: 6, threshold: 10, company: 'co-local' },
      { name: 'Door Hinge', unit: 'pcs', qty: 40, threshold: 20, company: 'co-local' },
      { name: 'Paint Brush 4 inch', unit: 'pcs', qty: 4, threshold: 12, company: 'co-bajaj' },
      { name: 'Cement', unit: 'bag', qty: 18, threshold: 15, company: 'co-local' },
    ],
    dues: [
      { name: 'Irfan Contractor', phone: '9898989898', amount: 4500, daysAgo: 22, company: 'co-local' },
      { name: 'Sunil Verma', phone: '9765432109', amount: 890, daysAgo: 6, company: 'co-local' },
      { name: 'Ramesh Yadav', phone: '9812340000', amount: 260, daysAgo: 2, company: 'co-local' },
    ],
  },
  {
    id: 'tailor',
    label: 'Tailor',
    emoji: '🧵',
    accent: 'violet',
    blurb: 'Stitching orders, buttons, zips and thread.',
    stock: [
      { name: 'Shirt Buttons', unit: 'pcs', qty: 60, threshold: 30, company: 'co-local' },
      { name: 'Silk Thread', unit: 'roll', qty: 4, threshold: 8, company: 'co-local' },
      { name: 'Zip 8 inch', unit: 'pcs', qty: 12, threshold: 15, company: 'co-local' },
      { name: 'Lining Cloth', unit: 'metre', qty: 6, threshold: 10, company: 'co-local' },
    ],
    dues: [
      { name: 'Pooja Rani', phone: '9812347788', amount: 700, daysAgo: 7, company: 'co-local' },
      { name: 'Arun Sethi', phone: '9856677889', amount: 350, daysAgo: 3, company: 'co-local' },
    ],
  },
  {
    id: 'stationery',
    label: 'Stationery',
    emoji: '✏️',
    accent: 'sky',
    blurb: 'School supplies, notebooks and pens.',
    stock: [
      { name: 'A4 Sheets', unit: 'ream', qty: 3, threshold: 8, company: 'co-local' },
      { name: 'Gel Pen', unit: 'pcs', qty: 45, threshold: 25, company: 'co-local' },
      { name: 'Notebook 200pg', unit: 'pcs', qty: 10, threshold: 20, company: 'co-local' },
      { name: 'Geometry Box', unit: 'pcs', qty: 6, threshold: 4, company: 'co-local' },
    ],
    dues: [
      { name: 'School Account', phone: '9800000000', amount: 2400, daysAgo: 15, company: 'co-local' },
      { name: 'Aman Gupta', phone: '9811129988', amount: 180, daysAgo: 2, company: 'co-local' },
    ],
  },
];

export const ALL_TEMPLATES: ShopTemplate[] = [...SHOP_TYPES, ...EXTRA_TEMPLATES];

/** Generic starter rows for a type we have no template for. */
export const GENERIC_TEMPLATE: ShopTemplate = {
  id: 'generic',
  label: 'Custom business',
  emoji: '🏪',
  accent: 'emerald',
  blurb: 'A blank slate with a few sample rows.',
  stock: [
    { name: 'Item A', unit: 'pcs', qty: 5, threshold: 10, company: 'co-local' },
    { name: 'Item B', unit: 'pcs', qty: 24, threshold: 10, company: 'co-local' },
    { name: 'Item C', unit: 'kg', qty: 3, threshold: 6, company: 'co-local' },
  ],
  dues: [
    { name: 'Walk-in customer', phone: '9800000001', amount: 500, daysAgo: 6, company: 'co-local' },
    { name: 'Regular customer', phone: '9800000002', amount: 250, daysAgo: 2, company: 'co-local' },
  ],
};

export const EMOJI_CHOICES = [
  '🏪',
  '🛒',
  '🍃',
  '💊',
  '🥐',
  '💅',
  '🥛',
  '🍬',
  '🔧',
  '🛠️',
  '🧵',
  '✏️',
  '📱',
  '💻',
  '🚲',
  '🌾',
  '🐟',
  '🍵',
  '🎂',
];

export const ACCENT_CHOICES = ['emerald', 'amber', 'violet', 'sky', 'rose', 'teal'] as const;

export const UNIT_CHOICES = [
  'pcs',
  'kg',
  'litre',
  'box',
  'strip',
  'bag',
  'metre',
  'ream',
  'roll',
  'bottle',
  'dozen',
  'bundle',
  'pouch',
];

function toLegacyTemplate(template: ShopTemplate): BusinessTemplate {
  return {
    id: template.id,
    label: template.label,
    emoji: template.emoji,
    accent: template.accent,
    stock: template.stock.map(
      (item): [string, string, number, number] => [item.name, item.unit, item.qty, item.threshold],
    ),
    dues: template.dues.map(
      (due): [string, string, number, number, number?] => [
        due.name,
        due.phone,
        due.amount,
        due.daysAgo,
        due.paid,
      ],
    ),
  };
}

/** Legacy tuple view of the shop list, kept while the old consumers migrate. */
export const TEMPLATES: BusinessTemplate[] = ALL_TEMPLATES.map(toLegacyTemplate);

export function findTemplate(id: string): BusinessTemplate | undefined {
  const template = ALL_TEMPLATES.find((item) => item.id === id);
  return template ? toLegacyTemplate(template) : undefined;
}

export function findShopTemplate(id: string): ShopTemplate | undefined {
  return ALL_TEMPLATES.find((template) => template.id === id);
}

export function findShopType(id: string): ShopTemplate | undefined {
  return SHOP_TYPES.find((template) => template.id === id);
}
