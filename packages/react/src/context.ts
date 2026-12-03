import type { CocpitClient } from "@cocpit/sdk";
import { createContext, useContext } from "react";

/**
 * Internal React context value holding the active {@link CocpitClient}.
 */
export interface CocpitContextValue {
  client: CocpitClient;
  ready: boolean;
}

/**
 * React context storing the {@link CocpitClient} provided by `<CocpitProvider>`.
 */
export const CocpitContext = createContext<CocpitContextValue | null>(null);

/**
 * Internal helper that reads {@link CocpitContext} and throws if used outside `<CocpitProvider>`.
 *
 * @returns The active {@link CocpitContextValue}.
 */
export function useCocpitContext(): CocpitContextValue {
  const ctx = useContext(CocpitContext);
  if (!ctx) {
    throw new Error("Cocpit React hooks must be used inside <CocpitProvider>");
  }
  return ctx;
}
