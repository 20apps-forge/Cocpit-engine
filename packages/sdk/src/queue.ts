import type { CocpitEvent } from "@cocpit/types";

export interface QueueOptions {
  batchSize: number;
  flushInterval: number;
  onFlush: (events: CocpitEvent[]) => void;
}

/**
 * Batches events and flushes them on size threshold or interval.
 */
export class EventQueue {
  private buffer: CocpitEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private opts: QueueOptions;

  constructor(opts: QueueOptions) {
    this.opts = opts;
    this.timer = setInterval(() => this.flush(), opts.flushInterval);
  }

  push(event: CocpitEvent): void {
    this.buffer.push(event);
    if (this.buffer.length >= this.opts.batchSize) {
      this.flush();
    }
  }

  flush(): void {
    if (this.buffer.length === 0) return;
    const batch = this.buffer;
    this.buffer = [];
    this.opts.onFlush(batch);
  }

  destroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.flush();
  }

  get size(): number {
    return this.buffer.length;
  }
}
