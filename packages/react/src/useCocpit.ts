import type { CocpitClient } from "@cocpit/sdk";
import { useCocpitContext } from "./context";

/**
 * Return the active {@link CocpitClient} instance.
 * Throws if used outside `<CocpitProvider>`.
 *
 * @returns The {@link CocpitClient} instance from context.
 */
export function useCocpit(): CocpitClient {
  return useCocpitContext().client;
}
