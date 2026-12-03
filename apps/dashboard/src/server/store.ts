import { createReadStream } from "node:fs";
import { appendFile, mkdir, open, stat } from "node:fs/promises";
import { dirname } from "node:path";
import { createInterface } from "node:readline";
import type { CocpitEvent } from "@cocpit/types";

const DEFAULT_MAX_BYTES = 100 * 1024 * 1024;
const TAIL_CHUNK_SIZE = 64 * 1024;

/**
 * Options for {@link createEventStore}.
 */
export interface EventStoreOptions {
  /** Path to the JSONL file. Directory is created if missing. */
  filePath: string;
  /** Max file size in bytes before refusing to append. Default: `100 MB`. */
  maxBytes?: number;
}

/**
 * Append-only JSONL event store interface.
 */
export interface EventStore {
  /** Append one event. Throws if the file would exceed `maxBytes`. */
  append(event: CocpitEvent): Promise<void>;
  /** Append many events. Order preserved. */
  appendMany(events: CocpitEvent[]): Promise<void>;
  /** Read all events. Returns `[]` if the file does not exist. Malformed lines skipped. */
  readAll(): Promise<CocpitEvent[]>;
  /** Read the last `n` events (most recent last). Efficient: reads only the tail. */
  readTail(n: number): Promise<CocpitEvent[]>;
}

function tryParseEvent(line: string): CocpitEvent | null {
  const trimmed = line.trim();
  if (trimmed === "") {
    return null;
  }
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.id !== "string" || typeof obj.type !== "string" || typeof obj.ts !== "string") {
      return null;
    }
    return parsed as CocpitEvent;
  } catch {
    return null;
  }
}

async function getCurrentSize(filePath: string): Promise<number> {
  try {
    const s = await stat(filePath);
    return s.size;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return 0;
    }
    throw err;
  }
}

/**
 * Create an append-only JSONL {@link EventStore} at `opts.filePath`.
 *
 * @param opts - Store path and optional max byte limit.
 * @returns Configured {@link EventStore}.
 */
export async function createEventStore(opts: EventStoreOptions): Promise<EventStore> {
  const maxBytes = opts.maxBytes ?? DEFAULT_MAX_BYTES;
  await mkdir(dirname(opts.filePath), { recursive: true });

  return {
    async append(event: CocpitEvent): Promise<void> {
      const line = `${JSON.stringify(event)}\n`;
      const current = await getCurrentSize(opts.filePath);
      if (current + Buffer.byteLength(line, "utf8") > maxBytes) {
        throw new Error(`Event store exceeded maxBytes (${maxBytes})`);
      }
      await appendFile(opts.filePath, line, "utf8");
    },

    async appendMany(events: CocpitEvent[]): Promise<void> {
      if (events.length === 0) {
        return;
      }
      const payload = `${events.map((e) => JSON.stringify(e)).join("\n")}\n`;
      const current = await getCurrentSize(opts.filePath);
      if (current + Buffer.byteLength(payload, "utf8") > maxBytes) {
        throw new Error(`Event store exceeded maxBytes (${maxBytes})`);
      }
      await appendFile(opts.filePath, payload, "utf8");
    },

    async readAll(): Promise<CocpitEvent[]> {
      const size = await getCurrentSize(opts.filePath);
      if (size === 0) {
        return [];
      }
      const events: CocpitEvent[] = [];
      const rl = createInterface({
        input: createReadStream(opts.filePath, { encoding: "utf8" }),
        crlfDelay: Number.POSITIVE_INFINITY,
      });
      for await (const line of rl) {
        const parsed = tryParseEvent(line);
        if (parsed !== null) {
          events.push(parsed);
        }
      }
      return events;
    },

    async readTail(n: number): Promise<CocpitEvent[]> {
      if (n <= 0) {
        return [];
      }
      const size = await getCurrentSize(opts.filePath);
      if (size === 0) {
        return [];
      }

      const handle = await open(opts.filePath, "r");
      try {
        let position = size;
        let leftover = "";
        const collected: CocpitEvent[] = [];

        while (position > 0 && collected.length < n) {
          const readLen = Math.min(TAIL_CHUNK_SIZE, position);
          position -= readLen;
          const buf = Buffer.alloc(readLen);
          await handle.read(buf, 0, readLen, position);
          const chunk = `${buf.toString("utf8")}${leftover}`;
          const lines = chunk.split("\n");
          leftover = position > 0 ? (lines.shift() ?? "") : "";

          for (let i = lines.length - 1; i >= 0 && collected.length < n; i -= 1) {
            const parsed = tryParseEvent(lines[i] ?? "");
            if (parsed !== null) {
              collected.push(parsed);
            }
          }
        }

        if (position === 0 && leftover !== "" && collected.length < n) {
          const parsed = tryParseEvent(leftover);
          if (parsed !== null) {
            collected.push(parsed);
          }
        }

        collected.reverse();
        return collected;
      } finally {
        await handle.close();
      }
    },
  };
}
