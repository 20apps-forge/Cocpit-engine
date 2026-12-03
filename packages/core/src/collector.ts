import type { CocpitEvent } from "@cocpit/types";
import { type Context, Hono } from "hono";
import { type HmacConfig, verifyHmac } from "./collector/hmac";

/**
 * Options for {@link createCollector}.
 */
export interface CollectorOptions {
  /** Called for each validated event. Required. */
  onEvent: (event: CocpitEvent) => void | Promise<void>;
  /** Max events accepted per request. Default: `200`. */
  maxBatch?: number;
  /** Optional auth verifier. Returning `false` responds with `401`. */
  auth?: (c: Context) => boolean | Promise<boolean>;
  /** Require a valid HMAC signature on `POST` requests. Omit to disable. */
  hmac?: HmacConfig;
  /** Only accept `POST` requests whose `Origin` header matches one of these. Omit to disable. */
  originAllowlist?: string[];
  /** Optional logger for rejections (logs code, origin, path only — never body/headers). */
  logger?: { warn(msg: string, meta?: Record<string, unknown>): void };
}

function isValidEvent(value: unknown): value is CocpitEvent {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const e = value as Record<string, unknown>;
  return typeof e.id === "string" && typeof e.type === "string" && typeof e.ts === "string";
}

function logRejection(
  opts: CollectorOptions,
  c: Context,
  error: string,
): void {
  opts.logger?.warn("Collector rejected request", {
    error,
    origin: c.req.header("origin") ?? null,
    path: new URL(c.req.url).pathname,
  });
}

/**
 * Create a Hono sub-app that accepts POSTed SDK event batches.
 * Route: `POST "/"` -> expects `{ events: CocpitEvent[] }`.
 * Verification order: Method -> Origin allowlist -> Auth -> HMAC -> JSON body -> Events.
 *
 * @param opts - Collector configuration.
 * @returns Hono sub-app handling SDK batch ingestion.
 */
export function createCollector(opts: CollectorOptions): Hono {
  const app = new Hono();
  const maxBatch = opts.maxBatch ?? 200;

  app.post("/", async (c) => {
    if (opts.originAllowlist) {
      const origin = c.req.header("origin");
      if (!origin || !opts.originAllowlist.includes(origin)) {
        logRejection(opts, c, "ORIGIN_NOT_ALLOWED");
        return c.json({ error: "ORIGIN_NOT_ALLOWED", message: "Origin not allowed" }, 403);
      }
    }

    if (opts.auth) {
      const allowed = await opts.auth(c);
      if (!allowed) {
        logRejection(opts, c, "UNAUTHORIZED");
        return c.json({ error: "UNAUTHORIZED", message: "Unauthorized" }, 401);
      }
    }

    const rawBody = await c.req.text();

    if (opts.hmac) {
      const signature = c.req.header("x-cocpit-signature") ?? "";
      const tsHeader = c.req.header("x-cocpit-timestamp") ?? "";
      const keyId = c.req.header("x-cocpit-key-id") ?? "";
      const timestamp = Number(tsHeader);

      const valid =
        tsHeader !== "" &&
        signature !== "" &&
        keyId !== "" &&
        (await verifyHmac({
          config: opts.hmac,
          body: rawBody,
          signature,
          timestamp,
          keyId,
        }));

      if (!valid) {
        logRejection(opts, c, "INVALID_SIGNATURE");
        return c.json({ error: "INVALID_SIGNATURE", message: "Invalid signature" }, 403);
      }
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      logRejection(opts, c, "INVALID_BODY");
      return c.json({ error: "INVALID_BODY", message: "Malformed JSON body" }, 400);
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !Array.isArray((body as { events?: unknown }).events)
    ) {
      logRejection(opts, c, "INVALID_BODY");
      return c.json({ error: "INVALID_BODY", message: "Missing events array" }, 400);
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

  app.all("/", (c) => {
    logRejection(opts, c, "METHOD_NOT_ALLOWED");
    return c.json({ error: "METHOD_NOT_ALLOWED", message: "Method not allowed" }, 405);
  });

  return app;
}
