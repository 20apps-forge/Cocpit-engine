export type CocpitEventType =
  | 'pageview'
  | 'click'
  | 'error'
  | 'custom';

export interface CocpitEvent {
  /** Unique event id (uuid v4) */
  id: string;
  /** Event type */
  type: CocpitEventType;
  /** ms since epoch */
  timestamp: number;
  /** Page URL where the event occurred */
  url: string;
  /** Referrer */
  referrer?: string;
  /** Site key the SDK was initialized with */
  siteKey?: string;
  /** Type-specific payload */
  data: PageviewData | ClickData | ErrorData | CustomData;
}

export interface PageviewData {
  title?: string;
  path?: string;
}

export interface ClickData {
  /** CSS selector path of the clicked element */
  selector: string;
  /** Visible text of the element (truncated) */
  text?: string;
  /** Tag name */
  tag?: string;
}

export interface ErrorData {
  message: string;
  source?: string;
  lineno?: number;
  colno?: number;
  stack?: string;
}

export interface CustomData {
  name: string;
  payload?: unknown;
}

export interface TrackOptions {
  /** Batch size before flushing */
  batchSize?: number;
  /** Flush interval in ms */
  flushInterval?: number;
  /** Endpoint override */
  endpoint?: string;
  /** Disable the tracker entirely */
  enabled?: boolean;
}
