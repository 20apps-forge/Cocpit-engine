import { type EngineOptions, createEngine } from "../engine";

/**
 * Serve the Cocpit engine on Node.js (`>=20`).
 * Uses `@hono/node-server` dynamically so this subpath is not imported by Cloudflare builds.
 *
 * @param opts - Engine options plus optional `port` (default `3000`) and `hostname` (default `"0.0.0.0"`).
 * @returns Handle containing the listening `port` and a `close()` function.
 */
export async function serveNode(
  opts: EngineOptions & { port?: number; hostname?: string },
): Promise<{ port: number; close(): Promise<void> }> {
  const { serve } = await import("@hono/node-server");
  const port = opts.port ?? 3000;
  const hostname = opts.hostname ?? "0.0.0.0";
  const app = createEngine(opts);

  const server = serve({
    fetch: app.fetch,
    port,
    hostname,
  });
  const boundPort = await new Promise<number>((resolve, reject) => {
    const onError = (error: Error) => {
      server.removeListener("listening", onListening);
      reject(error);
    };
    const onListening = () => {
      server.removeListener("error", onError);
      const address = server.address();
      if (address === null || typeof address === "string") {
        reject(new Error("Cocpit server did not bind a TCP port"));
      } else {
        resolve(address.port);
      }
    };
    server.once("error", onError);
    if (server.listening) onListening();
    else server.once("listening", onListening);
  });

  const message = `Cocpit listening on http://${hostname}:${boundPort}`;
  if (opts.logger) {
    opts.logger.info(message);
  } else {
    console.log(message);
  }

  return {
    port: boundPort,
    close() {
      return new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) {
            reject(err);
          } else {
            resolve();
          }
        });
      });
    },
  };
}
