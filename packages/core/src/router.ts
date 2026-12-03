import type { ToolRoute } from "@cocpit/types";
import { matchesPath, stripPrefix } from "./utils/url";

/**
 * Result of matching an incoming pathname against configured tool routes.
 */
export interface ResolvedRoute {
  /** Matched route configuration. */
  route: ToolRoute;
  /** Path forwarded to the target (prefix already stripped if `route.stripPrefix !== false`). */
  forwardedPath: string;
  /** Remaining public path on the main domain (for canonical URL + rewriter). */
  publicPath: string;
}

/**
 * Resolve a public pathname against the configured routes.
 * Matches the longest path first so nested routes work correctly.
 * Returns `null` if no route matches.
 *
 * @param pathname - Public request pathname.
 * @param routes - Configured tool routes.
 * @returns Matched route details, or `null` when unmatched.
 */
export function resolveRoute(pathname: string, routes: ToolRoute[]): ResolvedRoute | null {
  const sorted = [...routes].sort((a, b) => b.path.length - a.path.length);

  for (const route of sorted) {
    if (!matchesPath(pathname, route.path)) {
      continue;
    }

    const shouldStrip = route.stripPrefix !== false;
    const forwardedPath = shouldStrip ? stripPrefix(pathname, route.path) : pathname;

    return {
      route,
      forwardedPath,
      publicPath: pathname,
    };
  }

  return null;
}
