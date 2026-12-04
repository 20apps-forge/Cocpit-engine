import { useCallback, useEffect, useRef } from "react";
import { useCocpitContext } from "./context";

/**
 * Fire a pageview once on mount (StrictMode-safe) and return a stable manual trigger
 * for router navigation callbacks.
 *
 * @returns `() => void` manual pageview trigger.
 */
export function usePageview(): () => void {
  const { client, ready } = useCocpitContext();
  const currentClient = useRef(client);
  useEffect(() => {
    currentClient.current = client;
  }, [client]);
  const firedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    if (ready && !firedRef.current) {
      firedRef.current = true;
      client.pageview();
    }
  }, [client, ready]);

  return useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    currentClient.current.pageview();
  }, []);
}
