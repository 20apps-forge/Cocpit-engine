#!/usr/bin/env node
import { runAddRoute } from "./commands/add-route";
import { runDev } from "./commands/dev";
import { runInit } from "./commands/init";
import { runPrepare } from "./commands/prepare";
import { parseCliArgs } from "./lib/args";
import { CliUserError } from "./lib/fs";
import { createCliLogger } from "./lib/log";

const TOP_HELP = `Usage: cocpit <command> [options]

Commands:
  init        Scaffold cocpit.config.ts (or .json)
  add-route   Append a route to cocpit.config
  dev         Start local Cocpit dev server
  prepare     Generate deployment files (--platform=<cf|node|docker|nginx>)

Run \`cocpit <command> --help\` for command flags.`;

const COMMAND_HELP: Record<string, string> = {
  init: "Usage: cocpit init [--ts | --json] [--main-domain <url>] [--force] [--quiet] [--verbose]",
  "add-route": "Usage: cocpit add-route <path> <target> [--label <text>] [--quiet] [--verbose]",
  dev: "Usage: cocpit dev [--port <n>] [--host <h>] [--quiet] [--verbose]",
  prepare: "Usage: cocpit prepare --platform=<cf|node|docker|nginx> [--force] [--quiet] [--verbose]",
};

/**
 * Execute the Cocpit CLI with the provided argument vector.
 *
 * @param argv - CLI arguments (defaults to `process.argv.slice(2)`).
 * @returns Exit code (`0` success, `1` user error, `2` internal error).
 */
export async function runCli(argv: string[] = process.argv.slice(2)): Promise<number> {
  const { positionals, flags } = parseCliArgs(argv);
  const command = positionals[0];
  const quiet = Boolean(flags.quiet);
  const verbose = Boolean(flags.verbose);
  const logger = createCliLogger({ quiet, verbose });

  if (!command || (flags.help && !COMMAND_HELP[command])) {
    console.log(TOP_HELP);
    return 0;
  }

  if (flags.help && COMMAND_HELP[command]) {
    console.log(COMMAND_HELP[command]);
    return 0;
  }

  try {
    switch (command) {
      case "init": {
        await runInit({
          json: Boolean(flags.json),
          force: Boolean(flags.force),
          ...(typeof flags["main-domain"] === "string"
            ? { mainDomain: flags["main-domain"] }
            : {}),
          logger,
        });
        return 0;
      }
      case "add-route": {
        const path = positionals[1];
        const target = positionals[2];
        if (!path || !target) {
          throw new CliUserError("Usage: cocpit add-route <path> <target> [--label <text>]");
        }
        await runAddRoute({
          path,
          target,
          ...(typeof flags.label === "string" ? { label: flags.label } : {}),
          logger,
        });
        return 0;
      }
      case "dev": {
        const port = typeof flags.port === "string" ? Number(flags.port) : 3000;
        const host = typeof flags.host === "string" ? flags.host : "0.0.0.0";
        await runDev({ port, host, logger });
        return 0;
      }
      case "prepare": {
        await runPrepare({
          platform: typeof flags.platform === "string" ? flags.platform : undefined,
          force: Boolean(flags.force),
          logger,
        });
        return 0;
      }
      default: {
        throw new CliUserError(`Unknown command: ${command}\n\n${TOP_HELP}`);
      }
    }
  } catch (err) {
    if (err instanceof CliUserError) {
      logger.error(err.message);
      return 1;
    }
    const message = err instanceof Error ? err.message : String(err);
    logger.error(`Internal error: ${message}`);
    if (verbose && err instanceof Error && err.stack) {
      console.error(err.stack);
    }
    return 2;
  }
}

const isMain =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith("index.js") ||
    process.argv[1].endsWith("index.ts") ||
    process.argv[1].endsWith("cocpit"));

if (isMain) {
  void runCli().then((code) => {
    process.exitCode = code;
  });
}
