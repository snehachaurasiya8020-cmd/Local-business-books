import type { StockItem } from '../types';
import { clamp, daysSince, pluralise } from './format';

export type ConfidenceLabel = 'High' | 'Moderate' | 'Low';

export interface StockConfidence {
  score: number;
  label: ConfidenceLabel;
  reasons: string[];
}

export function isLowStock(item: StockItem): boolean {
  return item.qty <= item.threshold;
}

/** Low items first, then closest to the reorder level. */
export function lowStockItems(stock: StockItem[]): StockItem[] {
  return stock
    .filter(isLowStock)
    .slice()
    .sort((a, b) => a.qty - b.qty);
}

export function sortStock(stock: StockItem[]): StockItem[] {
  return stock.slice().sort((a, b) => {
    const lowA = isLowStock(a) ? 0 : 1;
    const lowB = isLowStock(b) ? 0 : 1;
    if (lowA !== lowB) return lowA - lowB;
    return a.name.localeCompare(b.name);
  });
}

/**
 * How much we trust the low-stock reading. Driven by data coverage (does each
 * item have a reorder level?), freshness of the last stock update, and sample
 * size. Deterministic so it can be unit tested.
 */
export function stockConfidence(stock: StockItem[], now: Date = new Date()): StockConfidence {
  if (stock.length === 0) {
    return {
      score: 15,
      label: 'Low',
      reasons: ['No stock items tracked yet'],
    };
  }

  const withThreshold = stock.filter((item) => item.threshold > 0).length;
  const coverage = withThreshold / stock.length;

  const freshest = Math.min(...stock.map((item) => daysSince(item.updatedAt, now)));
  const freshness = freshest <= 1 ? 1 : freshest <= 3 ? 0.75 : freshest <= 7 ? 0.5 : 0.25;

  const sample = Math.min(stock.length, 8) / 8;
  const raw = 40 + coverage * 32 + freshness * 18 + sample * 10;
  const score = Math.round(clamp(raw, 10, 97));

  const reasons = [
    `${withThreshold} of ${stock.length} ${pluralise(stock.length, 'item')} have a reorder level`,
    freshest <= 0
      ? 'Stock was updated today'
      : `Last stock update ${freshest} ${pluralise(freshest, 'day')} ago`,
    `Tracking ${stock.length} ${pluralise(stock.length, 'item')}`,
  ];

  return { score, label: score >= 80 ? 'High' : score >= 60 ? 'Moderate' : 'Low', reasons };
}
