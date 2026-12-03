import type { CocpitEvent, CocpitEventType, TrackOptions } from "@cocpit/types";
import { trackClicks } from "./events/click";
import { trackErrors } from "./events/error";
import { trackPageview } from "./events/pageview";
import { EventQueue } from "./queue";
import { sendEvents } from "./transport";

export interface TrackerConfig extends TrackOptions {
  endpoint?: string;
  siteKey?: string;
  sampleRate?: number;
}

/**
 * Main tracker — wires DOM listeners and flushes events to the endpoint.
 */
export class CocpitTracker {
  private queue: EventQueue;
  private endpoint: string;
  private siteKey?: string;
  private sampleRate: number;
  private cleanups: Array<() => void> = [];
  private started = false;

  constructor(config: TrackerConfig = {}) {
    this.endpoint = config.endpoint ?? "/_cocpit/collect";
    this.siteKey = config.siteKey;
    this.sampleRate = config.sampleRate ?? 1;
    this.queue = new EventQueue({
      batchSize: config.batchSize ?? 20,
      flushInterval: config.flushInterval ?? 5000,
      onFlush: (events) => sendEvents(this.endpoint, events),
    });
  }

  start(): void {
    if (this.started || typeof window === "undefined") return;
    this.started = true;

    this.cleanups.push(trackPageview(this));
    this.cleanups.push(trackClicks(this));
    this.cleanups.push(trackErrors(this));

    // Flush on page hide so queued events aren't lost
    const onHide = () => this.queue.flush();
    window.addEventListener("pagehide", onHide);
    this.cleanups.push(() => window.removeEventListener("pagehide", onHide));
  }

  stop(): void {
    for (const cleanup of this.cleanups) cleanup();
    this.cleanups = [];
    this.started = false;
    this.queue.flush();
  }

  /** Record a custom event. */
  track(name: string, payload?: unknown): void {
    this.enqueue({
      type: "custom",
      data: { name, payload },
    });
  }

  /** Enqueue a raw event — used by the event modules. */
  enqueue(partial: { type: CocpitEventType; data: CocpitEvent["data"] }): void {
    if (Math.random() > this.sampleRate) return;

    const event: CocpitEvent = {
      id: crypto.randomUUID(),
      type: partial.type,
      timestamp: Date.now(),
      url: window.location.href,
      referrer: document.referrer || undefined,
      siteKey: this.siteKey,
      data: partial.data,
    };
    this.queue.push(event);
  }
}
