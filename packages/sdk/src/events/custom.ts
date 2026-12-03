import type { CocpitTracker } from '../tracker';

/**
 * Factory for custom event tracking.
 * Returns a function bound to the tracker.
 */
export function createCustomTracker(tracker: CocpitTracker) {
  return function custom(name: string, payload?: unknown) {
    tracker.track(name, payload);
  };
}
