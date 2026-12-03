import { useCallback, useEffect, useRef } from "react";
import { useCocpitContext } from "./context";

/**
 * Return a stable callback to track a custom event.
 * Memoized with `useCallback` and safe in SSR.
 *
 * @returns `(name, props?) => void` event tracking function.
 */
export function useTrack(): (name: string, props?: Record<string, unknown>) => void {
  const { client } = useCocpitContext();
  const currentClient = useRef(client);
  useEffect(() => { currentClient.current = client; }, [client]);

  return useCallback(
    (name: string, props?: Record<string, unknown>) => {
      if (typeof window === "undefined") {
        return;
      }
      currentClient.current.track(name, props);
    },
    [],
  );
}
