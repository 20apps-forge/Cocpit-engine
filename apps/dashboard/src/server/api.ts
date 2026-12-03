import { createCollector } from "@cocpit/core";
import { Hono } from "hono";
import {
  bucketByHour,
  filterEvents,
  groupByTool,
  recentEvents,
  summarize,
  topErrors,
} from "./aggregator";
import { generateEvents } from "./seeder";
import type { EventStore } from "./store";

/**
 * Create the Hono app serving `/api/collect` and `/api/dashboard/*`.
 *
 * @param store - Singleton {@link EventStore} instance.
 * @returns Configured Hono app.
 */
export function createDashboardApi(store: EventStore): Hono {
  const app = new Hono();

  app.use("*", async (c, next) => {
    await next();
    c.header("cache-control", "no-store");
  });

  const collector = createCollector({
    onEvent: async (event) => {
      await store.append(event);
    },
  });

  app.all("/api/collect", async (c) => {
    const req = new Request(new URL("/", c.req.url), c.req.raw);
    const res = await collector.fetch(req);
    return res;
  });

  app.get("/api/dashboard/summary", async (c) => {
    const events = await store.readAll();
    return c.json(summarize(events));
  });

  app.get("/api/dashboard/by-tool", async (c) => {
    const events = await store.readAll();
    return c.json(groupByTool(events));
  });

  app.get("/api/dashboard/timeseries", async (c) => {
    const hoursParam = Number(c.req.query("hours") ?? "24");
    const hours = Number.isFinite(hoursParam) && hoursParam > 0 ? Math.min(168, hoursParam) : 24;
    const events = await store.readAll();
    return c.json(bucketByHour(events, { now: Date.now(), hours }));
  });

  app.get("/api/dashboard/top-errors", async (c) => {
    const limitParam = Number(c.req.query("limit") ?? "10");
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(100, limitParam) : 10;
    const events = await store.readAll();
    return c.json(topErrors(events, limit));
  });

  app.get("/api/dashboard/events", async (c) => {
    const limitParam = Number(c.req.query("limit") ?? "100");
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(500, limitParam) : 100;
    const tool = c.req.query("tool") || undefined;
    const type = c.req.query("type") || undefined;
    const q = c.req.query("q") || undefined;

    const events = await store.readAll();
    const filtered = filterEvents(events, {
      ...(tool !== undefined ? { tool } : {}),
      ...(type !== undefined ? { type } : {}),
      ...(q !== undefined ? { q } : {}),
    });
    return c.json(recentEvents(filtered, limit));
  });

  app.post("/api/dashboard/seed", async (c) => {
    if (process.env.NODE_ENV === "production") {
      return c.json({ error: "FORBIDDEN", message: "Seeding is disabled in production" }, 403);
    }
    const body = (await c.req.json().catch(() => null)) as {
      count?: number;
      tools?: string[];
    } | null;
    const count =
      typeof body?.count === "number" && body.count > 0
        ? Math.min(5000, Math.floor(body.count))
        : 100;
    const tools =
      Array.isArray(body?.tools) && body.tools.length > 0
        ? body.tools.filter((t): t is string => typeof t === "string")
        : ["demo-tool", "fixture-tool", "grouper"];

    const events = generateEvents({ count, tools });
    await store.appendMany(events);
    return c.json({ appended: events.length });
  });

  return app;
}
