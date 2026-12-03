// @vitest-environment jsdom
import { cleanup, render, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CocpitProvider } from "../CocpitProvider";
import { useTrack } from "../useTrack";

const trackSpy = vi.fn();

vi.mock("@cocpit/sdk", () => ({
  init: vi.fn(() => ({
    track: trackSpy,
    pageview: vi.fn(),
    identify: vi.fn(),
    flush: vi.fn(),
    destroy: vi.fn(),
  })),
  destroy: vi.fn(),
}));

function wrapper({ children }: { children: ReactNode }) {
  return <CocpitProvider config={{ endpoint: "/api/collect" }}>{children}</CocpitProvider>;
}

describe("useTrack", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("calls client.track() with name and props", () => {
    const { result } = renderHook(() => useTrack(), { wrapper });
    result.current("signup", { plan: "pro" });
    expect(trackSpy).toHaveBeenCalledWith("signup", { plan: "pro" });
  });

  it("returns a stable function reference across re-renders", () => {
    const { result, rerender } = renderHook(() => useTrack(), { wrapper });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it("throws when used outside <CocpitProvider>", () => {
    expect(() => renderHook(() => useTrack())).toThrow(
      "Cocpit React hooks must be used inside <CocpitProvider>",
    );
  });
});
