import { createCloudflareWorker } from "@cocpit/core";
import type { CocpitConfig } from "@cocpit/types";

const config: CocpitConfig = {
  adapter: "cloudflare",
  routes: [
    {
      path: "/tools/example",
      target: "https://example.com",
      rewrite: { assetBase: "/tools/example" },
    },
  ],
  middleware: { cors: true, logger: true },
};

export default createCloudflareWorker(config);
