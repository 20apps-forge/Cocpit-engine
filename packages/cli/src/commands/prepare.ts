import { join } from "node:path";
import { loadConfig } from "@cocpit/config";
import { CliUserError, writeFileSafe } from "../lib/fs";
import type { CliLogger } from "../lib/log";
import { renderTemplate } from "../lib/template";
import dockerfileTemplate from "../templates/Dockerfile.tpl";
import composeTemplate from "../templates/docker-compose.yml.tpl";
import nginxTemplate from "../templates/nginx.conf.tpl";
import workerEntryTemplate from "../templates/worker-entry.ts.tpl";
import wranglerTemplate from "../templates/wrangler.toml.tpl";

/**
 * Supported deployment platforms for `cocpit prepare`.
 */
export type PreparePlatform = "cf" | "node" | "docker" | "nginx";

const VALID_PLATFORMS: readonly PreparePlatform[] = ["cf", "node", "docker", "nginx"];

/**
 * Options for {@link runPrepare}.
 */
export interface PrepareOptions {
  /** Target platform (`cf | node | docker | nginx`). */
  platform: string | undefined;
  /** Working directory. Defaults to `process.cwd()`. */
  cwd?: string;
  /** Overwrite existing generated files. */
  force?: boolean;
  /** Logger instance. */
  logger: CliLogger;
}

/**
 * Generate platform-specific deployment artifacts without executing any deploy commands.
 *
 * @param opts - Prepare command options.
 */
export async function runPrepare(opts: PrepareOptions): Promise<void> {
  if (!opts.platform || !VALID_PLATFORMS.includes(opts.platform as PreparePlatform)) {
    throw new CliUserError(
      `Invalid or missing --platform. Valid platforms: ${VALID_PLATFORMS.join(", ")}`,
    );
  }

  const cwd = opts.cwd ?? process.cwd();
  let config: ReturnType<typeof loadConfig>;
  try {
    config = loadConfig(cwd);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load cocpit config";
    throw new CliUserError(msg);
  }

  const platform = opts.platform as PreparePlatform;
  const force = Boolean(opts.force);
  const host = new URL(config.mainDomain).hostname;

  switch (platform) {
    case "cf": {
      writeFileSafe(join(cwd, "wrangler.toml"), wranglerTemplate, force);
      writeFileSafe(join(cwd, "src/worker.ts"), workerEntryTemplate, force);
      opts.logger.info("Created wrangler.toml and src/worker.ts");
      opts.logger.info("Next: npx wrangler deploy");
      break;
    }
    case "node": {
      writeFileSafe(join(cwd, "Dockerfile"), dockerfileTemplate, force);
      opts.logger.info("Created Dockerfile");
      opts.logger.info("Next: docker build -t cocpit . && docker run -p 3000:3000 cocpit");
      break;
    }
    case "docker": {
      writeFileSafe(join(cwd, "Dockerfile"), dockerfileTemplate, force);
      writeFileSafe(
        join(cwd, "docker-compose.yml"),
        renderTemplate(composeTemplate, { mainDomain: config.mainDomain }),
        force,
      );
      opts.logger.info("Created Dockerfile and docker-compose.yml");
      opts.logger.info("Next: docker compose up -d");
      break;
    }
    case "nginx": {
      writeFileSafe(
        join(cwd, "nginx/cocpit.conf"),
        renderTemplate(nginxTemplate, { host }),
        force,
      );
      opts.logger.info("Created nginx/cocpit.conf");
      opts.logger.info(
        "Next: copy nginx/cocpit.conf to your site-enabled directory and reload nginx",
      );
      break;
    }
  }
}
