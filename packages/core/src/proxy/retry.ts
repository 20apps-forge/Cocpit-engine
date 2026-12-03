/**
 * Configuration for {@link withRetries}.
 */
export interface RetryPolicy {
  /** Number of retries after the first attempt. Default: `2`. */
  maxRetries: number;
  /** Initial backoff in ms. Default: `100`. */
  initialBackoffMs: number;
  /** Multiplier applied per retry. Default: `3`. */
  backoffFactor: number;
  /** Total budget in ms across retries. Default: `5000`. */
  totalBudgetMs: number;
  /** HTTP status codes that trigger a retry. Default: `[502, 503, 504]`. */
  retryStatuses: number[];
}

/**
 * Default retry policy: max 2 retries, 100ms initial backoff, 3x factor, 5s budget.
 */
export const DEFAULT_RETRY: RetryPolicy = {
  maxRetries: 2,
  initialBackoffMs: 100,
  backoffFactor: 3,
  totalBudgetMs: 5000,
  retryStatuses: [502, 503, 504],
};

function defaultSleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(signal.reason ?? new Error("Aborted"));
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new Error("Aborted"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Execute `fn` with jittered exponential backoff according to `policy`.
 * Only retries on thrown errors or responses whose status is in `policy.retryStatuses`.
 * Stops early if `totalBudgetMs` would be exceeded or `signal` is aborted.
 *
 * @param fn - Attempt function returning a `Response`.
 * @param policy - Retry configuration.
 * @param options - Optional abort signal and clock/sleep overrides for deterministic tests.
 * @returns Final `Response` (which may still be a 5xx) or throws the last error.
 */
export async function withRetries<T extends Response>(
  fn: () => Promise<T>,
  policy: RetryPolicy,
  options?: {
    signal?: AbortSignal;
    now?: () => number;
    sleep?: (ms: number) => Promise<void>;
  },
): Promise<T> {
  const signal = options?.signal;
  const now = options?.now ?? Date.now;
  const sleepFn = options?.sleep ?? ((ms: number) => defaultSleep(ms, signal));
  const start = now();

  for (let attempt = 0; attempt <= policy.maxRetries; attempt += 1) {
    if (signal?.aborted) {
      throw signal.reason ?? new Error("Aborted");
    }

    try {
      const res = await fn();
      if (!policy.retryStatuses.includes(res.status) || attempt === policy.maxRetries) {
        return res;
      }

      const backoff = policy.initialBackoffMs * policy.backoffFactor ** attempt;
      const jittered = backoff * (0.5 + Math.random() * 0.5);
      if (now() - start + jittered > policy.totalBudgetMs) {
        return res;
      }

      await sleepFn(jittered);
    } catch (err) {
      if (signal?.aborted || attempt === policy.maxRetries) {
        throw err;
      }

      const backoff = policy.initialBackoffMs * policy.backoffFactor ** attempt;
      const jittered = backoff * (0.5 + Math.random() * 0.5);
      if (now() - start + jittered > policy.totalBudgetMs) {
        throw err;
      }

      await sleepFn(jittered);
    }
  }

  throw new Error("Unreachable retry loop termination");
}
