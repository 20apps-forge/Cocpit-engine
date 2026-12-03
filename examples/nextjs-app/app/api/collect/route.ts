import { createCollector } from "@cocpit/core";
import { Hono } from "hono";

const app = new Hono();

app.route(
  "/",
  createCollector({
    onEvent: (event) => {
      // Demo: log to stdout. Real deployments forward to storage.
      console.log("[cocpit-collect]", event.type, event.tool, event.url);
    },
  }),
);

export async function POST(req: Request) {
  return app.fetch(req);
}
export const runtime = "nodejs";
