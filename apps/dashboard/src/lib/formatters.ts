import type { CocpitEvent } from "@cocpit/types";

/**
 * Truncate a string to `max` characters with an ellipsis.
 *
 * @param text - Input text.
 * @param max - Maximum output length.
 * @returns Truncated string.
 */
export function truncate(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, Math.max(0, max - 3))}...`;
}

/**
 * Format an ISO-8601 timestamp into a compact local time string.
 *
 * @param iso - ISO-8601 date string.
 * @returns Formatted time string.
 */
export function formatTime(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) {
    return iso;
  }
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Extract the summary detail string for a {@link CocpitEvent} row.
 *
 * @param event - SDK event.
 * @returns Short human-readable detail string.
 */
export function formatEventDetails(event: CocpitEvent): string {
  switch (event.type) {
    case "pageview":
      return truncate(event.title || "/", 48);
    case "click":
      return truncate(event.selector, 48);
    case "error":
      return truncate(event.message, 48);
    case "custom":
      return truncate(event.name, 48);
  }
}
