export type CocpitAdapter = 'cloudflare' | 'node' | 'bun' | 'deno';

export interface CocpitRoute {
  /** Path prefix this route handles, e.g. "/tools/seo" */
  path: string;
  /** Upstream URL the request is proxied to */
  target: string;
  /** Optional rewrite rules */
  rewrite?: RewriteOptions;
}

export interface RewriteOptions {
  /** Base URL used when rewriting asset paths in HTML/CSS/JS */
  assetBase?: string;
  /** Additional <script>/<link> tags injected into <head> */
  injectHead?: string[];
  /** Additional tags injected before </body> */
  injectBody?: string[];
  /** Strip elements matching these CSS selectors from the response */
  stripSelectors?: string[];
}

export interface CocpitMiddlewareConfig {
  cors?: CorsOptions | boolean;
  auth?: AuthOptions;
  logger?: boolean | LoggerOptions;
}

export interface CorsOptions {
  origin?: string | string[];
  methods?: string[];
  headers?: string[];
  credentials?: boolean;
  maxAge?: number;
}

export interface AuthOptions {
  /** Header name carrying the token, defaults to "authorization" */
  header?: string;
  /** Static bearer token or async verifier */
  token?: string | ((token: string) => boolean | Promise<boolean>);
}

export interface LoggerOptions {
  /** Log format: "json" for structured logs, "pretty" for human readable */
  format?: 'json' | 'pretty';
}

export interface CocpitConfig {
  /** Runtime adapter. Auto-detected when omitted. */
  adapter?: CocpitAdapter;
  /** Upstream routes */
  routes: CocpitRoute[];
  /** Middleware configuration */
  middleware?: CocpitMiddlewareConfig;
  /** SDK injection settings */
  sdk?: SdkConfig;
  /** Project metadata */
  name?: string;
}

export interface SdkConfig {
  /** Enable automatic SDK injection into proxied HTML pages */
  enabled?: boolean;
  /** Endpoint the SDK reports events to */
  endpoint?: string;
  /** Public project/site key */
  siteKey?: string;
  /** Sampling rate 0..1 for event collection */
  sampleRate?: number;
  /** Additional config exposed on window.__COCPIT__ */
  config?: Record<string, unknown>;
}
