import type { TrackOptions } from '@cocpit/types';

export interface CocpitWindowConfig {
  enabled?: boolean;
  endpoint?: string;
  siteKey?: string;
  sampleRate?: number;
  trackOptions?: TrackOptions;
}

declare global {
  interface Window {
    __COCPIT__?: CocpitWindowConfig;
  }
}

/**
 * Read SDK configuration injected via window.__COCPIT__.
 */
export function readConfig(): Required<Pick<CocpitWindowConfig, 'enabled'>> & CocpitWindowConfig {
  const cfg = (typeof window !== 'undefined' ? window.__COCPIT__ : undefined) ?? {};
  return { enabled: true, ...cfg };
}
