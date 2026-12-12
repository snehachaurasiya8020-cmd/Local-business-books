import type { Business, BusinessData, Settings, SummaryNote } from '../types';
import { formatINR, pluralise } from './format';
import {
  balanceOf,
  collectedSince,
  largestDebtor,
  oldestOpenDays,
  outstandingDues,
  totalOutstanding,
} from './dues';
import { lowStockItems, stockConfidence } from './stock';

export interface SummaryContext {
  business: Business;
  data: BusinessData;
  now?: Date;
}

export interface LedgerFacts {
  businessName: string;
  businessType: string;
  openDues: number;
  totalOutstanding: number;
  oldestDueDays: number;
  collectedLast7Days: number;
  topDebtor: { name: string; balance: number } | null;
  lowStockCount: number;
  lowStockNames: string[];
  stockCount: number;
  confidence: number;
}

export function collectFacts({ business, data, now = new Date() }: SummaryContext): LedgerFacts {
  const open = outstandingDues(data.dues);
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
  const low = lowStockItems(data.stock);
  const top = largestDebtor(data.dues);

  return {
    businessName: business.name,
    businessType: business.typeLabel,
    openDues: open.length,
    totalOutstanding: totalOutstanding(data.dues),
    oldestDueDays: oldestOpenDays(data.dues, now),
    collectedLast7Days: collectedSince(data.dues, weekAgo),
    topDebtor: top ? { name: top.name, balance: balanceOf(top) } : null,
    lowStockCount: low.length,
    lowStockNames: low.slice(0, 3).map((item) => item.name),
    stockCount: data.stock.length,
    confidence: stockConfidence(data.stock, now).score,
  };
}

function listNames(names: string[]): string {
  return names.join(', ');
}

/**
 * Deterministic bilingual summary built entirely on-device. Used whenever no
 * Adaption key is configured, and as the fallback if the remote call fails.
 */
export function buildLocalSummary(context: SummaryContext): SummaryNote {
  const facts = collectFacts(context);
  const hindi: string[] = [];
  const english: string[] = [];

  if (facts.openDues === 0) {
    hindi.push('अभी कोई ग्राहक बकाया नहीं है — सारा हिसाब चुका हुआ है।');
    english.push('No customer dues are outstanding — every account is settled.');
  } else {
    const agePartHi =
      facts.oldestDueDays > 1 ? `, सबसे पुराना बकाया ${facts.oldestDueDays} दिन पुराना है` : '';
    const agePartEn =
      facts.oldestDueDays > 1 ? `, and the oldest bill is ${facts.oldestDueDays} days old` : '';
    const customerWordHi = facts.openDues === 1 ? 'ग्राहक' : 'ग्राहकों';
    hindi.push(
      `${facts.openDues} ${customerWordHi} से कुल ${formatINR(
        facts.totalOutstanding,
      )} वसूली बाकी है${agePartHi}।`,
    );
    english.push(
      `${facts.openDues} ${pluralise(facts.openDues, 'customer')} owe ${formatINR(
        facts.totalOutstanding,
      )} in total${agePartEn}.`,
    );
  }

  if (facts.collectedLast7Days > 0) {
    hindi.push(`पिछले सात दिनों में ${formatINR(facts.collectedLast7Days)} की वसूली हुई।`);
    english.push(`${formatINR(facts.collectedLast7Days)} was collected over the last seven days.`);
  }

  if (facts.stockCount === 0) {
    hindi.push('स्टॉक की जानकारी अभी दर्ज नहीं की गई है।');
    english.push('No stock items are being tracked yet.');
  } else if (facts.lowStockCount === 0) {
    hindi.push(`सभी ${facts.stockCount} सामान स्टॉक में पर्याप्त हैं।`);
    english.push(`All ${facts.stockCount} tracked ${pluralise(facts.stockCount, 'item')} are above the reorder level.`);
  } else {
    const names = listNames(facts.lowStockNames);
    const extra = facts.lowStockCount > facts.lowStockNames.length ? ' आदि' : '';
    hindi.push(`${facts.lowStockCount} सामान कम स्टॉक में हैं — ${names}${extra}।`);
    english.push(
      `${facts.lowStockCount} ${pluralise(facts.lowStockCount, 'item')} running low — ${names}${
        facts.lowStockCount > facts.lowStockNames.length ? ' and more' : ''
      }.`,
    );
  }

  const firstLow = facts.lowStockNames[0];
  if (firstLow && facts.topDebtor) {
    hindi.push(
      `आज का सुझाव: ${firstLow} का ऑर्डर लगाइए और ${facts.topDebtor.name} से ${formatINR(
        facts.topDebtor.balance,
      )} बकाया याद दिलाइए।`,
    );
    english.push(
      `Today: reorder ${firstLow} and send ${facts.topDebtor.name} a reminder for ${formatINR(
        facts.topDebtor.balance,
      )}.`,
    );
  } else if (firstLow) {
    hindi.push(`आज का सुझाव: ${firstLow} का ऑर्डर लगाइए।`);
    english.push(`Today: reorder ${firstLow}.`);
  } else if (facts.topDebtor) {
    hindi.push(
      `आज का सुझाव: ${facts.topDebtor.name} से ${formatINR(facts.topDebtor.balance)} बकाया वसूलने के लिए याद दिलाइए।`,
    );
    english.push(
      `Today: remind ${facts.topDebtor.name} about the ${formatINR(facts.topDebtor.balance)} balance.`,
    );
  } else {
    hindi.push('आज का सुझाव: हिसाब साफ़ है, अगले सप्ताह फिर जाँच लें।');
    english.push('Today: books look clean — check again next week.');
  }

  return {
    hindi: hindi.join('\n'),
    english: english.join('\n'),
    confidence: facts.confidence,
    source: 'local',
    generatedAt: new Date().toISOString(),
  };
}

