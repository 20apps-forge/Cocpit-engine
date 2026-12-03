import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { FilterProvider } from "./state/filter-store";
import "./styles.css";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Missing #root mount element");
}

createRoot(rootEl).render(
  <StrictMode>
    <FilterProvider>
      <App />
    </FilterProvider>
  </StrictMode>,
);
