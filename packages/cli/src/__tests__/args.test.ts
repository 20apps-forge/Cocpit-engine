import { describe, expect, it } from "vitest";
import { parseCliArgs } from "../lib/args";

describe("parseCliArgs", () => {
  it("parses command positionals and flags", () => {
    const parsed = parseCliArgs([
      "add-route",
      "/tools/grouper",
      "https://grouper.vib.tools",
      "--label",
      "Grouper",
      "--force",
    ]);
    expect(parsed.positionals).toEqual([
      "add-route",
      "/tools/grouper",
      "https://grouper.vib.tools",
    ]);
    expect(parsed.flags.label).toBe("Grouper");
    expect(parsed.flags.force).toBe(true);
  });

  it("parses --platform and --port", () => {
    const parsed = parseCliArgs(["prepare", "--platform=cf", "-p", "4000"]);
    expect(parsed.flags.platform).toBe("cf");
    expect(parsed.flags.port).toBe("4000");
  });
});
