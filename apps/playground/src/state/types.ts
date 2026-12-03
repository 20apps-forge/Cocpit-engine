export type ActiveTab = "routes" | "inspector" | "presets";

export type InspectKind = "html" | "css" | "js";

export interface PlaygroundRoute {
  path: string;
  target: string;
  label?: string;
}

export interface ToastMessage {
  id: number;
  tone: "info" | "success" | "error";
  text: string;
}

export interface PlaygroundState {
  routes: PlaygroundRoute[];
  fixtureOrigin: string;
  selectedPath: string | null;
  activeTab: ActiveTab;
  presets: string[];
  loading: boolean;
  toasts: ToastMessage[];
}
