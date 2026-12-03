import { useRoutesStore } from "./state/routes-store";
import type { ActiveTab } from "./state/types";
import { InspectorTab } from "./ui/InspectorTab";
import { PresetsTab } from "./ui/PresetsTab";
import { RoutesTab } from "./ui/RoutesTab";
import { ToastStack } from "./ui/Toast";

const TABS: Array<{ id: ActiveTab; label: string }> = [
  { id: "routes", label: "Routes" },
  { id: "inspector", label: "Inspector" },
  { id: "presets", label: "Presets" },
];

export function App() {
  const { state, setActiveTab } = useRoutesStore();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">Cocpit Playground</h1>
          <p className="app-subtitle">
            Local dev harness for testing Cocpit routes, HTML/CSS/JS rewriting, and presets.
          </p>
        </div>
        <nav className="tab-nav" aria-label="Playground sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${state.activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
              aria-current={state.activeTab === tab.id ? "page" : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main">
        {state.loading ? (
          <p className="muted">Loading playground state...</p>
        ) : state.activeTab === "routes" ? (
          <RoutesTab />
        ) : state.activeTab === "inspector" ? (
          <InspectorTab />
        ) : (
          <PresetsTab />
        )}
      </main>

      <ToastStack />
    </div>
  );
}
