import { readConfig } from "./config";
import { CocpitTracker } from "./tracker";

/**
 * Auto-init entry — reads window.__COCPIT__ and starts tracking.
 * Bundled as IIFE for <script> tag usage.
 */
(function autoInit() {
  const config = readConfig();
  if (!config.enabled) return;

  const tracker = new CocpitTracker({
    endpoint: config.endpoint,
    siteKey: config.siteKey,
    sampleRate: config.sampleRate,
    ...config.trackOptions,
  });

  tracker.start();

  // Expose for manual control
  (window as unknown as Record<string, unknown>).__COCPIT_TRACKER__ = tracker;
})();
