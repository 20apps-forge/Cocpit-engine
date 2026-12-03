import type { CocpitClient } from "../client";

/**
 * Install `window` error and unhandled promise rejection listeners.
 *
 * @param client - Active {@link CocpitClient} instance.
 * @returns Teardown function that removes both listeners.
 */
export function installErrorTracker(client: CocpitClient): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const onError = (event: ErrorEvent) => {
    const err = event.error instanceof Error ? event.error : undefined;
    const stack = err?.stack ? err.stack.slice(0, 2000) : undefined;
    const source = event.filename
      ? `${event.filename}:${event.lineno}:${event.colno}`
      : undefined;
    client.captureError(event.message || "Unknown error", stack, source);
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const message = reason instanceof Error ? reason.message : String(reason);
    const stack =
      reason instanceof Error && reason.stack ? reason.stack.slice(0, 2000) : undefined;
    client.captureError(message, stack, undefined);
  };

  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
