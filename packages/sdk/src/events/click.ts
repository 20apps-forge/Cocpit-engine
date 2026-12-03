import type { CocpitClient } from "../client";

function buildSelector(el: Element): string {
  let sel = el.tagName.toLowerCase();
  if (el.id) {
    sel += `#${el.id}`;
  }
  if (typeof el.className === "string" && el.className.trim() !== "") {
    const classes = el.className.trim().split(/\s+/).slice(0, 2);
    for (const cls of classes) {
      if (cls) {
        sel += `.${cls}`;
      }
    }
  }
  return sel;
}

function shouldIgnoreElement(el: Element): boolean {
  if (el.closest("[data-cocpit-ignore]")) {
    return true;
  }
  const tag = el.tagName.toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    const type = (el.getAttribute("type") ?? "").toLowerCase();
    if (type === "password") {
      return true;
    }
  }
  return false;
}

/**
 * Install a single delegated click listener on `document`.
 *
 * @param client - Active {@link CocpitClient} instance.
 * @returns Teardown function that removes the listener.
 */
export function installClickTracker(client: CocpitClient): () => void {
  if (typeof document === "undefined") {
    return () => {};
  }

  const onClick = (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (!target || typeof target.closest !== "function") {
      return;
    }
    if (shouldIgnoreElement(target)) {
      return;
    }
    const text = target.textContent?.trim().slice(0, 80);
    client.captureClick(buildSelector(target), text || undefined);
  };

  document.addEventListener("click", onClick, { capture: true, passive: true });
  return () => {
    document.removeEventListener("click", onClick, { capture: true });
  };
}
