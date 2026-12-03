import type {
  ClickEvent,
  ErrorEvent as CocpitErrorEvent,
  CustomEvent,
  PageviewEvent,
} from "@cocpit/types";
import { type ResolvedSdkConfig, type SdkConfigInput, resolveConfig } from "./config";
import { installClickTracker } from "./events/click";
import { installErrorTracker } from "./events/error";
import { capturePageview } from "./events/pageview";
import { Queue } from "./queue";
import { getSession } from "./session";
import { sendEvents } from "./transport";
import { log } from "./utils/logger";
import { nowIso } from "./utils/now";
import { uuid } from "./utils/uuid";

/**
 * Options accepted by {@link CocpitClient} and `init()`.
 */
export interface ClientInitOptions extends SdkConfigInput {
  /** Override `fetch` for tests. */
  fetchImpl?: typeof fetch;
  /** Override `sendBeacon` for tests. */
  sendBeaconImpl?: (url: string, data: Blob | string) => boolean;
}

/**
 * Core browser SDK client managing config, sampling, event capture, and batched delivery.
 */
export class CocpitClient {
  private readonly config: ResolvedSdkConfig;
  private readonly queue: Queue;
  private readonly session: { sessionId: string; tabId: string };
  private cleanups: Array<() => void> = [];
  private initialized = false;
  private currentIdentity: { id: string; traits?: Record<string, unknown> } | null = null;

  constructor(options?: ClientInitOptions) {
    this.config = resolveConfig(options);
    log.setDebug(this.config.debug);
    this.session = getSession();

    this.queue = new Queue({
      send: (events) =>
        sendEvents(events, {
          endpoint: this.config.endpoint,
          ...(this.config.hmac !== undefined ? { hmac: this.config.hmac } : {}),
          ...(options?.fetchImpl ? { fetchImpl: options.fetchImpl } : {}),
          ...(options?.sendBeaconImpl ? { sendBeaconImpl: options.sendBeaconImpl } : {}),
        }),
      onError: (err) => log.warn("Queue send failed", err),
    });
  }

  /**
   * Read-only current session identity (in-memory only), or `null` if unset.
   */
  get identity(): { id: string; traits?: Record<string, unknown> } | null {
    return this.currentIdentity;
  }

  /**
   * Initialize auto-trackers and lifecycle flush listeners. Idempotent.
   */
  init(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    if (this.config.autoTrack.pageview) {
      capturePageview(this);
    }
    if (this.config.autoTrack.click) {
      this.cleanups.push(installClickTracker(this));
    }
    if (this.config.autoTrack.error) {
      this.cleanups.push(installErrorTracker(this));
    }

    if (typeof document !== "undefined") {
      const onVisibilityChange = () => {
        if (document.visibilityState === "hidden") {
          void this.flush();
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);
      this.cleanups.push(() => {
        document.removeEventListener("visibilitychange", onVisibilityChange);
      });
    }

    if (typeof window !== "undefined") {
      const onPageHide = () => {
        void this.flush();
      };
      window.addEventListener("pagehide", onPageHide);
      this.cleanups.push(() => window.removeEventListener("pagehide", onPageHide));
    }
  }

  /**
   * Manually track a custom event.
   *
   * @param name - Event name.
   * @param props - Optional custom event properties.
   */
  track(name: string, props?: Record<string, unknown>): void {
    if (!this.shouldSample()) {
      return;
    }
    const event: CustomEvent = {
      ...this.baseFields(),
      type: "custom",
      name,
      ...(props !== undefined ? { props } : {}),
    };
    this.queue.push(event);
  }

  /**
   * Set identity for the current session (in-memory only).
   *
   * @param id - User or entity identifier.
   * @param traits - Optional non-PII traits.
   */
  identify(id: string, traits?: Record<string, unknown>): void {
    this.currentIdentity = traits !== undefined ? { id, traits } : { id };
  }

  /**
   * Manually capture a pageview for the current URL.
   */
  pageview(): void {
    if (!this.shouldSample()) {
      return;
    }
    const title = typeof document !== "undefined" ? document.title : undefined;
    const referrer = typeof document !== "undefined" ? document.referrer : undefined;

    const event: PageviewEvent = {
      ...this.baseFields(),
      type: "pageview",
      ...(title ? { title } : {}),
      ...(referrer ? { referrer } : {}),
    };
    this.queue.push(event);
  }

  /**
   * Internal helper used by the click tracker.
   */
  captureClick(selector: string, text?: string): void {
    if (!this.shouldSample()) {
      return;
    }
    const event: ClickEvent = {
      ...this.baseFields(),
      type: "click",
      selector,
      ...(text !== undefined ? { text } : {}),
    };
    this.queue.push(event);
  }

  /**
   * Internal helper used by the error tracker.
   */
  captureError(message: string, stack?: string, source?: string): void {
    if (!this.shouldSample()) {
      return;
    }
    const event: CocpitErrorEvent = {
      ...this.baseFields(),
      type: "error",
      message,
      ...(stack !== undefined ? { stack } : {}),
      ...(source !== undefined ? { source } : {}),
    };
    this.queue.push(event);
  }

  /**
   * Force flush the event queue now.
   */
  flush(): Promise<void> {
    return this.queue.flush();
  }

  /**
   * Stop all timers and event listeners. Idempotent.
   */
  destroy(): void {
    for (const cleanup of this.cleanups) {
      cleanup();
    }
    this.cleanups = [];
    this.queue.destroy();
    this.initialized = false;
  }

  private shouldSample(): boolean {
    if (this.config.sampleRate < 1 && Math.random() > this.config.sampleRate) {
      log.info("Event dropped by sampleRate");
      return false;
    }
    return true;
  }

  private baseFields() {
    return {
      id: uuid(),
      ts: nowIso(),
      tool: this.config.tool,
      runtime: "browser" as const,
      url: typeof location !== "undefined" ? location.href : "",
      sessionId: this.session.sessionId,
    };
  }
}
