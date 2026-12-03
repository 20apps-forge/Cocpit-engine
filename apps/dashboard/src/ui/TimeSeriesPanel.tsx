import { buildLinePath } from "../lib/line-path";
import type { TimeSeriesBucket } from "../server/aggregator";

const SERIES = [
  { key: "pageview", label: "Pageview", color: "#38bdf8" },
  { key: "custom", label: "Custom", color: "#4ade80" },
  { key: "click", label: "Click", color: "#facc15" },
  { key: "error", label: "Error", color: "#f87171" },
] as const;

export function TimeSeriesPanel({ buckets }: { buckets: TimeSeriesBucket[] }) {
  const width = 600;
  const height = 200;

  let maxVal = 1;
  for (const b of buckets) {
    for (const s of SERIES) {
      if (b.counts[s.key] > maxVal) {
        maxVal = b.counts[s.key];
      }
    }
  }

  return (
    <section className="card" aria-labelledby="timeseries-heading">
      <h2 id="timeseries-heading" className="card-title">
        Time series (last 24h)
      </h2>
      {buckets.length === 0 ? (
        <p className="muted">No time-series data available.</p>
      ) : (
        <>
          <svg
            className="ts-chart"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Hourly event counts by type"
          >
            <title>Hourly event counts over the last 24 hours</title>
            <desc>Four series showing pageview, custom, click, and error event counts.</desc>
            <line x1="0" y1={height - 12} x2={width} y2={height - 12} className="ts-axis" />
            {SERIES.map((s) => {
              const points = buckets.map((b) => b.counts[s.key]);
              const d = buildLinePath(points, width, height, maxVal);
              return (
                <path
                  key={s.key}
                  d={d}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
          <ul className="legend">
            {SERIES.map((s) => (
              <li key={s.key} className="legend-item">
                <span className="legend-swatch" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
