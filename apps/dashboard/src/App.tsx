import type { CocpitEvent } from "@cocpit/types";
import { useCallback, useEffect, useState } from "react";
import { dashboardApi } from "./lib/api-client";
import type { Summary, TimeSeriesBucket, ToolRow, TopError } from "./server/aggregator";
import { useFilterStore } from "./state/filter-store";
import { ByToolPanel } from "./ui/ByToolPanel";
import { RecentEventsPanel } from "./ui/RecentEventsPanel";
import { SummaryPanel } from "./ui/SummaryPanel";
import { TimeSeriesPanel } from "./ui/TimeSeriesPanel";
import { Toast, type ToastItem } from "./ui/Toast";
import { TopErrorsPanel } from "./ui/TopErrorsPanel";

let toastSeq = 1;

export function App() {
  const { filter } = useFilterStore();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [byTool, setByTool] = useState<ToolRow[]>([]);
  const [buckets, setBuckets] = useState<TimeSeriesBucket[]>([]);
  const [topErrs, setTopErrs] = useState<TopError[]>([]);
  const [events, setEvents] = useState<CocpitEvent[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((tone: ToastItem["tone"], text: string) => {
    const id = toastSeq;
    toastSeq += 1;
    setToasts((prev) => [...prev.slice(-3), { id, tone, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const fetchAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const [sumData, toolData, tsData, errData, evData] = await Promise.all([
        dashboardApi.getSummary(),
        dashboardApi.getByTool(),
        dashboardApi.getTimeSeries(24),
        dashboardApi.getTopErrors(10),
        dashboardApi.getEvents({
          limit: 100,
          ...(filter.tool ? { tool: filter.tool } : {}),
          ...(filter.type ? { type: filter.type } : {}),
          ...(filter.q ? { q: filter.q } : {}),
        }),
      ]);
      setSummary(sumData);
      setByTool(toolData);
      setBuckets(tsData);
      setTopErrs(errData);
      setEvents(evData);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Failed to refresh dashboard");
    } finally {
      setRefreshing(false);
    }
  }, [filter.tool, filter.type, filter.q, notify]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        void fetchAll();
      }
    }, 30_000);
    return () => clearInterval(timer);
  }, [fetchAll]);

  async function handleSeed() {
    setSeeding(true);
    try {
      const res = await dashboardApi.seed(100);
      notify("success", `Seeded ${res.appended} synthetic events`);
      await fetchAll();
    } catch (err) {
      notify("error", err instanceof Error ? err.message : "Seeding failed");
    } finally {
      setSeeding(false);
    }
  }

  const tools = byTool.map((r) => r.tool);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">Cocpit Analytics Dashboard</h1>
          <p className="app-subtitle">
            Local, read-only viewer for Cocpit SDK events stored in JSONL.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void handleSeed()}
            disabled={seeding}
          >
            {seeding ? "Seeding..." : "Seed 100 events"}
          </button>
        </div>
      </header>

      <main className="panels-stack">
        <SummaryPanel summary={summary} lastUpdated={lastUpdated} />
        <ByToolPanel rows={byTool} />
        <TimeSeriesPanel buckets={buckets} />
        <TopErrorsPanel errors={topErrs} />
        <RecentEventsPanel
          events={events}
          tools={tools}
          onRefresh={() => void fetchAll()}
          refreshing={refreshing}
        />
      </main>

      <Toast
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
