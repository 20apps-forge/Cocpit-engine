import { serveNode } from "../../../packages/core/dist/adapters/node.js";

const start = performance.now();
const handle = await serveNode({
  config: {
    mainDomain: "https://vib.tools",
    routes: [],
  },
  logger: { info() {}, warn() {}, error() {}, debug() {} },
  port: 0,
  hostname: "127.0.0.1",
});

try {
  await fetch(`http://127.0.0.1:${handle.port}/tools/fixture`);
  const readyMs = Number((performance.now() - start).toFixed(3));
  process.stdout.write(`${JSON.stringify({ readyMs })}\n`);
} finally {
  await handle.close();
}
