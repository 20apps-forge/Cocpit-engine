import { mkdtempSync, rmSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CocpitEvent } from "@cocpit/types";
import { serve } from "@hono/node-server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDashboardApi } from "../src/server/api";
import { createEventStore } from "../src/server/store";

let dir: string;
let baseUrl: string;
let closeServer: (() => Promise<void>) | null = null;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "cocpit-dash-api-"));
  const store = await createEventStore({ filePath: join(dir, "events.jsonl") });
  const app = createDashboardApi(store);
  const server = serve({ fetch: app.fetch, port: 0, hostname: "127.0.0.1" });
  await new Promise<void>((resolve, reject) => {
    if (server.listening) {
      resolve();
      return;
    }
    const onError = (error: Error) => {
      server.removeListener("listening", onListening);
      reject(error);
    };
    const onListening = () => {
      server.removeListener("error", onError);
      resolve();
    };
    server.once("error", onError);
    server.once("listening", onListening);
  });
  const addr = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${addr.port}`;
  closeServer = () =>
    new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
});

afterEach(async () => {
  if (closeServer) {
    await closeServer();
    closeServer = null;
  }
  rmSync(dir, { recursive: true, force: true });
});

describe("dashboard API integration", () => {
  it("collects events via POST /api/collect and summarizes them", async () => {
    const ev: CocpitEvent = {
      id: "ev-1",
      ts: new Date().toISOString(),
      tool: "grouper",
      url: "https://vib.tools/tools/grouper",
      sessionId: "sess-1",
      type: "pageview",
      title: "Grouper",
    };

    const collectRes = await fetch(`${baseUrl}/api/collect`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ events: [ev] }),
    });
    expect(collectRes.status).toBe(204);
    expect(collectRes.headers.get("cache-control")).toBe("no-store");

    const sumRes = await fetch(`${baseUrl}/api/dashboard/summary`);
    expect(sumRes.status).toBe(200);
    expect(sumRes.headers.get("cache-control")).toBe("no-store");
    expect(await sumRes.json()).toMatchObject({ totalEvents: 1, uniqueTools: 1 });
  });

  it("seeds events and serves by-tool, top-errors, and filtered events", async () => {
    const seedRes = await fetch(`${baseUrl}/api/dashboard/seed`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ count: 100 }),
    });
    expect(seedRes.status).toBe(200);
    expect(await seedRes.json()).toEqual({ appended: 100 });

    const byToolRes = await fetch(`${baseUrl}/api/dashboard/by-tool`);
    expect(byToolRes.status).toBe(200);
    const rows = (await byToolRes.json()) as Array<{ tool: string; total: number }>;
    expect(rows.length).toBeGreaterThan(0);

    const errRes = await fetch(`${baseUrl}/api/dashboard/top-errors`);
    expect(errRes.status).toBe(200);

    const onlyErrors = await fetch(`${baseUrl}/api/dashboard/events?type=error`);
    const errList = (await onlyErrors.json()) as CocpitEvent[];
    expect(errList.every((e) => e.type === "error")).toBe(true);

    const signupRes = await fetch(`${baseUrl}/api/dashboard/events?q=signup`);
    const signupList = (await signupRes.json()) as CocpitEvent[];
    expect(signupList.every((e) => e.type === "custom" && e.name === "signup")).toBe(true);
  });
});
