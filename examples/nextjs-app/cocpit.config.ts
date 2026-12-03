import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: process.env.NEXT_PUBLIC_MAIN_DOMAIN ?? "http://localhost:3000",
  routes: [
    {
      path: "/tools/grouper",
      target: process.env.NEXT_PUBLIC_GROUPER_ORIGIN ?? "https://grouper.vib.tools",
      label: "Grouper",
    },
  ],
  sdk: {
    endpoint: "/api/collect",
    autoTrack: { pageview: true, click: false, error: false },
  },
});