export function hasAdaptionKey(settings: Settings): boolean {
  return settings.adaptionKey.trim().length > 0;
}

interface AdaptionPayload {
  hindi?: unknown;
  english?: unknown;
  confidence?: unknown;
  data?: { hindi?: unknown; english?: unknown; confidence?: unknown };
  summary?: { hindi?: unknown; english?: unknown; confidence?: unknown };
}

function textFrom(payload: AdaptionPayload, key: 'hindi' | 'english'): string {
  const direct = payload[key];
  if (typeof direct === 'string' && direct.trim()) return direct.trim();
  const nested = payload.data?.[key] ?? payload.summary?.[key];
  return typeof nested === 'string' ? nested.trim() : '';
}

function confidenceFrom(payload: AdaptionPayload, fallback: number): number {
  const raw = payload.confidence ?? payload.data?.confidence ?? payload.summary?.confidence;
  const value = Number(raw);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, Math.round(value)));
}

/**
 * Generate the summary note. With an Adaption key configured the remote service
 * is called; with no key (or any failure) the local generator is used so the
 * note always renders.
 */
export async function generateSummary(
  context: SummaryContext,
  settings: Settings,
): Promise<SummaryNote> {
  const local = buildLocalSummary(context);
  if (!hasAdaptionKey(settings)) return local;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);

  try {
    const response = await fetch(settings.adaptionEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.adaptionKey.trim()}`,
      },
      body: JSON.stringify({
        task: 'summarise_business_ledger',
        language: ['hindi', 'english'],
        format: 'json',
        business: { name: context.business.name, type: context.business.typeLabel },
        facts: collectFacts(context),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Adaption responded ${response.status}`);
    }

    const payload = (await response.json()) as AdaptionPayload;
    const hindi = textFrom(payload, 'hindi');
    const english = textFrom(payload, 'english');
    if (!hindi || !english) {
      throw new Error('Adaption response was missing summary text');
    }

    return {
      hindi,
      english,
      confidence: confidenceFrom(payload, local.confidence),
      source: 'adaption',
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Adaption request failed';
    return { ...local, fallbackReason: reason, generatedAt: new Date().toISOString() };
  } finally {
    clearTimeout(timer);
  }
}
