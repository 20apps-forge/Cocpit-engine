import { type FormEvent, useState } from "react";
import { useRoutesStore } from "../state/routes-store";

export function PresetsTab() {
  const { state, savePreset, loadPreset, deletePreset } = useRoutesStore();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    setSaving(true);
    const ok = await savePreset(trimmed);
    setSaving(false);
    if (ok) {
      setName("");
    }
  }

  return (
    <div className="presets-layout">
      <form className="card preset-form" onSubmit={handleSave}>
        <h2 className="card-title">Save current routes as preset</h2>
        <div className="preset-row">
          <div className="field">
            <label htmlFor="preset-name">Preset name</label>
            <input
              id="preset-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="local-fixture"
              pattern="[A-Za-z0-9_-]{1,40}"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : "Save preset"}
          </button>
        </div>
        <p className="muted">
          Presets are saved locally under <code>apps/playground/.playground/presets/</code> and
          ignored by Git.
        </p>
      </form>

      <section className="card">
        <h2 className="card-title">Saved presets ({state.presets.length})</h2>
        {state.presets.length === 0 ? (
          <p className="muted">No saved presets yet.</p>
        ) : (
          <ul className="preset-list">
            {state.presets.map((preset) => (
              <li key={preset} className="preset-item">
                <code>{preset}</code>
                <div className="preset-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => void loadPreset(preset)}
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => void deletePreset(preset)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
