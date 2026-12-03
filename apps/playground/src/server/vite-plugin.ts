import type { IncomingMessage, ServerResponse } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin, ViteDevServer } from "vite";
import { createPlaygroundApi, type PlaygroundApiState } from "./api";
import { buildEngine } from "./engine";
import { startFixtureOrigin } from "./fixture-origin";

const HERE = dirname(fileURLToPath(import.meta.url));
const PRESETS_DIR = resolve(HERE, "../../.playground/presets");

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

  return new Request(url, {
    method,
    headers,
    body: Buffer.concat(chunks),
  });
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
 * Vite plugin that boots the in-process fixture origin and mounts both
 * `/api/playground/*` and the `/tools/*` Cocpit engine middleware.
 *
 * @returns Vite plugin configuration object.
 */
export function cocpitPlaygroundPlugin(): Plugin {
  return {
    name: "cocpit-playground",
    async configureServer(server: ViteDevServer) {
      const fixture = await startFixtureOrigin();
      const port = server.config.server.port ?? 5173;
      const mainDomain = `http://localhost:${port}`;

      const state: PlaygroundApiState = {
        routes: [{ path: "/tools/fixture", target: fixture.origin, label: "Fixture" }],
        fixtureOrigin: fixture.origin,
        presetsDir: PRESETS_DIR,
        mainDomain,
      };

      const api = createPlaygroundApi(state);

      server.httpServer?.once("close", () => {
        void fixture.close();
      });

      server.middlewares.use((req, res, next) => {
        const urlPath = req.url ?? "/";
        if (urlPath.startsWith("/api/playground")) {
          void toWebRequest(req, mainDomain)
            .then((webReq) => api.fetch(webReq))
            .then((webRes) => sendWebResponse(webRes, res))
            .catch(next);
          return;
        }

        if (urlPath.startsWith("/tools/")) {
          const engine = buildEngine({ mainDomain, routes: state.routes });
          void toWebRequest(req, mainDomain)
            .then((webReq) => engine.fetch(webReq))
            .then((webRes) => sendWebResponse(webRes, res))
            .catch(next);
          return;
        }

        next();
      });
    },
  };
}
