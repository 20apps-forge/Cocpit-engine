import { type FormEvent, useState } from "react";
import { useRoutesStore } from "../state/routes-store";

export function RouteEditor() {
  const { state, addRoute } = useRoutesStore();
  const [path, setPath] = useState("/tools/demo");
  const [target, setTarget] = useState("");
  const [label, setLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const effectiveTarget = target !== "" ? target : state.fixtureOrigin;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    const trimmedLabel = label.trim();
    const ok = await addRoute({
      path: path.trim(),
      target: effectiveTarget.trim(),
      ...(trimmedLabel !== "" ? { label: trimmedLabel } : {}),
    });
    setSubmitting(false);
    if (ok) {
      setLabel("");
    }
  }

  return (
    <form className="card route-form" onSubmit={handleSubmit}>
      <h2 className="card-title">Add route</h2>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="route-path">Public path</label>
          <input
            id="route-path"
            type="text"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            placeholder="/tools/analytics"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="route-target">Target origin</label>
          <input
            id="route-target"
            type="url"
            value={effectiveTarget}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="http://127.0.0.1:4000"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="route-label">Label (optional)</label>
          <input
            id="route-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Analytics"
          />
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Adding..." : "Add route"}
        </button>
      </div>
    </form>
  );
}
