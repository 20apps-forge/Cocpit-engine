/**
 * Local-only iframe preview for testing proxied Cocpit routes inside the developer playground.
 *
 * This is the ONLY file in the repository permitted to render an `<iframe>`. It is safe here
 * because it runs strictly inside the local Vite dev harness (`apps/playground`), never in
 * `@cocpit/core`, `@cocpit/sdk`, or `@cocpit/react`, and always points to the local dev origin.
 */
import { useState } from "react";

export function IframePreview({ path }: { path: string | null }) {
  const [nonce, setNonce] = useState(0);

  if (!path) {
    return (
      <div className="preview-empty">
        Select or add a route to preview its proxied response.
      </div>
    );
  }

  const src = `${path}${path.includes("?") ? "&" : "?"}__pg=${nonce}`;

  return (
    <div className="preview-shell">
      <div className="preview-toolbar">
        <code className="preview-url">{path}</code>
        <div className="preview-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setNonce((n) => n + 1)}
          >
            Reload
          </button>
          <a className="btn btn-secondary" href={path} target="_blank" rel="noreferrer">
            Open tab
          </a>
        </div>
      </div>
      <iframe
        key={src}
        className="preview-frame"
        src={src}
        title={`Preview of ${path}`}
      />
    </div>
  );
}
