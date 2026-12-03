import type { ToolRow } from "../server/aggregator";

export function ByToolPanel({ rows }: { rows: ToolRow[] }) {
  return (
    <section className="card" aria-labelledby="by-tool-heading">
      <h2 id="by-tool-heading" className="card-title">
        By tool
      </h2>
      {rows.length === 0 ? (
        <p className="muted">No tool activity recorded yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Tool</th>
                <th scope="col">Total</th>
                <th scope="col">Pageview</th>
                <th scope="col">Click</th>
                <th scope="col">Error</th>
                <th scope="col">Custom</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.tool}>
                  <td>
                    <code>{row.tool}</code>
                  </td>
                  <td>{row.total}</td>
                  <td>{row.byType.pageview}</td>
                  <td>{row.byType.click}</td>
                  <td>{row.byType.error}</td>
                  <td>{row.byType.custom}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
