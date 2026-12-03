import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = resolve(HERE, "../../fixtures");

/**
 * In-memory or disk-backed fixture payload served by {@link startFixtureOrigin}.
 */
export interface FixtureBundle {
  html: string;
  css: string;
  js: string;
  svg: string;
  json: string;
}

/**
 * Running fixture origin handle.
 */
export interface FixtureOrigin {
  /** Absolute origin like `"http://127.0.0.1:41234"`. */
  origin: string;
  /** Close the server. Idempotent. */
  close(): Promise<void>;
}

/**
 * Options for {@link startFixtureOrigin}.
 */
export interface FixtureOptions {
  /** Optional port; omit for ephemeral port `0`. */
  port?: number;
  /** Fixture set to serve. Defaults to `apps/playground/fixtures/*`. */
  bundle?: FixtureBundle;
}

function loadDefaultBundle(): FixtureBundle {
  return {
    html: readFileSync(resolve(FIXTURES_DIR, "sample-html.html"), "utf8"),
    css: readFileSync(resolve(FIXTURES_DIR, "sample-css.css"), "utf8"),
    js: readFileSync(resolve(FIXTURES_DIR, "sample-js.js"), "utf8"),
    svg: readFileSync(resolve(FIXTURES_DIR, "sample-svg.svg"), "utf8"),
    json: readFileSync(resolve(FIXTURES_DIR, "sample-json.json"), "utf8"),
  };
}

/**
 * Start an in-process deterministic fixture origin server on `127.0.0.1`.
 *
 * @param opts - Optional port and fixture bundle override.
 * @returns Running {@link FixtureOrigin} handle.
 */
export async function startFixtureOrigin(opts: FixtureOptions = {}): Promise<FixtureOrigin> {
  const bundle = opts.bundle ?? loadDefaultBundle();
  let closed = false;

  const server = createServer((req, res) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;

    switch (pathname) {
      case "/": {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(bundle.html);
        return;
      }
      case "/styles.css": {
        res.writeHead(200, { "content-type": "text/css; charset=utf-8" });
        res.end(bundle.css);
        return;
      }
      case "/app.js": {
        res.writeHead(200, { "content-type": "application/javascript; charset=utf-8" });
        res.end(bundle.js);
        return;
      }
      case "/logo.svg": {
        res.writeHead(200, { "content-type": "image/svg+xml" });
        res.end(bundle.svg);
        return;
      }
      case "/data.json": {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(bundle.json);
        return;
      }
      default: {
        res.writeHead(404, { "content-type": "text/plain" });
        res.end(`not found: ${pathname}`);
      }
    }
  });

  await new Promise<void>((resolvePromise) => {
    server.listen(opts.port ?? 0, "127.0.0.1", () => resolvePromise());
  });

  const addr = server.address() as AddressInfo;

  return {
    origin: `http://127.0.0.1:${addr.port}`,
    async close() {
      if (closed) {
        return;
      }
      closed = true;
      await new Promise<void>((resolvePromise, rejectPromise) => {
        server.close((err) => {
          if (err) {
            rejectPromise(err);
          } else {
            resolvePromise();
          }
        });
      });
    },
  };
}
