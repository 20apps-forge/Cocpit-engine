import { describe, expect, it } from "vitest";
import { noopCircuitBreaker } from "./circuit-breaker";

describe("noopCircuitBreaker", () => {
  it("acquire resolves cleanly", async () => {
    await expect(noopCircuitBreaker.acquire("https://grouper.vib.tools")).resolves.toBeUndefined();
  });

  it("success and failure are no-ops", () => {
    expect(() => noopCircuitBreaker.success("https://grouper.vib.tools")).not.toThrow();
    expect(() => noopCircuitBreaker.failure("https://grouper.vib.tools")).not.toThrow();
  });
});
