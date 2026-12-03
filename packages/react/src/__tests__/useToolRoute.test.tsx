// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useToolRoute } from "../useToolRoute";

describe("useToolRoute", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.pushState({}, "", "/");
  });

  it("returns / and null on root path", () => {
    window.history.pushState({}, "", "/");
    const { result } = renderHook(() => useToolRoute());
    expect(result.current).toEqual({ pathname: "/", tool: null });
  });

  it("extracts tool id from /tools/grouper", () => {
    window.history.pushState({}, "", "/tools/grouper");
    const { result } = renderHook(() => useToolRoute());
    expect(result.current).toEqual({ pathname: "/tools/grouper", tool: "grouper" });
  });

  it("extracts tool id from nested path /tools/grouper/users/42", () => {
    window.history.pushState({}, "", "/tools/grouper/users/42");
    const { result } = renderHook(() => useToolRoute());
    expect(result.current).toEqual({
      pathname: "/tools/grouper/users/42",
      tool: "grouper",
    });
  });

  it("returns null for non-tool path /dashboard", () => {
    window.history.pushState({}, "", "/dashboard");
    const { result } = renderHook(() => useToolRoute());
    expect(result.current).toEqual({ pathname: "/dashboard", tool: null });
  });

  it("returns / and null in SSR when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    const info = useToolRoute();
    expect(info).toEqual({ pathname: "/", tool: null });
  });
});
