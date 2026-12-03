import type { CocpitTracker } from "../tracker";

/** Track uncaught errors and unhandled promise rejections. */
export function trackErrors(tracker: CocpitTracker): () => void {
  const onError = (e: ErrorEvent) => {
    tracker.enqueue({
      type: "error",
      data: {
        message: e.message,
        source: e.filename,
        lineno: e.lineno,
        colno: e.colno,
        stack: e.error?.stack,
      },
    });
  };

  const onRejection = (e: PromiseRejectionEvent) => {
    const reason = e.reason;
    tracker.enqueue({
      type: "error",
      data: {
        message: reason instanceof Error ? reason.message : String(reason),
        stack: reason instanceof Error ? reason.stack : undefined,
      },
    });
  };

  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}
