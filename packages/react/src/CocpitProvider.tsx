import { type ClientInitOptions, type CocpitClient, destroy, init } from "@cocpit/sdk";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CocpitContext } from "./context";

/**
 * Props accepted by {@link CocpitProvider}.
 */
export interface CocpitProviderProps {
  /** Options passed to `init()` from `@cocpit/sdk`. Required. */
  config: ClientInitOptions;
  /** Optional `fetch` override forwarded to the SDK (tests, custom transports). */
  fetchImpl?: typeof fetch;
  /** Children rendered inside the provider. */
  children: ReactNode;
}

/**
 * Configure the Cocpit SDK once at the app root.
 * Idempotent under React StrictMode double-render and SSR-safe.
 * Tears down the SDK on unmount when initialized on the client.
 *
 * @param props - Provider configuration and children.
 * @returns Context provider wrapping `children`.
 */
export function CocpitProvider({ config, fetchImpl, children }: CocpitProviderProps): JSX.Element {
  const initializedRef = useRef(false);
  const [client, setClient] = useState<CocpitClient | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (!initializedRef.current) {
      initializedRef.current = true;
      const opts: ClientInitOptions = {
        ...config,
        ...(fetchImpl !== undefined ? { fetchImpl } : {}),
      };
      const instance = init(opts);
      setClient(instance);
    }

    return () => {
      if (initializedRef.current) {
        initializedRef.current = false;
        destroy();
        setClient(null);
      }
    };
  }, [config, fetchImpl]);

  const ssrStub = useMemo(
    () =>
      ({
        init() {},
        track() {},
        identify() {},
        pageview() {},
        captureClick() {},
        captureError() {},
        flush: async () => {},
        destroy() {},
        get identity() {
          return null;
        },
      }) as unknown as CocpitClient,
    [],
  );

  const value = useMemo(() => ({ client: client ?? ssrStub }), [client, ssrStub]);

  return <CocpitContext.Provider value={value}>{children}</CocpitContext.Provider>;
}
