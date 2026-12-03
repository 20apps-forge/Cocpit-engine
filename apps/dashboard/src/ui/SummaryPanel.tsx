import { formatTime } from "../lib/formatters";
import type { Summary } from "../server/aggregator";

export function SummaryPanel({
  summary,
  lastUpdated,
}: {
  summary: Summary | null;
  lastUpdated: string | null;
}) {
  const rangeText = summary?.timeRange
    ? `${formatTime(summary.timeRange.from)} - ${formatTime(summary.timeRange.to)}`
    : "No events yet";

  return (
    <section className="card" aria-labelledby="summary-heading">
      <div className="panel-head">
        <h2 id="summary-heading" className="card-title">
          Summary
        </h2>
        <span className="muted">
          {lastUpdated ? `Last updated ${lastUpdated}` : "Loading..."}
        </span>
      </div>
      <div className="summary-grid">
        <div className="stat-box">
          <span className="stat-label">Total events</span>
          <strong className="stat-value">{summary?.totalEvents ?? 0}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Unique tools</span>
          <strong className="stat-value">{summary?.uniqueTools ?? 0}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Unique sessions</span>
          <strong className="stat-value">{summary?.uniqueSessions ?? 0}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Time range</span>
          <strong className="stat-value stat-small">{rangeText}</strong>
        </div>
      </div>
    </section>
  );
}
