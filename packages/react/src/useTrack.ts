import { useCallback } from "react";
import { useCocpitContext } from "./context";

/**
 * Return a stable callback to track a custom event.
 * Memoized with `useCallback` and safe in SSR.
 *
 * @returns `(name, props?) => void` event tracking function.
 */
export function useTrack(): (name: string, props?: Record<string, unknown>) => void {
  const { client } = useCocpitContext();

  return useCallback(
    (name: string, props?: Record<string, unknown>) => {
      if (typeof window === "undefined") {
        return;
      }
      client.track(name, props);
    },
    [client],
  );
}
