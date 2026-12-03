import type { CocpitEvent } from "@cocpit/types";
import { type Context, Hono } from "hono";

/**
 * Options for {@link createCollector}.
 */
export interface CollectorOptions {
  /** Max events accepted per request. Default: `200`. */
  maxBatch?: number;
  /** Called for each validated event. Required. */
  onEvent: (event: CocpitEvent) => void | Promise<void>;
  /** Optional auth verifier. Returning `false` responds with `401`. */
  auth?: (c: Context) => boolean | Promise<boolean>;
}

function isValidEvent(value: unknown): value is CocpitEvent {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const e = value as Record<string, unknown>;
  return typeof e.id === "string" && typeof e.type === "string" && typeof e.ts === "string";
}

/**
 * Create a Hono sub-app that accepts POSTed SDK event batches.
 * Route: `POST "/"` -> expects `{ events: CocpitEvent[] }`.
 * Returns `204` on success, `400` on malformed body, `401` if auth fails, `405` on non-POST.
 *
 * @param opts - Collector configuration.
 * @returns Hono sub-app handling SDK batch ingestion.
 */
export function createCollector(opts: CollectorOptions): Hono {
  const app = new Hono();
  const maxBatch = opts.maxBatch ?? 200;

  app.post("/", async (c) => {
    if (opts.auth) {
      const allowed = await opts.auth(c);
      if (!allowed) {
        return c.text("Unauthorized", 401);
      }
    }

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ error: "INVALID_JSON" }, 400);
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !Array.isArray((body as { events?: unknown }).events)
    ) {
      return c.json({ error: "INVALID_PAYLOAD" }, 400);
    }

    const rawEvents = (body as { events: unknown[] }).events.slice(0, maxBatch);

    try {
      for (const item of rawEvents) {
        if (isValidEvent(item)) {
          await opts.onEvent(item);
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Collector callback failed";
      return c.json({ error: "INTERNAL", message }, 500);
    }

    return c.body(null, 204);
  });

  app.all("/", (c) => c.text("Method Not Allowed", 405));

  return app;
}
