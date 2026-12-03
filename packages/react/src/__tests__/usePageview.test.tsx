// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { type ReactNode, StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CocpitProvider } from "../CocpitProvider";
import { usePageview } from "../usePageview";

const pageviewSpy = vi.fn();

vi.mock("@cocpit/sdk", () => ({
  init: vi.fn(() => ({
    track: vi.fn(),
    pageview: pageviewSpy,
    identify: vi.fn(),
    flush: vi.fn(),
    destroy: vi.fn(),
  })),
  destroy: vi.fn(),
}));

function wrapper({ children }: { children: ReactNode }) {
  return <CocpitProvider config={{ endpoint: "/api/collect" }}>{children}</CocpitProvider>;
}

function strictWrapper({ children }: { children: ReactNode }) {
  return (
    <StrictMode>
      <CocpitProvider config={{ endpoint: "/api/collect" }}>{children}</CocpitProvider>
    </StrictMode>
  );
}

describe("usePageview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("fires pageview once on mount", () => {
    renderHook(() => usePageview(), { wrapper });
    expect(pageviewSpy).toHaveBeenCalledTimes(1);
  });

  it("fires pageview once under StrictMode", () => {
    renderHook(() => usePageview(), { wrapper: strictWrapper });
    expect(pageviewSpy).toHaveBeenCalledTimes(1);
  });

  it("returns a manual trigger that calls client.pageview()", () => {
    const { result } = renderHook(() => usePageview(), { wrapper });
    result.current();
    expect(pageviewSpy).toHaveBeenCalledTimes(2);
  });
});
