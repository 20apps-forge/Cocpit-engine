import { serveNode } from "@cocpit/core/node";
import config from "../cocpit.config.js";

const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? "0.0.0.0";

/**
 * Start the Cocpit Node server for the Docker/VPS deployment example.
 */
export async function startServer() {
  const handle = await serveNode({ config, port, hostname });
  console.log(`[cocpit-docker] listening on http://${hostname}:${handle.port}`);

  const shutdown = async () => {
    console.log("[cocpit-docker] shutting down");
    await handle.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  return handle;
}

void startServer();
