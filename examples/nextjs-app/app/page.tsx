"use client";

import { useTrack } from "@cocpit/react";

export default function Home() {
  const track = useTrack();
  return (
    <main style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1>Cocpit Next.js example</h1>
      <p>
        Visit <a href="/tools/grouper">/tools/grouper</a> to see a proxied tool rendered natively
        under this domain.
      </p>
      <button type="button" onClick={() => track("nextjs_demo_click", { source: "home" })}>
        Track event
      </button>
    </main>
  );
}
