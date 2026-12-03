import { useCallback, useEffect, useMemo, useState } from "react";
import { apiClient } from "../lib/api-client";
import { debounce } from "../lib/debounce";
import { useRoutesStore } from "../state/routes-store";
import type { InspectKind } from "../state/types";
import { Diff } from "./Diff";

const SAMPLES: Record<InspectKind, string> = {
  html: `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <img src="/logo.svg" alt="Logo" />
    <script src="/app.js"></script>
  </body>
</html>`,
  css: `body {
  background: url(/logo.svg);
}
/*# sourceMappingURL=/styles.css.map */`,
  js: `console.log("hello");
//# sourceMappingURL=/app.js.map`,
};

export function InspectorTab() {
  const { state } = useRoutesStore();
  const [kind, setKind] = useState<InspectKind>("html");
  const [publicPrefix, setPublicPrefix] = useState(state.selectedPath ?? "/tools/fixture");
  const [input, setInput] = useState(SAMPLES.html);
  const [rewritten, setRewritten] = useState("");
  const [error, setError] = useState<string | null>(null);

  const runInspect = useCallback(
    async (nextKind: InspectKind, nextBody: string, nextPrefix: string) => {
      try {
        const res = await apiClient.inspectPayload({
          kind: nextKind,
          body: nextBody,
          publicPrefix: nextPrefix,
        });
        setRewritten(res.rewritten);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Inspection failed");
      }
    },
    [],
  );

  const debouncedInspect = useMemo(() => debounce(runInspect, 200), [runInspect]);

  useEffect(() => {
    debouncedInspect(kind, input, publicPrefix);
    return () => debouncedInspect.cancel();
  }, [kind, input, publicPrefix, debouncedInspect]);

  function handleKindChange(nextKind: InspectKind) {
    setKind(nextKind);
    setInput(SAMPLES[nextKind]);
  }

  return (
    <div className="inspector-layout">
      <div className="card inspector-controls">
        <div className="field">
          <label htmlFor="inspect-kind">Content type</label>
          <select
            id="inspect-kind"
            value={kind}
            onChange={(e) => handleKindChange(e.target.value as InspectKind)}
          >
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="js">JavaScript</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="inspect-prefix">Public prefix</label>
          <input
            id="inspect-prefix"
            type="text"
            value={publicPrefix}
            onChange={(e) => setPublicPrefix(e.target.value)}
            placeholder="/tools/fixture"
          />
        </div>
      </div>

      {error ? <p className="error-banner">{error}</p> : null}

      <div className="inspector-grid">
        <section className="card">
          <h2 className="card-title">Upstream input</h2>
          <label className="sr-only" htmlFor="inspect-input">
            Upstream payload
          </label>
          <textarea
            id="inspect-input"
            className="code-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={14}
          />
        </section>

        <section className="card">
          <h2 className="card-title">Rewritten output &amp; diff</h2>
          <Diff before={input} after={rewritten} />
        </section>
      </div>
    </div>
  );
}
