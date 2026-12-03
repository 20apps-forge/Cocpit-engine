import { useCallback } from "react";
import { useCocpitContext } from "./context";

/**
 * Return a stable callback to identify the current session (in-memory only).
 * Safe in SSR.
 *
 * @returns `(id, traits?) => void` identify function.
 */
export function useIdentify(): (id: string, traits?: Record<string, unknown>) => void {
  const { client } = useCocpitContext();

  return useCallback(
    (id: string, traits?: Record<string, unknown>) => {
      if (typeof window === "undefined") {
        return;
      }
      client.identify(id, traits);
    },
    [client],
  );
}
