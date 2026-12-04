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

function sameOptions(a: ClientInitOptions, b: ClientInitOptions): boolean {
  return (
    a.endpoint === b.endpoint &&
    a.sampleRate === b.sampleRate &&
    a.debug === b.debug &&
    a.tool === b.tool &&
    a.autoTrack?.pageview === b.autoTrack?.pageview &&
    a.autoTrack?.click === b.autoTrack?.click &&
    a.autoTrack?.error === b.autoTrack?.error &&
    a.fetchImpl === b.fetchImpl &&
    a.sendBeaconImpl === b.sendBeaconImpl &&
    a.hmac === b.hmac
  );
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
  const active = useRef<{ options: ClientInitOptions; client: CocpitClient } | null>(null);
  const generation = useRef(0);
  const [client, setClient] = useState<CocpitClient | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const current = ++generation.current;
    const opts: ClientInitOptions = {
      ...config,
      ...(fetchImpl !== undefined ? { fetchImpl } : {}),
    };
    const previous = active.current;
    if (!previous || !sameOptions(previous.options, opts)) {
      const instance = init(opts);
      active.current = { options: opts, client: instance };
      setClient(instance);
    }

    return () => {
      // StrictMode immediately replays effects; defer teardown until the replay
      // has had a chance to invalidate this generation.
      queueMicrotask(() => {
        if (generation.current === current && active.current) {
          active.current = null;
          destroy();
        }
      });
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

  const value = useMemo(
    () => ({ client: client ?? ssrStub, ready: client !== null }),
    [client, ssrStub],
  );

  return <CocpitContext.Provider value={value}>{children}</CocpitContext.Provider>;
}
