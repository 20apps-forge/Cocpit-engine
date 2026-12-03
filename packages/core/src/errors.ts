/**
 * Base error class for all errors thrown by `@cocpit/core`.
 */
export class CocpitError extends Error {
  /**
   * Create a new CocpitError.
   *
   * @param message - Human-readable error description.
   * @param code - Machine-readable error code.
   */
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "CocpitError";
  }
}

/**
 * Thrown when an incoming request pathname does not match any configured route.
 */
export class RouteNotFoundError extends CocpitError {
  /**
   * Create a RouteNotFoundError for the unmatched path.
   *
   * @param path - Incoming request pathname.
   */
  constructor(path: string) {
    super(`No route matched: ${path}`, "ROUTE_NOT_FOUND");
    this.name = "RouteNotFoundError";
  }
}

/**
 * Thrown when forwarding a request to an upstream tool origin fails.
 */
export class ProxyUpstreamError extends CocpitError {
  /**
   * Create a ProxyUpstreamError.
   *
   * @param target - Upstream URL that failed.
   * @param cause - Optional underlying error.
   */
  constructor(target: string, cause?: unknown) {
    super(`Upstream failed: ${target}`, "PROXY_UPSTREAM_ERROR");
    this.name = "ProxyUpstreamError";
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

/**
 * Thrown when HTML rewriting fails unexpectedly.
 */
export class RewriteError extends CocpitError {
  /**
   * Create a RewriteError.
   *
   * @param message - Description of the rewrite failure.
   */
  constructor(message: string) {
    super(message, "REWRITE_ERROR");
    this.name = "RewriteError";
  }
}
