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
  /** Optional request identifier associated with the failed request. */
  readonly requestId?: string | undefined;

  /**
   * Create a ProxyUpstreamError.
   *
   * @param target - Upstream URL that failed.
   * @param cause - Optional underlying error.
   * @param requestId - Optional request id.
   */
  constructor(target: string, cause?: unknown, requestId?: string) {
    super(`Upstream failed: ${target}`, "PROXY_UPSTREAM_ERROR");
    this.name = "ProxyUpstreamError";
    if (cause !== undefined) {
      this.cause = cause;
    }
    if (requestId !== undefined) {
      this.requestId = requestId;
    }
  }
}

/**
 * Thrown when an upstream proxy request exceeds its timeout budget.
 */
export class ProxyTimeoutError extends CocpitError {
  /** Upstream URL that timed out. */
  readonly target: string;
  /** Request identifier associated with the timed-out request. */
  readonly requestId: string;

  /**
   * Create a ProxyTimeoutError.
   *
   * @param target - Upstream URL that timed out.
   * @param requestId - Request id.
   */
  constructor(target: string, requestId: string) {
    super(`Upstream timed out: ${target}`, "PROXY_TIMEOUT");
    this.name = "ProxyTimeoutError";
    this.target = target;
    this.requestId = requestId;
  }
}

/**
 * Thrown when all retry attempts to an upstream target are exhausted.
 */
export class ProxyRetriesExhaustedError extends CocpitError {
  /** Upstream URL that failed. */
  readonly target: string;
  /** Request identifier associated with the request. */
  readonly requestId: string;
  /** Total number of attempts made. */
  readonly attempts: number;

  /**
   * Create a ProxyRetriesExhaustedError.
   *
   * @param target - Upstream URL that failed.
   * @param requestId - Request id.
   * @param attempts - Total number of attempts made.
   */
  constructor(target: string, requestId: string, attempts: number) {
    super(
      `Upstream retries exhausted after ${attempts} attempts: ${target}`,
      "PROXY_RETRIES_EXHAUSTED",
    );
    this.name = "ProxyRetriesExhaustedError";
    this.target = target;
    this.requestId = requestId;
    this.attempts = attempts;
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
