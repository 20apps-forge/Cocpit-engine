import {
  type ReactNode,
  createContext,
  createElement,
  useCallback,
  useContext,
  useReducer,
} from "react";

export interface FilterState {
  tool: string;
  type: string;
  q: string;
}

type Action =
  | { type: "set_tool"; tool: string }
  | { type: "set_type"; eventType: string }
  | { type: "set_q"; q: string }
  | { type: "reset" };

const initialState: FilterState = {
  tool: "",
  type: "",
  q: "",
};

function reducer(state: FilterState, action: Action): FilterState {
  switch (action.type) {
    case "set_tool":
      return { ...state, tool: action.tool };
    case "set_type":
      return { ...state, type: action.eventType };
    case "set_q":
      return { ...state, q: action.q };
    case "reset":
      return initialState;
  }
}

interface FilterContextValue {
  filter: FilterState;
  setTool: (tool: string) => void;
  setType: (eventType: string) => void;
  setQuery: (q: string) => void;
  reset: () => void;
}

const FilterContext = createContext<FilterContextValue | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filter, dispatch] = useReducer(reducer, initialState);

  const setTool = useCallback((tool: string) => {
    dispatch({ type: "set_tool", tool });
  }, []);

  const setType = useCallback((eventType: string) => {
    dispatch({ type: "set_type", eventType });
  }, []);

  const setQuery = useCallback((q: string) => {
    dispatch({ type: "set_q", q });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "reset" });
  }, []);

  return createElement(
    FilterContext.Provider,
    { value: { filter, setTool, setType, setQuery, reset } },
    children,
  );
}

export function useFilterStore(): FilterContextValue {
  const ctx = useContext(FilterContext);
  if (!ctx) {
    throw new Error("useFilterStore must be used inside FilterProvider");
  }
  return ctx;
}
