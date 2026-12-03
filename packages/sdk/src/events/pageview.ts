import type { CocpitClient } from "../client";

/**
 * Capture a pageview for the current document location.
 *
 * @param client - Active {@link CocpitClient} instance.
 */
export function capturePageview(client: CocpitClient): void {
  client.pageview();
}
