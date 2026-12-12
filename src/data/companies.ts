import type { Company, CompanyColor } from '../types';
import { newId } from '../lib/format';

/** Sentinel used by the filter bar for "no company filter". */
export const ALL_COMPANIES_ID = 'all-companies';

export const COMPANY_COLORS: CompanyColor[] = [
  'indigo',
  'amber',
  'rose',
  'violet',
  'emerald',
  'sky',
  'teal',
  'slate',
];

/** Brands seeded on a first run. Any of them can be renamed; custom ones deleted. */
export const SEED_COMPANIES: Company[] = [
  { id: 'co-amul', name: 'Amul', color: 'sky', kind: 'builtin' },
  { id: 'co-parle', name: 'Parle', color: 'amber', kind: 'builtin' },
  { id: 'co-britannia', name: 'Britannia', color: 'rose', kind: 'builtin' },
  { id: 'co-itc', name: 'ITC', color: 'emerald', kind: 'builtin' },
  { id: 'co-hul', name: 'HUL', color: 'indigo', kind: 'builtin' },
  { id: 'co-cipla', name: 'Cipla', color: 'violet', kind: 'builtin' },
  { id: 'co-bajaj', name: 'Bajaj', color: 'teal', kind: 'builtin' },
  { id: 'co-local', name: 'Local / Other', color: 'slate', kind: 'builtin' },
];

export const DEFAULT_COMPANY_ID = 'co-local';

export function companyById(companies: Company[], id: string | null | undefined): Company | null {
  if (!id) return null;
  return companies.find((company) => company.id === id) ?? null;
}

export function companyLabel(companies: Company[], id: string | null | undefined): string {
  return companyById(companies, id)?.name ?? 'Unassigned';
}

export function companyColor(companies: Company[], id: string | null | undefined): CompanyColor {
  return companyById(companies, id)?.color ?? 'slate';
}

/** Keeps a stored row pointing at a company that actually exists. */
export function resolveCompanyId(companies: Company[], id: string | null | undefined): string {
  if (id && companies.some((company) => company.id === id)) return id;
  const fallback = companyById(companies, DEFAULT_COMPANY_ID) ?? companies[0];
  return fallback?.id ?? DEFAULT_COMPANY_ID;
}

export function makeCompany(name: string, color: CompanyColor): Company {
  return {
    id: newId('co'),
    name: name.trim(),
    color,
    kind: 'custom',
  };
}

/** Picks the least-used palette colour so new pills stay visually distinct. */
export function nextCompanyColor(companies: Company[]): CompanyColor {
  const counts = new Map<CompanyColor, number>();
  for (const color of COMPANY_COLORS) counts.set(color, 0);
  for (const company of companies) {
    counts.set(company.color, (counts.get(company.color) ?? 0) + 1);
  }
  let best: CompanyColor = COMPANY_COLORS[0];
  for (const color of COMPANY_COLORS) {
    if ((counts.get(color) ?? 0) < (counts.get(best) ?? 0)) best = color;
  }
  return best;
}

export function companyNameTaken(companies: Company[], name: string, exceptId?: string): boolean {
  const needle = name.trim().toLowerCase();
  if (!needle) return false;
  return companies.some(
    (company) => company.id !== exceptId && company.name.trim().toLowerCase() === needle,
  );
}
