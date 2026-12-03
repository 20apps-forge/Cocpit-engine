import { useContext } from "react";
import { CocpitContext } from "./CocpitProvider";

export interface ToolRouteInfo {
  /** Whether the current page is running inside a Cocpit-managed route */
  isEmbedded: boolean;
  /** The Cocpit route prefix for this page, if any */
  routePrefix: string | null;
  /** Build an absolute URL for an asset that stays on the Cocpit origin */
  assetUrl: (path: string) => string;
}

/**
 * Detect whether the app is embedded under a Cocpit route and provide
 * helpers for asset URLs that must resolve through the Cocpit proxy.
 */
export function useToolRoute(): ToolRouteInfo {
  const tracker = useContext(CocpitContext);
  void tracker;

  const isEmbedded = typeof window !== "undefined" && window.parent !== window;
  const routePrefix = isEmbedded
    ? window.location.pathname.split("/").slice(0, 3).join("/") || null
    : null;

  return {
    isEmbedded,
    routePrefix,
    assetUrl: (path: string) => {
      const base = routePrefix ?? "";
      return `${base}${path.startsWith("/") ? path : `/${path}`}`;
    },
  };
}
