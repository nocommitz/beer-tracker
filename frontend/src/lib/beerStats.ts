import type { Beer } from "../types/beer";

export interface TopEntry {
  label: string;
  count: number;
}

function topByFrequency(values: string[]): TopEntry | null {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  let best: TopEntry | null = null;
  for (const [label, count] of counts) {
    if (!best || count > best.count) {
      best = { label, count };
    }
  }
  return best;
}

export function summarize(beers: Beer[]) {
  const rated = beers.filter((b) => b.rating > 0);
  const averageRating =
    rated.length === 0 ? null : rated.reduce((sum, b) => sum + b.rating, 0) / rated.length;

  return {
    totalDrinks: beers.length,
    averageRating,
    topStyle: topByFrequency(beers.map((b) => b.style)),
    topBrewery: topByFrequency(beers.map((b) => b.brewery)),
  };
}

export function drinksByDate(beers: Beer[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const beer of beers) {
    counts[beer.tastedOn] = (counts[beer.tastedOn] ?? 0) + 1;
  }
  return counts;
}

export interface MonthlySpend {
  month: string; // YYYY-MM
  label: string; // "Jan"
  total: number;
}

export function summarizeFinance(beers: Beer[]) {
  const withFee = beers.filter((b) => b.fee != null) as (Beer & { fee: number })[];
  const totalSpend = withFee.reduce((sum, b) => sum + b.fee, 0);
  const averageFee = withFee.length === 0 ? null : totalSpend / withFee.length;

  const now = new Date();
  const months: MonthlySpend[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString(undefined, { month: "short" });
    months.push({ month, label, total: 0 });
  }
  const byMonth = new Map(months.map((m) => [m.month, m]));
  for (const beer of withFee) {
    const month = beer.tastedOn.slice(0, 7);
    const entry = byMonth.get(month);
    if (entry) {
      entry.total += beer.fee;
    }
  }

  return { totalSpend, averageFee, drinkCount: withFee.length, monthlySpend: months };
}
