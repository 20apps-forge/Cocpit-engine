import { join } from "node:path";
import { CliUserError, writeFileSafe } from "../lib/fs";
import type { CliLogger } from "../lib/log";
import { findLocalConfig } from "../lib/paths";
import { renderTemplate } from "../lib/template";
import jsonTemplate from "../templates/cocpit.config.json.tpl";
import tsTemplate from "../templates/cocpit.config.ts.tpl";

/**
 * Options for {@link runInit}.
 */
export interface InitOptions {
  /** Target directory. Defaults to `process.cwd()`. */
  cwd?: string;
  /** Write `cocpit.config.json` instead of `cocpit.config.ts`. */
  json?: boolean;
  /** Overwrite existing config file. */
  force?: boolean;
  /** Public main domain URL. Defaults to `"https://example.com"`. */
  mainDomain?: string;
  /** Logger instance. */
  logger: CliLogger;
}

/**
 * Scaffold a new `cocpit.config.ts` (or `.json`) in the target directory.
 * Refuses to overwrite an existing `cocpit.config.*` unless `force` is `true`.
 *
 * @param opts - Initialization options.
 */
export async function runInit(opts: InitOptions): Promise<void> {
  const cwd = opts.cwd ?? process.cwd();
  const existing = findLocalConfig(cwd);
  if (existing && !opts.force) {
    throw new CliUserError(`Config already exists at ${existing}. Use --force to overwrite.`);
  }

  const mainDomain = opts.mainDomain ?? "https://example.com";
  try {
    new URL(mainDomain);
  } catch {
    throw new CliUserError(`Invalid --main-domain URL: ${mainDomain}`);
  }

  const filename = opts.json ? "cocpit.config.json" : "cocpit.config.ts";
  const template = opts.json ? jsonTemplate : tsTemplate;
  const rendered = renderTemplate(template, { mainDomain });
  const targetPath = join(cwd, filename);

  writeFileSafe(targetPath, rendered, Boolean(opts.force));

  opts.logger.info(`Created ${filename}`);
  opts.logger.info(
    "Next: run `cocpit add-route /tools/example https://example.tools` to add a tool",
  );
}
