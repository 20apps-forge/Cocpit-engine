/**
 * CLI logger options.
 */
export interface CliLoggerOptions {
  /** Suppress non-error output. */
  quiet?: boolean;
  /** Enable verbose diagnostic output. */
  verbose?: boolean;
}

/**
 * Prefixed CLI logger writing to stdout/stderr.
 */
export interface CliLogger {
  info(msg: string): void;
  debug(msg: string): void;
  error(msg: string): void;
}

/**
 * Create a prefixed CLI logger respecting `--quiet` and `--verbose`.
 *
 * @param opts - Logger verbosity flags.
 * @returns {@link CliLogger} instance.
 */
export function createCliLogger(opts: CliLoggerOptions = {}): CliLogger {
  return {
    info(msg: string) {
      if (!opts.quiet) {
        console.log(msg);
      }
    },
    debug(msg: string) {
      if (opts.verbose && !opts.quiet) {
        console.log(`[cocpit] ${msg}`);
      }
    },
    error(msg: string) {
      console.error(`[cocpit] ${msg}`);
    },
  };
}
