import type { PlaygroundRoute } from "../state/types";

export interface RoutesResponse {
  routes: PlaygroundRoute[];
  fixtureOrigin: string;
}

export interface PresetsResponse {
  presets: string[];
}

export interface InspectResponse {
  rewritten: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export const apiClient = {
  getRoutes(): Promise<RoutesResponse> {
    return requestJson<RoutesResponse>("/api/playground/routes");
  },

  addRoute(route: PlaygroundRoute): Promise<{ routes: PlaygroundRoute[] }> {
    return requestJson<{ routes: PlaygroundRoute[] }>("/api/playground/routes", {
      method: "POST",
      body: JSON.stringify(route),
    });
  },

  replaceRoutes(routes: PlaygroundRoute[]): Promise<{ routes: PlaygroundRoute[] }> {
    return requestJson<{ routes: PlaygroundRoute[] }>("/api/playground/routes", {
      method: "PUT",
      body: JSON.stringify({ routes }),
    });
  },

  deleteRoute(path: string): Promise<{ routes: PlaygroundRoute[] }> {
    return requestJson<{ routes: PlaygroundRoute[] }>(
      `/api/playground/routes/${encodeURIComponent(path)}`,
      { method: "DELETE" },
    );
  },

  listPresets(): Promise<PresetsResponse> {
    return requestJson<PresetsResponse>("/api/playground/presets");
  },

  savePreset(name: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/playground/presets/${encodeURIComponent(name)}`,
      { method: "POST" },
    );
  },

  loadPreset(name: string): Promise<{ routes: PlaygroundRoute[] }> {
    return requestJson<{ routes: PlaygroundRoute[] }>(
      `/api/playground/presets/${encodeURIComponent(name)}`,
    );
  },

  deletePreset(name: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/playground/presets/${encodeURIComponent(name)}`,
      { method: "DELETE" },
    );
  },

  inspectPayload(input: {
    kind: "html" | "css" | "js";
    body: string;
    publicPrefix: string;
  }): Promise<InspectResponse> {
    return requestJson<InspectResponse>("/api/playground/inspect", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};
