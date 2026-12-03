import { createContext, useEffect, useRef, type ReactNode } from 'react';
import { CocpitTracker, type TrackerConfig } from '@cocpit/sdk';

export interface CocpitProviderProps {
  config?: TrackerConfig;
  /** Start tracking automatically. Default true. */
  autoStart?: boolean;
  children: ReactNode;
}

export const CocpitContext = createContext<CocpitTracker | null>(null);

/**
 * Provides a CocpitTracker instance to the React tree.
 * The tracker starts on mount and flushes on unmount.
 */
export function CocpitProvider({
  config = {},
  autoStart = true,
  children,
}: CocpitProviderProps) {
  const trackerRef = useRef<CocpitTracker | null>(null);

  if (!trackerRef.current) {
    trackerRef.current = new CocpitTracker(config);
  }

  useEffect(() => {
    const tracker = trackerRef.current;
    if (!tracker) return;
    if (autoStart) tracker.start();
    return () => tracker.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <CocpitContext.Provider value={trackerRef.current}>{children}</CocpitContext.Provider>
  );
}
