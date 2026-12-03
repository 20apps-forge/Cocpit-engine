"use client";

import { CocpitProvider } from "@cocpit/react";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CocpitProvider config={{ endpoint: "/api/collect", autoTrack: { pageview: true } }}>
          {children}
        </CocpitProvider>
      </body>
    </html>
  );
}
