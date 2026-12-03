import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin, ViteDevServer } from "vite";
import { createDashboardApi } from "./api";
import { createEventStore } from "./store";

const HERE = dirname(fileURLToPath(import.meta.url));
const DEFAULT_STORE_PATH = resolve(HERE, "../../.dashboard/events.jsonl");

async function toWebRequest(req: IncomingMessage, origin: string): Promise<Request> {
  const url = `${origin}${req.url ?? "/"}`;
  const headers = new Headers();
  for (const [key, val] of Object.entries(req.headers)) {
    if (typeof val === "string") {
      headers.set(key, val);
    }
  }
  const method = req.method ?? "GET";
  if (method === "GET" || method === "HEAD") {
    return new Request(url, { method, headers });
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return new Request(url, { method, headers, body: Buffer.concat(chunks) });
}

async function sendWebResponse(webRes: Response, res: ServerResponse): Promise<void> {
  res.statusCode = webRes.status;
  webRes.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  const buf = Buffer.from(await webRes.arrayBuffer());
  res.end(buf);
}

/**
 * Vite plugin that instantiates the JSONL event store and mounts `/api/*`
 * dashboard and collector endpoints inside the Vite dev server.
 *
 * @returns Vite plugin configuration object.
 */
export function cocpitDashboardPlugin(): Plugin {
  return {
    name: "cocpit-dashboard",
    async configureServer(server: ViteDevServer) {
      const store = await createEventStore({ filePath: DEFAULT_STORE_PATH });
      const api = createDashboardApi(store);
      const port = server.config.server.port ?? 5174;
      const origin = `http://localhost:${port}`;

      server.middlewares.use((req, res, next) => {
        const urlPath = req.url ?? "/";
        if (urlPath.startsWith("/api/")) {
          void toWebRequest(req, origin)
            .then((webReq) => api.fetch(webReq))
            .then((webRes) => sendWebResponse(webRes, res))
            .catch(next);
          return;
        }
        next();
      });
    },
  };
}
