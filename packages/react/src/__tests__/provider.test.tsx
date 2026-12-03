// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { destroy, init } from "@cocpit/sdk";
import { cleanup, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CocpitProvider } from "../CocpitProvider";

const mockClient = {
  init: vi.fn(),
  track: vi.fn(),
  identify: vi.fn(),
  pageview: vi.fn(),
  flush: vi.fn(),
  destroy: vi.fn(),
  identity: null,
};

vi.mock("@cocpit/sdk", () => ({
  init: vi.fn(() => mockClient),
  destroy: vi.fn(),
}));

describe("CocpitProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders children", () => {
    render(
      <CocpitProvider config={{ endpoint: "/api/collect", tool: "demo" }}>
        <span>hello-cocpit</span>
      </CocpitProvider>,
    );
    expect(screen.getByText("hello-cocpit")).toBeInTheDocument();
  });

  it("calls init() once on mount and destroy() on unmount", async () => {
    const { unmount } = render(
      <CocpitProvider config={{ endpoint: "/api/collect", tool: "demo" }}>
        <div />
      </CocpitProvider>,
    );
    expect(init).toHaveBeenCalledTimes(1);
    unmount();
    await Promise.resolve();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it("does not double-init under React StrictMode", () => {
    render(
      <StrictMode>
        <CocpitProvider config={{ endpoint: "/api/collect", tool: "demo" }}>
          <div />
        </CocpitProvider>
      </StrictMode>,
    );
    expect(init).toHaveBeenCalledTimes(1);
  });

  it("forwards fetchImpl to init()", () => {
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    render(
      <CocpitProvider config={{ endpoint: "/api/collect" }} fetchImpl={fetchImpl}>
        <div />
      </CocpitProvider>,
    );
    expect(init).toHaveBeenCalledWith(expect.objectContaining({ fetchImpl }));
  });
});
