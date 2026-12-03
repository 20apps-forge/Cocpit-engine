import { formatTime, truncate } from "../lib/formatters";
import type { TopError } from "../server/aggregator";

export function TopErrorsPanel({ errors }: { errors: TopError[] }) {
  return (
    <section className="card" aria-labelledby="top-errors-heading">
      <h2 id="top-errors-heading" className="card-title">
        Top errors
      </h2>
      {errors.length === 0 ? (
        <p className="muted">No errors recorded.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Message</th>
                <th scope="col">Count</th>
                <th scope="col">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {errors.map((err) => (
                <tr key={err.message}>
                  <td title={err.message}>
                    <code>{truncate(err.message, 64)}</code>
                  </td>
                  <td>{err.count}</td>
                  <td>{formatTime(err.lastSeen)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
