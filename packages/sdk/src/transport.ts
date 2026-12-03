import type { CocpitEvent } from '@cocpit/types';

/**
 * Send a batch of events to the collection endpoint.
 * Uses sendBeacon when available (survives page unload), fetch otherwise.
 */
export function sendEvents(endpoint: string, events: CocpitEvent[]): void {
  if (events.length === 0) return;

  const body = JSON.stringify({ events });

  if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const blob = new Blob([body], { type: 'application/json' });
    const ok = navigator.sendBeacon(endpoint, blob);
    if (ok) return;
  }

  fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {
    // Swallow network errors — analytics must never break the host page.
  });
}
