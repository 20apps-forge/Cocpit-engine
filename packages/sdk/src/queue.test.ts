import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Queue } from "./queue";

describe("Queue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not send when pushes are below maxBatchSize", () => {
    const send = vi.fn().mockResolvedValue(true);
    const q = new Queue({ maxBatchSize: 3, flushIntervalMs: 5000, send });
    q.push({ id: 1 });
    q.push({ id: 2 });
    expect(send).not.toHaveBeenCalled();
    q.destroy();
  });

  it("auto-flushes when push reaches maxBatchSize", async () => {
    const send = vi.fn().mockResolvedValue(true);
    const q = new Queue({ maxBatchSize: 2, flushIntervalMs: 5000, send });
    q.push({ id: 1 });
    q.push({ id: 2 });
    await vi.advanceTimersByTimeAsync(0);
    expect(send).toHaveBeenCalledWith([{ id: 1 }, { id: 2 }]);
    q.destroy();
  });

  it("forces flush when queue reaches maxQueueSize", async () => {
    const send = vi.fn().mockResolvedValue(true);
    const q = new Queue({ maxBatchSize: 10, maxQueueSize: 2, flushIntervalMs: 5000, send });
    q.push({ id: 1 });
    q.push({ id: 2 });
    await vi.advanceTimersByTimeAsync(0);
    expect(send).toHaveBeenCalledTimes(1);
    q.destroy();
  });

  it("sends all pending events in order on flush()", async () => {
    const batches: unknown[][] = [];
    const send = vi.fn(async (events: unknown[]) => {
      batches.push(events);
      return true;
    });
    const q = new Queue({ maxBatchSize: 2, flushIntervalMs: 5000, send });
    q.push({ id: 1 });
    q.push({ id: 2 });
    q.push({ id: 3 });
    await q.flush();
    expect(batches).toEqual([[{ id: 1 }, { id: 2 }], [{ id: 3 }]]);
    q.destroy();
  });

  it("re-queues events at the front when send returns false", async () => {
    const send = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const q = new Queue({ maxBatchSize: 5, flushIntervalMs: 5000, send });
    q.push({ id: 1 });
    await q.flush();
    q.push({ id: 2 });
    await q.flush();
    expect(send).toHaveBeenLastCalledWith([{ id: 1 }, { id: 2 }]);
    q.destroy();
  });

  it("drops oldest events on overflow when send fails", async () => {
    const send = vi.fn().mockResolvedValue(false);
    const q = new Queue({ maxBatchSize: 2, maxQueueSize: 2, flushIntervalMs: 5000, send });
    q.push({ id: 1 });
    q.push({ id: 2 });
    await q.flush();
    q.push({ id: 3 });
    await q.flush();
    expect(send).toHaveBeenLastCalledWith([{ id: 2 }, { id: 3 }]);
    q.destroy();
  });

  it("stops the flush interval on destroy()", () => {
    const send = vi.fn().mockResolvedValue(true);
    const q = new Queue({ maxBatchSize: 10, flushIntervalMs: 1000, send });
    q.push({ id: 1 });
    q.destroy();
    vi.advanceTimersByTime(5000);
    expect(send).not.toHaveBeenCalled();
  });

  it("ignores push() after destroy()", async () => {
    const send = vi.fn().mockResolvedValue(true);
    const q = new Queue({ maxBatchSize: 1, flushIntervalMs: 5000, send });
    q.destroy();
    q.push({ id: 1 });
    await q.flush();
    expect(send).not.toHaveBeenCalled();
  });
});
