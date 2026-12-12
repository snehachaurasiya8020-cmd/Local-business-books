import type { CustomerDue, DueEntry } from '../types';
import { daysSince } from './format';

/** Credits add to the balance, payments subtract from it. */
export function balanceOf(due: CustomerDue): number {
  return due.entries.reduce(
    (total, entry) => total + (entry.kind === 'credit' ? entry.amount : -entry.amount),
    0,
  );
}

export function isSettled(due: CustomerDue): boolean {
  return balanceOf(due) <= 0.009;
}

export function outstandingDues(dues: CustomerDue[]): CustomerDue[] {
  return dues.filter((due) => !isSettled(due));
}

export function totalOutstanding(dues: CustomerDue[]): number {
  return outstandingDues(dues).reduce((total, due) => total + balanceOf(due), 0);
}

export function collectedSince(dues: CustomerDue[], since: Date): number {
  const cutoff = since.getTime();
  return dues.reduce((total, due) => {
    const paid = due.entries.reduce((sum, entry) => {
      if (entry.kind !== 'payment') return sum;
      return new Date(entry.at).getTime() >= cutoff ? sum + entry.amount : sum;
    }, 0);
    return total + paid;
  }, 0);
}

/** Age in days of the oldest unpaid entry across all open dues. */
export function oldestOpenDays(dues: CustomerDue[], now: Date = new Date()): number {
  let oldest = 0;
  for (const due of outstandingDues(dues)) {
    const credits = due.entries.filter((entry) => entry.kind === 'credit');
    const first = credits.length > 0 ? credits[0] : due.entries[0];
    if (!first) continue;
    oldest = Math.max(oldest, daysSince(first.at, now));
  }
  return oldest;
}

/** The customer with the largest open balance, if any. */
export function largestDebtor(dues: CustomerDue[]): CustomerDue | null {
  const open = outstandingDues(dues);
  if (open.length === 0) return null;
  return open.reduce((top, due) => (balanceOf(due) > balanceOf(top) ? due : top), open[0]);
}

export function makeCredit(amount: number, note?: string, at = new Date().toISOString()): DueEntry {
  return { id: `e-${Math.random().toString(36).slice(2, 9)}`, kind: 'credit', amount, at, note };
}

export function makePayment(amount: number, note?: string, at = new Date().toISOString()): DueEntry {
  return { id: `e-${Math.random().toString(36).slice(2, 9)}`, kind: 'payment', amount, at, note };
}
