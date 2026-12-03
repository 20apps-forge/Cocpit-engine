import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { apiClient } from "../lib/api-client";
import type { ActiveTab, PlaygroundRoute, PlaygroundState, ToastMessage } from "./types";

type Action =
  | { type: "set_loading"; loading: boolean }
  | { type: "hydrate"; routes: PlaygroundRoute[]; fixtureOrigin: string; presets: string[] }
  | { type: "set_routes"; routes: PlaygroundRoute[] }
  | { type: "set_presets"; presets: string[] }
  | { type: "select_path"; path: string | null }
  | { type: "set_tab"; tab: ActiveTab }
  | { type: "push_toast"; toast: ToastMessage }
  | { type: "dismiss_toast"; id: number };

const initialState: PlaygroundState = {
  routes: [],
  fixtureOrigin: "",
  selectedPath: null,
  activeTab: "routes",
  presets: [],
  loading: true,
  toasts: [],
};

function reducer(state: PlaygroundState, action: Action): PlaygroundState {
  switch (action.type) {
    case "set_loading":
      return { ...state, loading: action.loading };
    case "hydrate": {
      const firstPath = action.routes[0]?.path ?? null;
      return {
        ...state,
        routes: action.routes,
        fixtureOrigin: action.fixtureOrigin,
        presets: action.presets,
        selectedPath: state.selectedPath ?? firstPath,
        loading: false,
      };
    }
    case "set_routes": {
      const stillExists = action.routes.some((r) => r.path === state.selectedPath);
      return {
        ...state,
        routes: action.routes,
        selectedPath: stillExists ? state.selectedPath : (action.routes[0]?.path ?? null),
      };
    }
    case "set_presets":
      return { ...state, presets: action.presets };
    case "select_path":
      return { ...state, selectedPath: action.path };
    case "set_tab":
      return { ...state, activeTab: action.tab };
    case "push_toast":
      return { ...state, toasts: [...state.toasts.slice(-3), action.toast] };
    case "dismiss_toast":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
  }
}

interface RoutesContextValue {
  state: PlaygroundState;
  setActiveTab: (tab: ActiveTab) => void;
  selectPath: (path: string | null) => void;
  notify: (tone: ToastMessage["tone"], text: string) => void;
  dismissToast: (id: number) => void;
  addRoute: (route: PlaygroundRoute) => Promise<boolean>;
  replaceRoutes: (routes: PlaygroundRoute[]) => Promise<boolean>;
  deleteRoute: (path: string) => Promise<void>;
  refreshPresets: () => Promise<void>;
  savePreset: (name: string) => Promise<boolean>;
  loadPreset: (name: string) => Promise<void>;
  deletePreset: (name: string) => Promise<void>;
}

const RoutesContext = createContext<RoutesContextValue | null>(null);

let toastSeq = 1;

export function RoutesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const dismissToast = useCallback((id: number) => {
    dispatch({ type: "dismiss_toast", id });
  }, []);

  const notify = useCallback((tone: ToastMessage["tone"], text: string) => {
    const id = toastSeq;
    toastSeq += 1;
    dispatch({ type: "push_toast", toast: { id, tone, text } });
    setTimeout(() => {
      dispatch({ type: "dismiss_toast", id });
    }, 4000);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([apiClient.getRoutes(), apiClient.listPresets()])
      .then(([routesData, presetsData]) => {
        if (!active) {
          return;
        }
        dispatch({
          type: "hydrate",
          routes: routesData.routes,
          fixtureOrigin: routesData.fixtureOrigin,
          presets: presetsData.presets,
        });
      })
      .catch((err: unknown) => {
        if (!active) {
          return;
        }
        dispatch({ type: "set_loading", loading: false });
        notify("error", err instanceof Error ? err.message : "Failed to load playground state");
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const setActiveTab = useCallback((tab: ActiveTab) => {
    dispatch({ type: "set_tab", tab });
  }, []);

  const selectPath = useCallback((path: string | null) => {
    dispatch({ type: "select_path", path });
  }, []);

  const addRoute = useCallback(
    async (route: PlaygroundRoute) => {
      try {
        const res = await apiClient.addRoute(route);
        dispatch({ type: "set_routes", routes: res.routes });
        dispatch({ type: "select_path", path: route.path });
        notify("success", `Added route ${route.path}`);
        return true;
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to add route");
        return false;
      }
    },
    [notify],
  );

  const replaceRoutes = useCallback(
    async (routes: PlaygroundRoute[]) => {
      try {
        const res = await apiClient.replaceRoutes(routes);
        dispatch({ type: "set_routes", routes: res.routes });
        notify("success", "Updated routes");
        return true;
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to update routes");
        return false;
      }
    },
    [notify],
  );

  const deleteRoute = useCallback(
    async (path: string) => {
      try {
        const res = await apiClient.deleteRoute(path);
        dispatch({ type: "set_routes", routes: res.routes });
        notify("info", `Removed route ${path}`);
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to remove route");
      }
    },
    [notify],
  );

  const refreshPresets = useCallback(async () => {
    const res = await apiClient.listPresets();
    dispatch({ type: "set_presets", presets: res.presets });
  }, []);

  const savePreset = useCallback(
    async (name: string) => {
      try {
        await apiClient.savePreset(name);
        await refreshPresets();
        notify("success", `Saved preset "${name}"`);
        return true;
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to save preset");
        return false;
      }
    },
    [notify, refreshPresets],
  );

  const loadPreset = useCallback(
    async (name: string) => {
      try {
        const loaded = await apiClient.loadPreset(name);
        const res = await apiClient.replaceRoutes(loaded.routes);
        dispatch({ type: "set_routes", routes: res.routes });
        notify("success", `Loaded preset "${name}"`);
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to load preset");
      }
    },
    [notify],
  );

  const deletePreset = useCallback(
    async (name: string) => {
      try {
        await apiClient.deletePreset(name);
        await refreshPresets();
        notify("info", `Deleted preset "${name}"`);
      } catch (err) {
        notify("error", err instanceof Error ? err.message : "Failed to delete preset");
      }
    },
    [notify, refreshPresets],
  );

  return (
    <RoutesContext.Provider
      value={{
        state,
        setActiveTab,
        selectPath,
        notify,
        dismissToast,
        addRoute,
        replaceRoutes,
        deleteRoute,
        refreshPresets,
        savePreset,
        loadPreset,
        deletePreset,
      }}
    >
      {children}
    </RoutesContext.Provider>
  );
}

export function useRoutesStore(): RoutesContextValue {
  const ctx = useContext(RoutesContext);
  if (!ctx) {
    throw new Error("useRoutesStore must be used inside RoutesProvider");
  }
  return ctx;
}
