import { uuid } from "./utils/uuid";

const SESSION_STORAGE_KEY = "cocpit:sid";

let memorySessionId: string | null = null;
let currentTabId: string | null = null;

/**
 * Session tracking. Two identifiers:
 * - `sessionId`: persists for the tab (`sessionStorage`) — resets on new tab.
 * - `tabId`: unique per page load (`uuid()`).
 *
 * Falls back to in-memory IDs if `sessionStorage` is unavailable or in SSR.
 *
 * @returns Session and tab identifiers.
 */
export function getSession(): { sessionId: string; tabId: string } {
  if (!currentTabId) {
    currentTabId = uuid();
  }

  if (typeof window === "undefined") {
    if (!memorySessionId) {
      memorySessionId = uuid();
    }
    return { sessionId: memorySessionId, tabId: currentTabId };
  }

  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) {
      return { sessionId: existing, tabId: currentTabId };
    }
    const created = uuid();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return { sessionId: created, tabId: currentTabId };
  } catch {
    if (!memorySessionId) {
      memorySessionId = uuid();
    }
    return { sessionId: memorySessionId, tabId: currentTabId };
  }
}
