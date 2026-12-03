import type { CocpitEvent } from "@cocpit/types";
import { formatEventDetails, formatTime, truncate } from "../lib/formatters";
import { FilterBar } from "./FilterBar";

export function RecentEventsPanel({
  events,
  tools,
  onRefresh,
  refreshing,
}: {
  events: CocpitEvent[];
  tools: string[];
  onRefresh: () => void;
  refreshing: boolean;
}) {
  return (
    <section className="card" aria-labelledby="recent-events-heading">
      <h2 id="recent-events-heading" className="card-title">
        Recent events ({events.length})
      </h2>
      <FilterBar tools={tools} onRefresh={onRefresh} refreshing={refreshing} />
      {events.length === 0 ? (
        <p className="muted">No matching events.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Tool</th>
                <th scope="col">Type</th>
                <th scope="col">URL</th>
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td>{formatTime(ev.ts)}</td>
                  <td>
                    <code>{ev.tool}</code>
                  </td>
                  <td>
                    <span className={`badge badge-${ev.type}`}>{ev.type}</span>
                  </td>
                  <td title={ev.url}>{truncate(ev.url, 44)}</td>
                  <td>{formatEventDetails(ev)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
