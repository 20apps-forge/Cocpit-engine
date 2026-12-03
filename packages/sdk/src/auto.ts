import {
  type ClientInitOptions,
  CocpitClient,
  destroy,
  flush,
  identify,
  init,
  pageview,
  track,
  version,
} from "./index";

function detectToolFromScript(): string | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }
  const s = document.currentScript as HTMLScriptElement | null;
  return s?.dataset.cocpitTool || undefined;
}

if (typeof window !== "undefined") {
  const win = window as unknown as {
    __COCPIT__?: ClientInitOptions & { autoInit?: boolean };
    Cocpit?: unknown;
  };

  win.Cocpit = {
    CocpitClient,
    init,
    track,
    identify,
    pageview,
    flush,
    destroy,
    version,
  };

  const cfg = win.__COCPIT__ ?? {};
  if (cfg.endpoint && cfg.autoInit !== false) {
    const tool = cfg.tool ?? detectToolFromScript();
    try {
      init({ ...cfg, ...(tool ? { tool } : {}) });
    } catch {
      // Never throw into the host page
    }
  }
}

export { CocpitClient, destroy, flush, identify, init, pageview, track, version };
