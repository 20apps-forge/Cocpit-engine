import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: process.env.MAIN_DOMAIN ?? "http://localhost:8080",
  routes: [
    {
      path: "/tools/grouper",
      target: process.env.GROUPER_ORIGIN ?? "https://grouper.vib.tools",
    },
  ],
});
