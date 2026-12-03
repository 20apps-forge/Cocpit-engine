import { rewriteCss, rewriteHtml, rewriteSourcemapComment } from "@cocpit/core";
import { Hono } from "hono";
import type { PlaygroundRoute } from "./engine";
import { deletePreset, listPresets, readPreset, writePreset } from "./presets";

/**
 * Mutable state container shared between the playground API and Vite plugin.
 */
export interface PlaygroundApiState {
  routes: PlaygroundRoute[];
  fixtureOrigin: string;
  presetsDir: string;
  mainDomain: string;
}

function validateRoute(
  input: unknown,
): { ok: true; route: PlaygroundRoute } | { ok: false; error: string } {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Route must be an object" };
  }
  const r = input as Record<string, unknown>;
  if (
    typeof r.path !== "string" ||
    !r.path.startsWith("/") ||
    r.path.includes("?") ||
    r.path.includes("#")
  ) {
    return { ok: false, error: "Route path must start with '/' and must not contain '?' or '#'" };
  }
  if (typeof r.target !== "string") {
    return { ok: false, error: "Route target must be a URL string" };
  }
  try {
    const parsed = new URL(r.target);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, error: "Route target must use http: or https: scheme" };
    }
  } catch {
    return { ok: false, error: "Route target must be a valid URL" };
  }

  return {
    ok: true,
    route: {
      path: r.path,
      target: r.target,
      ...(typeof r.label === "string" && r.label.trim() !== "" ? { label: r.label.trim() } : {}),
    },
  };
}

/**
 * Create the Hono sub-app serving `/api/playground/*`.
 *
 * @param state - Shared playground routes, fixture origin, and presets directory.
 * @returns Configured Hono app.
 */
export function createPlaygroundApi(state: PlaygroundApiState): Hono {
  const app = new Hono();

  app.get("/api/playground/routes", (c) => {
    return c.json({ routes: state.routes, fixtureOrigin: state.fixtureOrigin });
  });

  app.post("/api/playground/routes", async (c) => {
    const body = await c.req.json().catch(() => null);
    const checked = validateRoute(body);
    if (!checked.ok) {
      return c.json({ error: checked.error }, 400);
    }
    state.routes = [...state.routes, checked.route];
    return c.json({ routes: state.routes });
  });

  app.put("/api/playground/routes", async (c) => {
    const body = (await c.req.json().catch(() => null)) as { routes?: unknown[] } | null;
    if (!body || !Array.isArray(body.routes)) {
      return c.json({ error: "Expected { routes: [...] }" }, 400);
    }
    const next: PlaygroundRoute[] = [];
    for (const item of body.routes) {
      const checked = validateRoute(item);
      if (!checked.ok) {
        return c.json({ error: checked.error }, 400);
      }
      next.push(checked.route);
    }
    state.routes = next;
    return c.json({ routes: state.routes });
  });

  app.delete("/api/playground/routes/:path", (c) => {
    const targetPath = decodeURIComponent(c.req.param("path"));
    state.routes = state.routes.filter((r) => r.path !== targetPath);
    return c.json({ routes: state.routes });
  });

  app.get("/api/playground/presets", async (c) => {
    const presets = await listPresets(state.presetsDir);
    return c.json({ presets });
  });

  app.post("/api/playground/presets/:name", async (c) => {
    const name = c.req.param("name");
    try {
      await writePreset(state.presetsDir, name, state.routes);
      return c.json({ ok: true });
    } catch (err) {
      return c.json({ error: err instanceof Error ? err.message : "Invalid preset" }, 400);
    }
  });

  app.get("/api/playground/presets/:name", async (c) => {
    const name = c.req.param("name");
    try {
      const preset = await readPreset(state.presetsDir, name);
      return c.json({ routes: preset.routes });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Preset not found";
      return c.json({ error: msg }, msg === "invalid preset name" ? 400 : 404);
    }
  });

  app.delete("/api/playground/presets/:name", async (c) => {
    const name = c.req.param("name");
    try {
      await deletePreset(state.presetsDir, name);
      return c.json({ ok: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Preset not found";
      return c.json({ error: msg }, msg === "invalid preset name" ? 400 : 404);
    }
  });

  app.post("/api/playground/inspect", async (c) => {
    const body = (await c.req.json().catch(() => null)) as {
      kind?: "html" | "css" | "js";
      body?: string;
      publicPrefix?: string;
    } | null;

    if (!body || typeof body.body !== "string" || typeof body.publicPrefix !== "string") {
      return c.json({ error: "Expected { kind, body, publicPrefix }" }, 400);
    }

    const ctx = {
      publicPrefix: body.publicPrefix,
      canonicalUrl: `${state.mainDomain}${body.publicPrefix}`,
      useNativeRewriter: false,
      runtime: "node" as const,
    };

    if (body.kind === "html") {
      const res = await rewriteHtml(
        new Response(body.body, { headers: { "content-type": "text/html; charset=utf-8" } }),
        ctx,
      );
      return c.json({ rewritten: await res.text() });
    }

    if (body.kind === "css") {
      const cssRes = await rewriteCss(
        new Response(body.body, { headers: { "content-type": "text/css; charset=utf-8" } }),
        ctx,
      );
      const mapRes = await rewriteSourcemapComment(cssRes, ctx);
      return c.json({ rewritten: await mapRes.text() });
    }

    if (body.kind === "js") {
      const res = await rewriteSourcemapComment(
        new Response(body.body, {
          headers: { "content-type": "application/javascript; charset=utf-8" },
        }),
        ctx,
      );
      return c.json({ rewritten: await res.text() });
    }

    return c.json({ error: "Unsupported kind; expected html, css, or js" }, 400);
  });

  return app;
}
