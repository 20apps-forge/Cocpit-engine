/**
 * Tool route information derived from the current URL pathname.
 */
export interface ToolRouteInfo {
  /** Full pathname from `window.location` (or `"/"` on server). */
  pathname: string;
  /** Derived tool id if pathname matches `/tools/<id>[/...]`, else `null`. */
  tool: string | null;
}

const TOOL_PATH_REGEX = /^\/tools\/([^/]+)/;

/**
 * Read-only hook that derives the current tool from `window.location.pathname`.
 * Pure, no network, no config needed. SSR-safe (returns `"/"` and `null` on server).
 *
 * @returns {@link ToolRouteInfo} for the current route.
 */
export function useToolRoute(): ToolRouteInfo {
  if (typeof window === "undefined") {
    return { pathname: "/", tool: null };
  }

  const pathname = window.location.pathname || "/";
  const match = TOOL_PATH_REGEX.exec(pathname);
  const tool = match?.[1] ?? null;

  return { pathname, tool };
}
