import { loadConfig } from "@cocpit/config";
import { serveNode } from "@cocpit/core/node";
import { CliUserError } from "../lib/fs";
import type { CliLogger } from "../lib/log";

/**
 * Options for {@link runDev}.
 */
export interface DevOptions {
  /** Port to bind. Default: `3000`. */
  port?: number;
  /** Hostname to bind. Default: `"0.0.0"`. */
  host?: string;
  /** Working directory to load config from. Defaults to `process.cwd()`. */
  cwd?: string;
  /** Logger instance. */
  logger: CliLogger;
}

/**
 * Load `cocpit.config.*` and start the local Node development server via `serveNode()`.
 * Shuts down cleanly on `SIGINT` and `SIGTERM`.
 *
 * @param opts - Dev server options.
 */
export async function runDev(opts: DevOptions): Promise<void> {
  const cwd = opts.cwd ?? process.cwd();
  const port = opts.port ?? 3000;
  const host = opts.host ?? "0.0.0.0";

  if (Number.isNaN(port) || port < 0 || port > 65535) {
    throw new CliUserError(`Invalid port: ${String(opts.port)}`);
  }

  let config: ReturnType<typeof loadConfig>;
  try {
    config = loadConfig(cwd);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load cocpit config";
    throw new CliUserError(msg);
  }

  const handle = await serveNode({
    config,
    port,
    hostname: host,
  });

  opts.logger.info(`Cocpit dev server listening on http://${host}:${handle.port}`);
  for (const route of config.routes) {
    opts.logger.info(`  ${route.path} -> ${route.target}`);
  }

  await new Promise<void>((resolve) => {
    const shutdown = () => {
      void handle.close().finally(() => resolve());
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  });
}
