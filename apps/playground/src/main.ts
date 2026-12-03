import { CocpitTracker } from '@cocpit/sdk';

// Local playground: fire test events to a mock collector.
const tracker = new CocpitTracker({
  endpoint: '/_cocpit/collect',
  siteKey: 'playground',
});
tracker.start();

(window as unknown as Record<string, unknown>).__COCPIT_TRACKER__ = tracker;

console.log('[playground] Cocpit tracker started');
