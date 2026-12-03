/** Static metadata describing a single tool served by Cocpit. */
export interface ToolMeta {
  /** Unique tool id, e.g. "grouper". Derived from route path. */
  id: string;
  /** Public route prefix, e.g. "/tools/grouper". */
  path: string;
  /** Origin of the tool, e.g. "https://grouper.vib.tools". */
  target: string;
  /** Optional label. */
  label?: string;
}

/** Per-request context handed to tool-facing helpers/middleware. */
export interface ToolContext {
  /** Resolved tool metadata for the matched route. */
  meta: ToolMeta;
  /** Request headers as a plain object (already normalized). */
  headers: Record<string, string>;
  /** Query string params. */
  query: Record<string, string>;
}
