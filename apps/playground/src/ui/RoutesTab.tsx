import { formatRouteTitle } from "../lib/formatters";
import { useRoutesStore } from "../state/routes-store";
import { IframePreview } from "./IframePreview";
import { RouteEditor } from "./RouteEditor";

export function RoutesTab() {
  const { state, selectPath, deleteRoute } = useRoutesStore();

  return (
    <div className="routes-layout">
      <div className="routes-sidebar">
        <RouteEditor />
        <section className="card">
          <h2 className="card-title">Active routes ({state.routes.length})</h2>
          {state.routes.length === 0 ? (
            <p className="muted">No routes configured yet. Add one above or load a preset.</p>
          ) : (
            <ul className="route-list">
              {state.routes.map((route) => {
                const selected = state.selectedPath === route.path;
                return (
                  <li key={route.path} className={`route-item ${selected ? "selected" : ""}`}>
                    <button
                      type="button"
                      className="route-select"
                      onClick={() => selectPath(route.path)}
                    >
                      <span className="route-name">
                        {formatRouteTitle(route.path, route.label)}
                      </span>
                      <span className="route-target">{route.target}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => void deleteRoute(route.path)}
                      aria-label={`Delete route ${route.path}`}
                    >
                      Delete
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <section className="card preview-panel">
        <h2 className="card-title">Live preview</h2>
        <IframePreview path={state.selectedPath} />
      </section>
    </div>
  );
}
