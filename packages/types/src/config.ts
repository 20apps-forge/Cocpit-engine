/** Cookie domain scoping policy for a proxied tool route. */
export interface ToolCookiePolicy {
  mode?: "scoped" | "scoped-parent" | "passthrough";
  parentDomain?: string;
}

/** A single path -> target mapping in the Cocpit engine. */
export interface ToolRoute {
  /** Public path on the main domain, e.g. "/tools/grouper". Must start with "/". */
  path: string;
  /** Absolute origin URL of the tool, e.g. "https://grouper.vib.tools". */
  target: string;
  /** Strip the `path` prefix before forwarding to `target`. Default: true. */
  stripPrefix?: boolean;
  /** Rewrite HTML/CSS/JS asset paths in the response. Default: true. */
  rewriteHtml?: boolean;
  /** Rewrite Content-Security-Policy source paths for this route. Default: false. */
  rewriteCsp?: boolean;
  /** Cookie domain scoping policy for Set-Cookie headers from this route. */
  cookies?: ToolCookiePolicy;
  /** Human-readable label shown in the docs / CLI. Optional. */
  label?: string;
}

/** SDK options stored inside CocpitConfig. */
export interface SdkOptions {
  /** Where the SDK sends events. Must be same-origin path for CORS safety. */
  endpoint: string;
  /** 0.0-1.0 sampling rate. Default: 1. */
  sampleRate?: number;
  /** Auto-track flags. */
  autoTrack?: {
    pageview?: boolean;
    click?: boolean;
    error?: boolean;
  };
}

/** Full runtime configuration loaded from cocpit.config.ts. */
export interface CocpitConfig {
  /** Absolute URL of the main domain, e.g. "https://vib.tools". */
  mainDomain: string;
  /** All tool routes served by the engine. */
  routes: ToolRoute[];
  /** Optional SDK defaults shared by all tools. */
  sdk?: SdkOptions;
  /** Optional map of custom metadata passed through to tools. */
  meta?: Record<string, string>;
}
