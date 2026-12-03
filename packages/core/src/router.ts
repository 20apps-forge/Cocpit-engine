import type { CocpitRoute, RouteMatch } from '@cocpit/types';

export interface Router {
  /** Match a pathname against registered routes. Returns null when no route matches. */
  match(pathname: string): RouteMatch | null;
  /** All registered routes */
  readonly routes: readonly CocpitRoute[];
}

/**
 * Sort routes by descending path length so the most specific prefix wins.
 */
function sortRoutes(routes: CocpitRoute[]): CocpitRoute[] {
  return [...routes].sort((a, b) => b.path.length - a.path.length);
}

/**
 * Create a router from a list of routes.
 */
export function createRouter(routes: CocpitRoute[]): Router {
  const sorted = sortRoutes(routes);

  return {
    routes: sorted,
    match(pathname: string): RouteMatch | null {
      for (const route of sorted) {
        const prefix = route.path.endsWith('/') ? route.path.slice(0, -1) : route.path;
        const isExact = pathname === prefix;
        const isNested = pathname.startsWith(`${prefix}/`);

        if (!isExact && !isNested) continue;

        const rest = isExact ? '/' : pathname.slice(prefix.length);
        const target = new URL(route.target);
        const targetUrl = `${target.origin}${target.pathname.replace(/\/$/, '')}${rest}${new URL(`http://x${pathname}`).search}`;

        return {
          route: { ...route, rewrite: route.rewrite },
          matchedPath: prefix,
          rest,
          targetUrl,
        };
      }
      return null;
    },
  };
}
