import { serveNode } from "@cocpit/core/node";
import config from "../cocpit.config.js";

const handle = await serveNode({
  config,
  port: Number(process.env.PORT ?? 3000),
});

console.log(`Listening: http://localhost:${handle.port}`);
