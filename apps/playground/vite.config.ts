import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { cocpitPlaygroundPlugin } from "./src/server/vite-plugin";

export default defineConfig({
  plugins: [react(), cocpitPlaygroundPlugin()],
  server: { port: 5173 },
});
