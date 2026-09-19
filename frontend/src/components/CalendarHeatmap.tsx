import { useState } from "react";

interface CalendarHeatmapProps {
  counts: Record<string, number>;
  weeks?: number;
}

interface Cell {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
}

function levelFor(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count === 3) return 3;
  return 4;
}

function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildWeeks(counts: Record<string, number>, weeks: number): Cell[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const end = new Date(today);
  // Align to the end of this week (Saturday)
  end.setDate(end.getDate() + (6 - end.getDay()));

  const start = new Date(end);
  start.setDate(start.getDate() - weeks * 7 + 1);

  const columns: Cell[][] = [];
  const cursor = new Date(start);
  for (let w = 0; w < weeks; w++) {
    const column: Cell[] = [];
    for (let d = 0; d < 7; d++) {
      const iso = toISODate(cursor);
      column.push({
        date: iso,
        count: counts[iso] ?? 0,
        level: levelFor(counts[iso] ?? 0),
        isFuture: cursor > today,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(column);
  }
  return columns;
}

function monthLabel(dateIso: string): string {
  return new Date(dateIso).toLocaleDateString(undefined, { month: "short" });
}

export function CalendarHeatmap({ counts, weeks = 26 }: CalendarHeatmapProps) {
  const columns = buildWeeks(counts, weeks);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: string } | null>(null);

  let lastMonth = "";

  return (
    <div className="heatmap">
      <div className="heatmap__scroll">
        <div className="heatmap__grid">
          {columns.map((column, colIndex) => {
            const firstOfMonth = monthLabel(column[0].date);
            const showLabel = firstOfMonth !== lastMonth;
            if (showLabel) lastMonth = firstOfMonth;

            return (
              <div className="heatmap__column" key={colIndex}>
                <div className="heatmap__month-label">{showLabel ? firstOfMonth : ""}</div>
                {column.map((cell) => (
                  <div
                    key={cell.date}
                    className={`heatmap__cell${cell.isFuture ? " heatmap__cell--future" : ""}`}
                    data-level={cell.level}
                    onMouseEnter={(e) => {
                      if (cell.isFuture) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const dateLabel = new Date(cell.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      });
                      setTooltip({
                        x: rect.left + rect.width / 2,
                        y: rect.top,
                        content: `${cell.count} drink${cell.count === 1 ? "" : "s"} · ${dateLabel}`,
                      });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="heatmap__legend">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div key={level} className="heatmap__cell" data-level={level} />
        ))}
        <span>More</span>
      </div>

      {tooltip && (
        <div
          className="heatmap__tooltip"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
}
