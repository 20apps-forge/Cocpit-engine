import { loadConfig } from "@cocpit/config";
import { createCloudflareWorker } from "@cocpit/core";

export default {
  async fetch(request: Request, env: unknown, ctx: ExecutionContext) {
    const config = await loadConfig();
    if (!config) {
      return new Response("No cocpit.config found", { status: 500 });
    }
    const worker = createCloudflareWorker(config);
    return worker.fetch(request);
  },
};
