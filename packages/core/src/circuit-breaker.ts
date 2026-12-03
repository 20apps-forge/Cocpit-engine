/**
 * Circuit breaker interface for protecting upstream origins.
 * Future stateful implementations can conform to this interface without breaking callers.
 */
export interface CircuitBreaker {
  /** Called before a proxy attempt. May throw to reject fast. */
  acquire(target: string): Promise<void>;
  /** Called after a successful proxy attempt. */
  success(target: string): void;
  /** Called after a failed proxy attempt. */
  failure(target: string): void;
}

/**
 * Default no-op circuit breaker — always allows requests and records nothing.
 */
export const noopCircuitBreaker: CircuitBreaker = {
  async acquire() {},
  success() {},
  failure() {},
};
