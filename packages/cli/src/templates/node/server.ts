import { createNodeHandler } from "@cocpit/core";
import type { CocpitConfig } from "@cocpit/types";

const config: CocpitConfig = {
  adapter: "node",
  routes: [
    {
      path: "/tools/example",
      target: "https://example.com",
      rewrite: { assetBase: "/tools/example" },
    },
  ],
  middleware: { cors: true, logger: true },
};

export const engine = createNodeHandler(config);
