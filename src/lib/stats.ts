import type { Drink } from './db';
import {
  addDays,
  addMonths,
  dateKey,
  dayKey,
  daysBetween,
  drinkDate,
  MONTHS,
  monthKey,
  parseDateKey,
  WEEKDAYS,
  weekdayIndex,
} from './day';

export type Range = '7d' | '30d' | '12m' | 'all';

export const RANGE_LABELS: Record<Range, string> = {
  '7d': '7 days',
  '30d': '30 days',
  '12m': '12 months',
  all: 'All time',
};

export type Bar = { label: string; value: number };

export type FinanceReport = {
  spent: number;
  pricedCount: number;
  avgPerDrink: number;
  avgPerDrinkingDay: number;
  priciestDay: { date: Date; amount: number } | null;
  bars: Bar[];
  otherCurrencyCount: number;
};

export type Report = {
  total: number;
  drinkingDays: number;
  periodDays: number;
  dryDays: number;
  avgPerDrinkingDay: number;
  avgPerWeek: number;
  biggestDay: { date: Date; count: number } | null;
  bars: Bar[];
  barsTitle: string;
  weekdays: Bar[];
  hours: Bar[];
  topWeekday: string | null;
  peakHour: string | null;
  finance: FinanceReport | null;
};

export type Streaks = {
  currentDry: number;
  longestDry: number;
  longestDrinking: number;
};

// Hours ordered from the start of a drinking day (6 AM) so a night out reads left to right.
const HOUR_ORDER = [...Array.from({ length: 18 }, (_, i) => i + 6), 0, 1, 2, 3, 4, 5];

export function hourLabel(h: number): string {
  if (h === 0) return '12a';
  if (h === 12) return '12p';
  return h < 12 ? `${h}a` : `${h - 12}p`;
}

function rangeStart(range: Range, today: Date, drinks: Drink[]): Date {
  switch (range) {
    case '7d':
      return addDays(today, -6);
    case '30d':
      return addDays(today, -29);
    case '12m':
      return addMonths(today, -11);
    case 'all':
      return drinks.length ? drinkDate(drinks[0].ts) : today;
  }
}

function buildBars(
  range: Range,
  start: Date,
  today: Date,
  items: Drink[],
  value: (d: Drink) => number,
): Bar[] {
  if (range === '7d' || range === '30d') {
    const byDay = new Map<string, number>();
    for (const d of items) {
      const k = dayKey(d.ts);
      byDay.set(k, (byDay.get(k) ?? 0) + value(d));
    }
    const n = daysBetween(start, today) + 1;
    return Array.from({ length: n }, (_, i) => {
      const date = addDays(start, i);
      return {
        label: range === '7d' ? WEEKDAYS[weekdayIndex(date)] : String(date.getDate()),
        value: byDay.get(dateKey(date)) ?? 0,
      };
    });
  }

  const byMonth = new Map<string, number>();
  for (const d of items) {
    const k = monthKey(drinkDate(d.ts));
    byMonth.set(k, (byMonth.get(k) ?? 0) + value(d));
  }
  // Cap "all time" at the last 24 months so bars stay readable.
  let first = new Date(start.getFullYear(), start.getMonth(), 1);
  const minFirst = addMonths(today, -23);
  if (first < minFirst) first = minFirst;
  const bars: Bar[] = [];
  for (let m = first; m <= today; m = addMonths(m, 1)) {
    bars.push({ label: MONTHS[m.getMonth()].slice(0, 1), value: byMonth.get(monthKey(m)) ?? 0 });
  }
  return bars;
}

function maxBy<T>(entries: [T, number][]): [T, number] | null {
  let best: [T, number] | null = null;
  for (const e of entries) if (e[1] > 0 && (!best || e[1] > best[1])) best = e;
  return best;
}

export function computeReport(drinks: Drink[], range: Range, currency: string, now = Date.now()): Report {
  const today = drinkDate(now);
  const start = rangeStart(range, today, drinks);
  const startKey = dateKey(start);
  const inRange = drinks.filter((d) => dayKey(d.ts) >= startKey);

  const byDay = new Map<string, number>();
  for (const d of inRange) {
    const k = dayKey(d.ts);
    byDay.set(k, (byDay.get(k) ?? 0) + 1);
  }

  const total = inRange.length;
  const drinkingDays = byDay.size;
  const periodDays = daysBetween(start, today) + 1;
  const biggest = maxBy([...byDay.entries()]);

  const weekdayCounts = new Array(7).fill(0);
  const hourCounts = new Array(24).fill(0);
  for (const d of inRange) {
    weekdayCounts[weekdayIndex(drinkDate(d.ts))]++;
    hourCounts[new Date(d.ts).getHours()]++;
  }
  const weekdays = WEEKDAYS.map((label, i) => ({ label, value: weekdayCounts[i] }));
  const hours = HOUR_ORDER.map((h) => ({ label: hourLabel(h), value: hourCounts[h] }));
  const topWeekday = maxBy(weekdays.map((b) => [b.label, b.value] as [string, number]));
  const peakHour = maxBy(hours.map((b) => [b.label, b.value] as [string, number]));

  let finance: FinanceReport | null = null;
  const priced = inRange.filter((d) => d.cost != null && d.currency === currency);
  if (priced.length) {
    const spentByDay = new Map<string, number>();
    let spent = 0;
    for (const d of priced) {
      spent += d.cost!;
      const k = dayKey(d.ts);
      spentByDay.set(k, (spentByDay.get(k) ?? 0) + d.cost!);
    }
    const priciest = maxBy([...spentByDay.entries()]);
    finance = {
      spent,
      pricedCount: priced.length,
      avgPerDrink: spent / priced.length,
      avgPerDrinkingDay: spent / spentByDay.size,
      priciestDay: priciest ? { date: parseDateKey(priciest[0]), amount: priciest[1] } : null,
      bars: buildBars(range, start, today, priced, (d) => d.cost!),
      otherCurrencyCount: inRange.filter((d) => d.cost != null && d.currency !== currency).length,
    };
  }

  return {
    total,
    drinkingDays,
    periodDays,
    dryDays: periodDays - drinkingDays,
    avgPerDrinkingDay: drinkingDays ? total / drinkingDays : 0,
    avgPerWeek: (total / periodDays) * 7,
    biggestDay: biggest ? { date: parseDateKey(biggest[0]), count: biggest[1] } : null,
    bars: buildBars(range, start, today, inRange, () => 1),
    barsTitle: range === '7d' || range === '30d' ? 'Drinks per day' : 'Drinks per month',
    weekdays,
    hours,
    topWeekday: topWeekday?.[0] ?? null,
    peakHour: peakHour?.[0] ?? null,
    finance,
  };
}

export function computeStreaks(drinks: Drink[], now = Date.now()): Streaks {
  if (!drinks.length) return { currentDry: 0, longestDry: 0, longestDrinking: 0 };
  const days = new Set(drinks.map((d) => dayKey(d.ts)));
  const today = drinkDate(now);
  let dry = 0;
  let wet = 0;
  let longestDry = 0;
  let longestDrinking = 0;
  for (let d = drinkDate(drinks[0].ts); d <= today; d = addDays(d, 1)) {
    if (days.has(dateKey(d))) {
      wet++;
      dry = 0;
    } else {
      dry++;
      wet = 0;
    }
    longestDry = Math.max(longestDry, dry);
    longestDrinking = Math.max(longestDrinking, wet);
  }
  return { currentDry: dry, longestDry, longestDrinking };
}
