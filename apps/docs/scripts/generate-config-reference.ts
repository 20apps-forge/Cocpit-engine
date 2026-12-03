import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CocpitConfigSchema, SdkOptionsSchema, ToolRouteSchema } from "@cocpit/config";
import type { ZodTypeAny } from "zod";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(HERE, "../src/content/docs/reference/config-reference.md");

interface FieldDoc {
  field: string;
  type: string;
  required: string;
  defaultVal: string;
  description: string;
}

function unwrapType(schema: ZodTypeAny): {
  inner: ZodTypeAny;
  required: boolean;
  description: string;
} {
  let curr = schema;
  let required = true;
  let description = curr.description ?? "";

  while (curr && curr._def) {
    if (!description && curr.description) {
      description = curr.description;
    }
    const typeName = curr._def.typeName as string | undefined;
    if (typeName === "ZodOptional" || typeName === "ZodNullable" || typeName === "ZodDefault") {
      required = false;
      curr = curr._def.innerType as ZodTypeAny;
      continue;
    }
    if (typeName === "ZodEffects") {
      curr = curr._def.schema as ZodTypeAny;
      continue;
    }
    break;
  }

  return { inner: curr, required, description };
}

function describeType(schema: ZodTypeAny): string {
  const typeName = (schema._def?.typeName as string | undefined) ?? "unknown";
  switch (typeName) {
    case "ZodString":
      return "`string`";
    case "ZodNumber":
      return "`number`";
    case "ZodBoolean":
      return "`boolean`";
    case "ZodArray":
      return "`array`";
    case "ZodObject":
      return "`object`";
    case "ZodRecord":
      return "`Record<string, string>`";
    default:
      return `\`${typeName.replace(/^Zod/, "").toLowerCase()}\``;
  }
}

function extractFields(
  shape: Record<string, ZodTypeAny>,
  defaults: Record<string, string>,
  fallbackDescriptions: Record<string, string>,
): FieldDoc[] {
  const rows: FieldDoc[] = [];
  for (const [key, fieldSchema] of Object.entries(shape)) {
    const { inner, required, description } = unwrapType(fieldSchema);
    if (!description) {
      console.warn(`[generate-config-reference] Field "${key}" is missing .describe()`);
    }
    rows.push({
      field: `\`${key}\``,
      type: describeType(inner),
      required: required ? "Yes" : "No",
      defaultVal: defaults[key] ?? "—",
      description: description || fallbackDescriptions[key] || "Configuration field.",
    });
  }
  return rows;
}

function renderTable(rows: FieldDoc[]): string {
  const header = "| Field | Type | Required | Default | Description |\n| --- | --- | --- | --- | --- |";
  const body = rows
    .map((r) => `| ${r.field} | ${r.type} | ${r.required} | ${r.defaultVal} | ${r.description} |`)
    .join("\n");
  return `${header}\n${body}`;
}

function main() {
  const configRows = extractFields(
    CocpitConfigSchema.shape as Record<string, ZodTypeAny>,
    {},
    {
      mainDomain: "Absolute URL of the main domain used for canonical links.",
      routes: "Non-empty array of `ToolRoute` mappings.",
      sdk: "Optional `SdkOptions` shared across tools.",
      meta: "Optional map of custom pass-through metadata.",
    },
  );

  const routeRows = extractFields(
    ToolRouteSchema.shape as Record<string, ZodTypeAny>,
    { stripPrefix: "`true`", rewriteHtml: "`true`" },
    {
      stripPrefix: "Strip `path` prefix before forwarding to `target`.",
      rewriteHtml: "Rewrite HTML/CSS/sourcemap responses on this route.",
      label: "Optional human-readable label.",
    },
  );

  const sdkRows = extractFields(
    SdkOptionsSchema.shape as Record<string, ZodTypeAny>,
    { sampleRate: "`1`", autoTrack: "`{ pageview: true }`" },
    {
      endpoint: "Same-origin event collector endpoint path.",
      sampleRate: "Sampling rate between `0` and `1`.",
      autoTrack: "Flags for automatic `pageview`, `click`, and `error` capture.",
    },
  );

  const md = `---
title: Config Reference
description: Auto-generated reference for cocpit.config.ts from @cocpit/config Zod schemas.
---

<!-- GENERATED FILE — do not edit by hand. -->
<!-- Source: packages/config/src/schema.ts -->
<!-- Regenerate: pnpm --filter @cocpit-docs/docs generate:reference -->

Configuration is authored via \`defineConfig()\` in \`cocpit.config.ts\` and validated at load time by \`@cocpit/config\`.

## \`CocpitConfig\`

${renderTable(configRows)}

## \`ToolRoute\`

${renderTable(routeRows)}

## \`SdkOptions\`

${renderTable(sdkRows)}

## Example

\`\`\`ts
import { defineConfig } from "@cocpit/config";

export default defineConfig({
  mainDomain: "https://vib.tools",
  routes: [
    { path: "/tools/grouper", target: "https://grouper.vib.tools", label: "Grouper" },
  ],
  sdk: {
    endpoint: "/api/cocpit/collect",
    sampleRate: 1,
    autoTrack: { pageview: true, click: false, error: false },
  },
});
\`\`\`

See also [\`@cocpit/config\`](/packages/config/) and [\`@cocpit/types\`](/packages/types/).
`;

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, md, "utf8");
  console.log(`[generate-config-reference] Wrote ${OUT_FILE}`);
}

main();
