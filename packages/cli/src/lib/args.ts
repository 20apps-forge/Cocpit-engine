import { parseArgs } from "node:util";

/**
 * Parsed CLI arguments and flags.
 */
export interface ParsedCliArgs {
  /** Positional arguments (excluding the node binary and script path). */
  positionals: string[];
  /** Parsed flag values. */
  flags: Record<string, string | boolean | undefined>;
}

/**
 * Parse CLI arguments using `node:util` `parseArgs`.
 * Supports boolean flags (`--ts`, `--json`, `--force`, `--quiet`, `--verbose`, `--help`, `-h`)
 * and string flags (`--main-domain`, `--label`, `--port`, `--host`, `--platform`).
 *
 * @param argv - Argument array (typically `process.argv.slice(2)`).
 * @returns Positional arguments and normalized flag values.
 */
export function parseCliArgs(argv: string[]): ParsedCliArgs {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    strict: false,
    options: {
      ts: { type: "boolean" },
      json: { type: "boolean" },
      force: { type: "boolean", short: "f" },
      quiet: { type: "boolean", short: "q" },
      verbose: { type: "boolean", short: "v" },
      help: { type: "boolean", short: "h" },
      "main-domain": { type: "string" },
      label: { type: "string" },
      port: { type: "string", short: "p" },
      host: { type: "string" },
      platform: { type: "string" },
    },
  });

  return {
    positionals,
    flags: values as Record<string, string | boolean | undefined>,
  };
}
