import type { CocpitEvent } from "@cocpit/types";

/**
 * High-level summary metrics for collected events.
 */
export interface Summary {
  totalEvents: number;
  uniqueTools: number;
  uniqueSessions: number;
  timeRange: { from: string; to: string } | null;
}

/**
 * Per-tool breakdown row.
 */
export interface ToolRow {
  tool: string;
  total: number;
  byType: { pageview: number; click: number; error: number; custom: number };
}

/**
 * Hourly time-series bucket.
 */
export interface TimeSeriesBucket {
  /** ISO-8601 bucket start (hour-truncated). */
  bucketStart: string;
  counts: { pageview: number; click: number; error: number; custom: number };
}

/**
 * Aggregated error entry.
 */
export interface TopError {
  message: string;
  count: number;
  /** Truncated stack excerpt from the most recent occurrence. */
  lastStack?: string;
  lastSeen: string;
}

function isValidEventObj(value: unknown): value is CocpitEvent {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return typeof obj.ts === "string" && typeof obj.type === "string";
}

/**
 * Compute overall summary counts and time range across `events`.
 *
 * @param events - Event array.
 * @returns Summary metrics.
 */
export function summarize(events: CocpitEvent[]): Summary {
  const tools = new Set<string>();
  const sessions = new Set<string>();
  let minMs = Number.POSITIVE_INFINITY;
  let maxMs = Number.NEGATIVE_INFINITY;
  let totalEvents = 0;

  for (const ev of events) {
    if (!isValidEventObj(ev)) {
      continue;
    }
    totalEvents += 1;
    if (typeof ev.tool === "string") {
      tools.add(ev.tool);
    }
    if (typeof ev.sessionId === "string") {
      sessions.add(ev.sessionId);
    }
    const ms = Date.parse(ev.ts);
    if (Number.isFinite(ms)) {
      if (ms < minMs) {
        minMs = ms;
      }
      if (ms > maxMs) {
        maxMs = ms;
      }
    }
  }

  return {
    totalEvents,
    uniqueTools: tools.size,
    uniqueSessions: sessions.size,
    timeRange:
      Number.isFinite(minMs) && Number.isFinite(maxMs)
        ? { from: new Date(minMs).toISOString(), to: new Date(maxMs).toISOString() }
        : null,
  };
}

/**
 * Group events by `tool` and count each event type, sorted by `total` descending.
 *
 * @param events - Event array.
 * @returns Sorted array of {@link ToolRow}.
 */
export function groupByTool(events: CocpitEvent[]): ToolRow[] {
  const map = new Map<string, ToolRow>();

  for (const ev of events) {
    if (!isValidEventObj(ev)) {
      continue;
    }
    const tool = typeof ev.tool === "string" ? ev.tool : "unknown";
    let row = map.get(tool);
    if (!row) {
      row = {
        tool,
        total: 0,
        byType: { pageview: 0, click: 0, error: 0, custom: 0 },
      };
      map.set(tool, row);
    }
    row.total += 1;
    if (
      ev.type === "pageview" ||
      ev.type === "click" ||
      ev.type === "error" ||
      ev.type === "custom"
    ) {
      row.byType[ev.type] += 1;
    }
  }

  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

/**
 * Bucket events into `opts.hours` 1-hour intervals ending at the hour of `opts.now`.
 *
 * @param events - Event array.
 * @param opts - Reference timestamp `now` (epoch ms) and number of `hours`.
 * @returns Array of exactly `opts.hours` buckets in chronological order.
 */
export function bucketByHour(
  events: CocpitEvent[],
  opts: { now: number; hours: number },
): TimeSeriesBucket[] {
  const count = Math.max(1, Math.floor(opts.hours));
  const currentHourMs = Math.floor(opts.now / 3_600_000) * 3_600_000;
  const firstHourMs = currentHourMs - (count - 1) * 3_600_000;

  const buckets: TimeSeriesBucket[] = [];
  for (let i = 0; i < count; i += 1) {
    buckets.push({
      bucketStart: new Date(firstHourMs + i * 3_600_000).toISOString(),
      counts: { pageview: 0, click: 0, error: 0, custom: 0 },
    });
  }

  for (const ev of events) {
    if (!isValidEventObj(ev)) {
      continue;
    }
    const ms = Date.parse(ev.ts);
    if (!Number.isFinite(ms)) {
      continue;
    }
    const hourMs = Math.floor(ms / 3_600_000) * 3_600_000;
    const idx = Math.floor((hourMs - firstHourMs) / 3_600_000);
    const bucket = buckets[idx];
    if (
      bucket &&
      (ev.type === "pageview" || ev.type === "click" || ev.type === "error" || ev.type === "custom")
    ) {
      bucket.counts[ev.type] += 1;
    }
  }

  return buckets;
}

/**
 * Group error events by `message`, sorted by `count` desc then `lastSeen` desc.
 * Truncates `lastStack` to 200 characters.
 *
 * @param events - Event array.
 * @param limit - Max rows to return.
 * @returns Top errors array.
 */
export function topErrors(events: CocpitEvent[], limit: number): TopError[] {
  const map = new Map<string, TopError>();

  for (const ev of events) {
    if (!isValidEventObj(ev) || ev.type !== "error") {
      continue;
    }
    const existing = map.get(ev.message);
    if (!existing) {
      map.set(ev.message, {
        message: ev.message,
        count: 1,
        lastSeen: ev.ts,
        ...(ev.stack !== undefined ? { lastStack: ev.stack.slice(0, 200) } : {}),
      });
    } else {
      existing.count += 1;
      if (Date.parse(ev.ts) >= Date.parse(existing.lastSeen)) {
        existing.lastSeen = ev.ts;
        if (ev.stack !== undefined) {
          existing.lastStack = ev.stack.slice(0, 200);
        }
      }
    }
  }

  return Array.from(map.values())
    .sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return Date.parse(b.lastSeen) - Date.parse(a.lastSeen);
    })
    .slice(0, Math.max(0, limit));
}

/**
 * Filter events by `tool`, `type`, and case-insensitive substring `q`.
 *
 * @param events - Event array.
 * @param filter - Optional tool, type, and query string filters.
 * @returns Filtered events array.
 */
export function filterEvents(
  events: CocpitEvent[],
  filter: { tool?: string; type?: string; q?: string },
): CocpitEvent[] {
  const q = filter.q?.trim().toLowerCase() ?? "";

  return events.filter((ev) => {
    if (!isValidEventObj(ev)) {
      return false;
    }
    if (filter.tool && ev.tool !== filter.tool) {
      return false;
    }
    if (filter.type && ev.type !== filter.type) {
      return false;
    }
    if (q !== "") {
      const haystack: string[] = [ev.url ?? "", ev.tool ?? ""];
      if (ev.type === "error") {
        haystack.push(ev.message);
      } else if (ev.type === "custom") {
        haystack.push(ev.name);
      }
      if (!haystack.some((part) => part.toLowerCase().includes(q))) {
        return false;
      }
    }
    return true;
  });
}

/**
 * Return the most recent `limit` events sorted by `ts` descending.
 *
 * @param events - Event array.
 * @param limit - Max events to return.
 * @returns Sorted slice of recent events.
 */
export function recentEvents(events: CocpitEvent[], limit: number): CocpitEvent[] {
  return events
    .filter((ev) => isValidEventObj(ev))
    .slice()
    .sort((a, b) => Date.parse(b.ts) - Date.parse(a.ts))
    .slice(0, Math.max(0, limit));
}
