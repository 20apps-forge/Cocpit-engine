import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { cocpitDashboardPlugin } from "./src/server/vite-plugin";

export default defineConfig({
  plugins: [react(), cocpitDashboardPlugin()],
  server: { port: 5174 },
});
