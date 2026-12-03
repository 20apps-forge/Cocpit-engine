import { parseConfig } from "@cocpit/config";
import { insertRouteIntoTS } from "../lib/edit-config";
import { CliUserError, readTextFile, writeFileSafe } from "../lib/fs";
import type { CliLogger } from "../lib/log";
import { findConfigFile } from "../lib/paths";

/**
 * Options for {@link runAddRoute}.
 */
export interface AddRouteOptions {
  /** Public path prefix, e.g. `"/tools/grouper"`. */
  path: string;
  /** Upstream target URL, e.g. `"https://grouper.vib.tools"`. */
  target: string;
  /** Optional human-readable label. */
  label?: string;
  /** Working directory to search from. Defaults to `process.cwd()`. */
  cwd?: string;
  /** Logger instance. */
  logger: CliLogger;
}

/**
 * Append a tool route to the nearest `cocpit.config.ts` or `cocpit.config.json`.
 *
 * @param opts - Route fields and working directory.
 */
export async function runAddRoute(opts: AddRouteOptions): Promise<void> {
  if (!opts.path.startsWith("/")) {
    throw new CliUserError(`Route path must start with "/": ${opts.path}`);
  }
  try {
    new URL(opts.target);
  } catch {
    throw new CliUserError(`Invalid target URL: ${opts.target}`);
  }

  const configPath = findConfigFile(opts.cwd ?? process.cwd());
  if (!configPath) {
    throw new CliUserError("No cocpit.config.{ts,json} found. Run `cocpit init` first.");
  }

  if (configPath.endsWith(".json")) {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(readTextFile(configPath)) as Record<string, unknown>;
    } catch {
      throw new CliUserError(`Failed to parse JSON config: ${configPath}`);
    }

    const routes = Array.isArray(parsed.routes) ? [...parsed.routes] : [];
    const newRoute = {
      path: opts.path,
      target: opts.target,
      ...(opts.label !== undefined ? { label: opts.label } : {}),
    };
    routes.push(newRoute);
    const updated = { ...parsed, routes };
    parseConfig(updated);
    writeFileSafe(configPath, `${JSON.stringify(updated, null, 2)}\n`, true);
  } else if (configPath.endsWith(".ts")) {
    const src = readTextFile(configPath);
    const res = insertRouteIntoTS(src, {
      path: opts.path,
      target: opts.target,
      ...(opts.label !== undefined ? { label: opts.label } : {}),
    });
    if (!res.ok) {
      throw new CliUserError(res.error ?? "Failed to update cocpit.config.ts");
    }
    writeFileSafe(configPath, res.source, true);
  } else {
    throw new CliUserError(`Unsupported config format for add-route: ${configPath}`);
  }

  opts.logger.info(`Added route ${opts.path} -> ${opts.target}`);
}
