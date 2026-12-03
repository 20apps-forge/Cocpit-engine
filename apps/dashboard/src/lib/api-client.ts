import type { CocpitEvent } from "@cocpit/types";
import type { Summary, TimeSeriesBucket, ToolRow, TopError } from "../server/aggregator";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string; message?: string };
  if (!res.ok) {
    throw new Error(data.message ?? data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

/**
 * Typed client for `/api/dashboard/*`.
 */
export const dashboardApi = {
  getSummary(): Promise<Summary> {
    return fetchJson<Summary>("/api/dashboard/summary");
  },

  getByTool(): Promise<ToolRow[]> {
    return fetchJson<ToolRow[]>("/api/dashboard/by-tool");
  },

  getTimeSeries(hours = 24): Promise<TimeSeriesBucket[]> {
    return fetchJson<TimeSeriesBucket[]>(`/api/dashboard/timeseries?hours=${hours}`);
  },

  getTopErrors(limit = 10): Promise<TopError[]> {
    return fetchJson<TopError[]>(`/api/dashboard/top-errors?limit=${limit}`);
  },

  getEvents(params: {
    limit?: number;
    tool?: string;
    type?: string;
    q?: string;
  }): Promise<CocpitEvent[]> {
    const qs = new URLSearchParams();
    qs.set("limit", String(params.limit ?? 100));
    if (params.tool) {
      qs.set("tool", params.tool);
    }
    if (params.type) {
      qs.set("type", params.type);
    }
    if (params.q) {
      qs.set("q", params.q);
    }
    return fetchJson<CocpitEvent[]>(`/api/dashboard/events?${qs.toString()}`);
  },

  seed(count = 100): Promise<{ appended: number }> {
    return fetchJson<{ appended: number }>("/api/dashboard/seed", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ count }),
    });
  },
};
