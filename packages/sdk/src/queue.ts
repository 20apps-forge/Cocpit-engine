import { log } from "./utils/logger";

/**
 * Configuration options for {@link Queue}.
 */
export interface QueueOptions {
  /** Max events per batch. Default: `20`. */
  maxBatchSize?: number;
  /** Max events held before forced flush. Default: `100`. */
  maxQueueSize?: number;
  /** Flush interval in ms. Default: `5000`. */
  flushIntervalMs?: number;
  /** Called when the queue flushes. Must return `true` on success. */
  send: (events: unknown[]) => Promise<boolean>;
  /** Optional error callback. */
  onError?: (err: unknown) => void;
}

/**
 * In-memory batching event queue with periodic flushing and overflow protection.
 */
export class Queue {
  private items: unknown[] = [];
  private readonly maxBatchSize: number;
  private readonly maxQueueSize: number;
  private readonly send: (events: unknown[]) => Promise<boolean>;
  private readonly onError: ((err: unknown) => void) | undefined;
  private timer: ReturnType<typeof setInterval> | null = null;
  private flushing: Promise<void> | null = null;
  private destroyed = false;

  constructor(opts: QueueOptions) {
    this.maxBatchSize = opts.maxBatchSize ?? 20;
    this.maxQueueSize = opts.maxQueueSize ?? 100;
    this.send = opts.send;
    this.onError = opts.onError;

    const intervalMs = opts.flushIntervalMs ?? 5000;
    if (intervalMs > 0) {
      this.timer = setInterval(() => {
        void this.flush();
      }, intervalMs);
      if (
        typeof this.timer === "object" &&
        this.timer !== null &&
        "unref" in this.timer &&
        typeof (this.timer as { unref?: () => void }).unref === "function"
      ) {
        (this.timer as { unref: () => void }).unref();
      }
    }
  }

  /**
   * Enqueue an event. Auto-flushes if batch size or max queue size is reached.
   * No-op after {@link destroy}.
   *
   * @param event - Event payload to enqueue.
   */
  push(event: unknown): void {
    if (this.destroyed) {
      log.warn("Ignored push after Queue.destroy()");
      return;
    }

    this.items.push(event);
    if (this.items.length >= this.maxBatchSize || this.items.length >= this.maxQueueSize) {
      void this.flush();
    }
  }

  /**
   * Force a flush now. Awaits any in-flight flush, then sends remaining events.
   */
  async flush(): Promise<void> {
    if (this.flushing) {
      await this.flushing;
      if (this.items.length > 0 && !this.destroyed) {
        return this.flush();
      }
      return;
    }

    if (this.items.length === 0) {
      return;
    }

    const run = async (): Promise<void> => {
      while (this.items.length > 0) {
        const batch = this.items.splice(0, this.maxBatchSize);
        let ok = false;
        try {
          ok = await this.send(batch);
        } catch (err) {
          this.onError?.(err);
          ok = false;
        }

        if (!ok) {
          this.items = [...batch, ...this.items];
          if (this.items.length > this.maxQueueSize) {
            this.items.splice(0, this.items.length - this.maxQueueSize);
          }
          break;
        }
      }
    };

    this.flushing = run().finally(() => {
      this.flushing = null;
    });

    await this.flushing;
  }

  /**
   * Stop the periodic flush interval and mark the queue as destroyed.
   */
  destroy(): void {
    this.destroyed = true;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
