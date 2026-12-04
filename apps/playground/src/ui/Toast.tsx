import { useRoutesStore } from "../state/routes-store";

export function ToastStack() {
  const { state, dismissToast } = useRoutesStore();

  if (state.toasts.length === 0) {
    return null;
  }

  return (
    <output className="toast-stack" aria-live="polite">
      {state.toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`}>
          <span>{toast.text}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            x
          </button>
        </div>
      ))}
    </output>
  );
}
