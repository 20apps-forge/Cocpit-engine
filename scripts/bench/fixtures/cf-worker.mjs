import { createEngine } from "../../../packages/core/dist/index.worker.js";

export default {
  async fetch(request, env) {
    const engine = createEngine({
      config: {
        mainDomain: "https://vib.tools",
        routes: [{ path: "/tools/fixture", target: env.TARGET }],
      },
      runtime: "cloudflare-worker",
    });
    return engine.fetch(request);
  },
};
