import { useCallback, useEffect, useRef } from "react";
import { useCocpitContext } from "./context";

/**
 * Fire a pageview once on mount (StrictMode-safe) and return a stable manual trigger
 * for router navigation callbacks.
 *
 * @returns `() => void` manual pageview trigger.
 */
export function usePageview(): () => void {
  const { client } = useCocpitContext();
  const firedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    if (!firedRef.current) {
      firedRef.current = true;
      client.pageview();
    }
  }, [client]);

  return useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    client.pageview();
  }, [client]);
}
