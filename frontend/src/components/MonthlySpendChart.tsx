import { useState } from "react";
import type { MonthlySpend } from "../lib/beerStats";

interface MonthlySpendChartProps {
  data: MonthlySpend[];
}

export function MonthlySpendChart({ data }: MonthlySpendChartProps) {
  const [hovered, setHovered] = useState<{ x: number; y: number; content: string } | null>(null);
  const max = Math.max(1, ...data.map((m) => m.total));

  return (
    <div className="spend-chart">
      <div className="spend-chart__bars">
        {data.map((m) => {
          const heightPct = (m.total / max) * 100;
          return (
            <div className="spend-chart__col" key={m.month}>
              <div className="spend-chart__track">
                <div
                  className="spend-chart__bar"
                  style={{ height: `${Math.max(heightPct, m.total > 0 ? 4 : 0)}%` }}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setHovered({
                      x: rect.left + rect.width / 2,
                      y: rect.top,
                      content: `${m.label}: $${m.total.toFixed(2)}`,
                    });
                  }}
                  onMouseLeave={() => setHovered(null)}
                />
              </div>
              <span className="spend-chart__label">{m.label}</span>
            </div>
          );
        })}
      </div>

      {hovered && (
        <div className="heatmap__tooltip" style={{ left: hovered.x, top: hovered.y }}>
          {hovered.content}
        </div>
      )}
    </div>
  );
}
