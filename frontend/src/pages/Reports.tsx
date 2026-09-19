import { CalendarHeatmap } from "../components/CalendarHeatmap";
import { MonthlySpendChart } from "../components/MonthlySpendChart";
import { StatTile } from "../components/StatTile";
import { useFinance } from "../context/FinanceContext";
import { useBeers } from "../hooks/useBeers";
import { drinksByDate, summarize, summarizeFinance } from "../lib/beerStats";

export function Reports() {
  const { beers, loading, error } = useBeers();
  const { enabled: financeEnabled } = useFinance();

  if (loading) {
    return (
      <div className="page">
        <p>Loading reports…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <p className="error-banner">{error}</p>
      </div>
    );
  }

  const stats = summarize(beers);
  const heatmapCounts = drinksByDate(beers);
  const finance = financeEnabled ? summarizeFinance(beers) : null;

  return (
    <div className="page">
      <h1>Reports</h1>

      <div className="stat-grid">
        <StatTile label="Total drinks" value={String(stats.totalDrinks)} />
        <StatTile
          label="Average rating"
          value={stats.averageRating != null ? `${stats.averageRating.toFixed(1)} ★` : "–"}
        />
        <StatTile label="Top style" value={stats.topStyle?.label ?? "–"} />
        <StatTile label="Top brewery" value={stats.topBrewery?.label ?? "–"} />
      </div>

      <section className="report-section">
        <h2>Drinking activity</h2>
        <CalendarHeatmap counts={heatmapCounts} />
      </section>

      {finance && (
        <section className="report-section">
          <h2>Finance</h2>
          <div className="stat-grid">
            <StatTile label="Total spent" value={`$${finance.totalSpend.toFixed(2)}`} />
            <StatTile
              label="Average per drink"
              value={finance.averageFee != null ? `$${finance.averageFee.toFixed(2)}` : "–"}
            />
            <StatTile label="Drinks with a fee" value={String(finance.drinkCount)} />
          </div>
          <h3>Spend by month</h3>
          <MonthlySpendChart data={finance.monthlySpend} />
        </section>
      )}
    </div>
  );
}
