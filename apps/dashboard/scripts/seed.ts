import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { generateEvents } from "../src/server/seeder";
import { createEventStore } from "../src/server/store";

const HERE = dirname(fileURLToPath(import.meta.url));
const defaultFile = resolve(HERE, "../.dashboard/events.jsonl");

const parsed = parseArgs({
  options: {
    count: { type: "string", default: "100" },
    tools: { type: "string" },
  },
  allowPositionals: true,
});

const count = Math.max(1, Number(parsed.values.count ?? "100") || 100);
const tools = parsed.values.tools
  ? parsed.values.tools
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  : ["demo-tool", "fixture-tool", "grouper"];

const filePath = process.env.DASHBOARD_FILE ? resolve(process.env.DASHBOARD_FILE) : defaultFile;

const store = await createEventStore({ filePath });
const events = generateEvents({ count, tools });
await store.appendMany(events);
process.stdout.write(`Appended ${events.length} events to ${filePath}\n`);
