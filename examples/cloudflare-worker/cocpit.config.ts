import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [{ path: "/tools/grouper", target: "https://grouper.vib.tools", label: "Grouper" }],
});
