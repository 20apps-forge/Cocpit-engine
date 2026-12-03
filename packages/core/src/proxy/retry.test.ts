import { describe, expect, it, vi } from "vitest";
import { DEFAULT_RETRY, type RetryPolicy, withRetries } from "./retry";

describe("withRetries", () => {
  it("returns immediately on first success (1 call)", async () => {
    const fn = vi.fn().mockResolvedValue(new Response("ok", { status: 200 }));
    const res = await withRetries(fn, DEFAULT_RETRY, {
      sleep: async () => {},
    });
    expect(res.status).toBe(200);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("retries network error and succeeds on second attempt (2 calls)", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("ECONNRESET"))
      .mockResolvedValueOnce(new Response("ok", { status: 200 }));
    const res = await withRetries(fn, DEFAULT_RETRY, {
      sleep: async () => {},
    });
    expect(res.status).toBe(200);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("returns last 503 response after exhausting maxRetries (3 calls)", async () => {
    const fn = vi.fn().mockImplementation(async () => new Response("down", { status: 503 }));
    const res = await withRetries(fn, DEFAULT_RETRY, {
      sleep: async () => {},
    });
    expect(res.status).toBe(503);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("does not retry status codes outside retryStatuses (e.g. 500)", async () => {
    const fn = vi.fn().mockResolvedValue(new Response("err", { status: 500 }));
    const res = await withRetries(fn, DEFAULT_RETRY, {
      sleep: async () => {},
    });
    expect(res.status).toBe(500);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("throws immediately when signal is aborted during sleep", async () => {
    const ac = new AbortController();
    const fn = vi.fn().mockResolvedValue(new Response("bad gw", { status: 502 }));
    const promise = withRetries(fn, DEFAULT_RETRY, {
      signal: ac.signal,
      sleep: async () => {
        ac.abort(new Error("aborted"));
        throw new Error("aborted");
      },
    });
    await expect(promise).rejects.toThrow("aborted");
  });

  it("stops early when totalBudgetMs would be exceeded", async () => {
    let clock = 0;
    const fn = vi.fn().mockImplementation(async () => new Response("bad gw", { status: 502 }));
    const policy: RetryPolicy = {
      maxRetries: 2,
      initialBackoffMs: 100,
      backoffFactor: 3,
      totalBudgetMs: 150,
      retryStatuses: [502],
    };

    const randSpy = vi.spyOn(Math, "random").mockReturnValue(1);
    try {
      const res = await withRetries(fn, policy, {
        now: () => clock,
        sleep: async (ms) => {
          clock += ms;
        },
      });
      expect(res.status).toBe(502);
      expect(fn).toHaveBeenCalledTimes(2);
    } finally {
      randSpy.mockRestore();
    }
  });

  it("applies jittered exponential backoff sequence", async () => {
    const sleeps: number[] = [];
    const fn = vi.fn().mockImplementation(async () => new Response("bad gw", { status: 502 }));
    const policy: RetryPolicy = {
      maxRetries: 2,
      initialBackoffMs: 100,
      backoffFactor: 3,
      totalBudgetMs: 5000,
      retryStatuses: [502],
    };

    const randSpy = vi.spyOn(Math, "random").mockReturnValue(0.5);
    try {
      await withRetries(fn, policy, {
        now: () => 0,
        sleep: async (ms) => {
          sleeps.push(ms);
        },
      });
      expect(sleeps).toEqual([75, 225]);
    } finally {
      randSpy.mockRestore();
    }
  });
});
