import { describe, expect, it } from "vitest";
import { renderTemplate } from "../lib/template";

describe("renderTemplate", () => {
  it("substitutes {{var}} placeholders", () => {
    const out = renderTemplate("mainDomain: {{mainDomain}}, host: {{host}}", {
      mainDomain: "https://vib.tools",
      host: "vib.tools",
    });
    expect(out).toBe("mainDomain: https://vib.tools, host: vib.tools");
  });

  it("replaces missing variables with empty string", () => {
    expect(renderTemplate("hello {{missing}}", {})).toBe("hello ");
  });
});
