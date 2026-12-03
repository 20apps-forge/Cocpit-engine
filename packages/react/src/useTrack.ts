import { useCallback, useContext } from 'react';
import { CocpitContext } from './CocpitProvider';

/**
 * Access the CocpitTracker from context and track custom events.
 *
 * @example
 * const track = useTrack();
 * track('signup', { plan: 'pro' });
 */
export function useTrack() {
  const tracker = useContext(CocpitContext);

  return useCallback(
    (name: string, payload?: unknown) => {
      tracker?.track(name, payload);
    },
    [tracker],
  );
}
