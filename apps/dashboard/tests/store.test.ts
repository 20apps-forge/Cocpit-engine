import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CocpitEvent } from "@cocpit/types";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createEventStore } from "../src/server/store";

let dir: string;
let filePath: string;

function makeEvent(id: string): CocpitEvent {
  return {
    id,
    ts: "2026-12-03T00:00:00.000Z",
    tool: "grouper",
    runtime: "browser",
    url: "https://vib.tools/tools/grouper",
    sessionId: "sess-1",
    type: "pageview",
    title: "Grouper",
  };
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "cocpit-dash-store-"));
  filePath = join(dir, "events.jsonl");
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("createEventStore", () => {
  it("appends and reads back the same event", async () => {
    const store = await createEventStore({ filePath });
    const ev = makeEvent("e1");
    await store.append(ev);
    expect(await store.readAll()).toEqual([ev]);
  });

  it("appendMany preserves order", async () => {
    const store = await createEventStore({ filePath });
    const batch = [makeEvent("e1"), makeEvent("e2"), makeEvent("e3")];
    await store.appendMany(batch);
    const read = await store.readAll();
    expect(read.map((e) => e.id)).toEqual(["e1", "e2", "e3"]);
  });

  it("readAll returns [] when file is missing", async () => {
    const store = await createEventStore({ filePath });
    expect(await store.readAll()).toEqual([]);
  });

  it("readAll skips malformed lines", async () => {
    const { writeFileSync } = await import("node:fs");
    const ev = makeEvent("e1");
    writeFileSync(filePath, `${JSON.stringify(ev)}\n{broken-json\n`, "utf8");
    const store = await createEventStore({ filePath });
    expect(await store.readAll()).toEqual([ev]);
  });

  it("readTail returns last N events when file has more", async () => {
    const store = await createEventStore({ filePath });
    const batch = Array.from({ length: 10 }, (_, i) => makeEvent(`e${i}`));
    await store.appendMany(batch);
    const tail = await store.readTail(3);
    expect(tail.map((e) => e.id)).toEqual(["e7", "e8", "e9"]);
  });

  it("readTail returns all events when file has fewer than N", async () => {
    const store = await createEventStore({ filePath });
    await store.appendMany([makeEvent("e1"), makeEvent("e2")]);
    const tail = await store.readTail(10);
    expect(tail.map((e) => e.id)).toEqual(["e1", "e2"]);
  });

  it("readTail returns [] when file is empty or missing", async () => {
    const store = await createEventStore({ filePath });
    expect(await store.readTail(5)).toEqual([]);
  });

  it("append throws when file would exceed maxBytes", async () => {
    const store = await createEventStore({ filePath, maxBytes: 50 });
    await expect(store.append(makeEvent("e1"))).rejects.toThrow("maxBytes");
  });
});
