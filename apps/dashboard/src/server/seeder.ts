import type { CocpitEvent } from "@cocpit/types";

/**
 * Options for {@link generateEvents}.
 */
export interface SeedOptions {
  /** Number of synthetic events to generate. */
  count: number;
  /** Tool names to sample from. */
  tools: string[];
  /** Optional PRNG seed for deterministic output. */
  seed?: number;
  /** Optional fixed reference timestamp (epoch ms). */
  now?: number;
}

const CUSTOM_NAMES = ["signup", "convert", "share", "download", "copy"] as const;
const ERROR_MESSAGES = [
  "TypeError: null is not an object",
  "ReferenceError: foo is not defined",
  "NetworkError: fetch failed",
  "RangeError: invalid array length",
  "SyntaxError: unexpected token",
] as const;

function createRng(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function deterministicUuid(nextRand: () => number): string {
  const hex = "0123456789abcdef";
  const parts: string[] = [];
  for (let i = 0; i < 32; i += 1) {
    const idx = Math.floor(nextRand() * 16) % 16;
    parts.push(hex[idx] ?? "0");
  }
  return `${parts.slice(0, 8).join("")}-${parts.slice(8, 12).join("")}-4${parts.slice(13, 16).join("")}-8${parts.slice(17, 20).join("")}-${parts.slice(20, 32).join("")}`;
}

/**
 * Generate `count` synthetic {@link CocpitEvent} items across the last 24 hours.
 * Deterministic when `seed` and `now` are provided.
 * Distribution: 60% pageview, 20% custom, 15% click, 5% error.
 *
 * @param opts - Seeder options.
 * @returns Array of synthetic events matching `@cocpit/types`.
 */
export function generateEvents(opts: SeedOptions): CocpitEvent[] {
  const tools = opts.tools.length > 0 ? opts.tools : ["demo-tool", "fixture-tool", "grouper"];
  const nowMs = opts.now ?? Date.now();
  const nextRand = opts.seed !== undefined ? createRng(opts.seed) : () => Math.random();
  const sessionPool = Array.from(
    { length: Math.max(3, Math.min(20, Math.ceil(opts.count / 5))) },
    () => deterministicUuid(nextRand),
  );

  const out: CocpitEvent[] = [];

  for (let i = 0; i < opts.count; i += 1) {
    const tool = tools[Math.floor(nextRand() * tools.length)] ?? "demo-tool";
    const sessionId =
      sessionPool[Math.floor(nextRand() * sessionPool.length)] ?? deterministicUuid(nextRand);
    const offsetMs = Math.floor(nextRand() * 24 * 3_600_000);
    const ts = new Date(nowMs - offsetMs).toISOString();
    const id = deterministicUuid(nextRand);
    const url = `https://vib.tools/tools/${tool}`;

    const roll = nextRand();
    if (roll < 0.6) {
      out.push({
        id,
        ts,
        tool,
        runtime: "browser",
        url,
        sessionId,
        type: "pageview",
        title: `${tool} home`,
      });
    } else if (roll < 0.8) {
      const name = CUSTOM_NAMES[Math.floor(nextRand() * CUSTOM_NAMES.length)] ?? "signup";
      out.push({
        id,
        ts,
        tool,
        runtime: "browser",
        url,
        sessionId,
        type: "custom",
        name,
        props: { source: "seed" },
      });
    } else if (roll < 0.95) {
      out.push({
        id,
        ts,
        tool,
        runtime: "browser",
        url,
        sessionId,
        type: "click",
        selector: "button.primary",
        text: "Run tool",
      });
    } else {
      const message =
        ERROR_MESSAGES[Math.floor(nextRand() * ERROR_MESSAGES.length)] ??
        "NetworkError: fetch failed";
      out.push({
        id,
        ts,
        tool,
        runtime: "browser",
        url,
        sessionId,
        type: "error",
        message,
        stack: `${message}\n    at run (${url}/app.js:12:4)`,
      });
    }
  }

  return out;
}
