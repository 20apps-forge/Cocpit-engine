/**
 * Input route properties inserted into `cocpit.config.ts`.
 */
export interface RouteInput {
  /** Public path prefix, e.g. `"/tools/grouper"`. */
  path: string;
  /** Upstream origin URL, e.g. `"https://grouper.vib.tools"`. */
  target: string;
  /** Optional human-readable label. */
  label?: string;
}

/**
 * Result returned by {@link insertRouteIntoTS}.
 */
export interface EditResult {
  /** Whether insertion succeeded. */
  ok: boolean;
  /** Updated TypeScript source (or original source if `ok` is `false`). */
  source: string;
  /** Error description when `ok` is `false`. */
  error?: string;
}

function skipStringOrComment(src: string, idx: number): number {
  const ch = src[idx];
  const next = src[idx + 1];

  if (ch === "'" || ch === '"' || ch === "`") {
    const quote = ch;
    let i = idx + 1;
    while (i < src.length) {
      if (src[i] === "\\") {
        i += 2;
        continue;
      }
      if (src[i] === quote) {
        return i + 1;
      }
      i += 1;
    }
    return src.length;
  }

  if (ch === "/" && next === "/") {
    let i = idx + 2;
    while (i < src.length && src[i] !== "\n") {
      i += 1;
    }
    return i;
  }

  if (ch === "/" && next === "*") {
    const end = src.indexOf("*/", idx + 2);
    return end === -1 ? src.length : end + 2;
  }

  return idx;
}

function findRoutesArrayBounds(src: string): { openIdx: number; closeIdx: number } | null {
  let i = 0;
  let openIdx = -1;

  while (i < src.length) {
    const skipped = skipStringOrComment(src, i);
    if (skipped !== i) {
      i = skipped;
      continue;
    }

    if (src.startsWith("routes", i)) {
      const prev = i > 0 ? src[i - 1] : " ";
      const isIdentStart = prev !== undefined && !/[A-Za-z0-9_$]/.test(prev);
      if (isIdentStart) {
        const afterWord = src.slice(i + 6);
        const colonMatch = /^\s*:\s*\[/.exec(afterWord);
        if (colonMatch) {
          openIdx = i + 6 + colonMatch[0].length - 1;
          break;
        }
      }
    }
    i += 1;
  }

  if (openIdx === -1) {
    return null;
  }

  let depth = 0;
  let j = openIdx;
  while (j < src.length) {
    const skipped = skipStringOrComment(src, j);
    if (skipped !== j) {
      j = skipped;
      continue;
    }
    if (src[j] === "[") {
      depth += 1;
    } else if (src[j] === "]") {
      depth -= 1;
      if (depth === 0) {
        return { openIdx, closeIdx: j };
      }
    }
    j += 1;
  }

  return null;
}

function formatRouteLiteral(route: RouteInput): string {
  const escapedLabel = route.label ? route.label.replace(/"/g, '\\"') : undefined;
  const labelPart = escapedLabel !== undefined ? `, label: "${escapedLabel}"` : "";
  return `{ path: "${route.path}", target: "${route.target}"${labelPart} }`;
}

/**
 * Insert a route object into a `cocpit.config.ts` source string.
 * Searches for `routes: [` outside strings/comments and inserts before the matching `]`.
 * Preserves CRLF line endings if present in the input.
 *
 * Note: uses a lightweight regex + bracket-balancing heuristic and refuses ambiguous cases.
 * Does not deduplicate existing routes.
 *
 * @param source - Original `cocpit.config.ts` file contents.
 * @param route - Route fields to insert.
 * @returns {@link EditResult} indicating success and updated source.
 */
export function insertRouteIntoTS(source: string, route: RouteInput): EditResult {
  const hasCrlf = source.includes("\r\n");
  const normalized = hasCrlf ? source.replace(/\r\n/g, "\n") : source;

  const bounds = findRoutesArrayBounds(normalized);
  if (!bounds) {
    return {
      ok: false,
      source,
      error: "Could not find a balanced `routes: [...]` array in cocpit.config.ts",
    };
  }

  const { openIdx, closeIdx } = bounds;
  const inner = normalized.slice(openIdx + 1, closeIdx);
  const entry = formatRouteLiteral(route);

  let nextInner: string;
  const trimmedInner = inner.trim();

  if (trimmedInner === "") {
    if (inner.includes("\n")) {
      const indentMatch = /\n([ \t]*)$/.exec(inner);
      const closingIndent = indentMatch?.[1] ?? "  ";
      const itemIndent = `${closingIndent}  `;
      nextInner = `\n${itemIndent}${entry},\n${closingIndent}`;
    } else {
      nextInner = ` ${entry} `;
    }
  } else {
    const lastNonWsIdx = inner.search(/\S(?=\s*$)/);
    const beforeTail = lastNonWsIdx >= 0 ? inner.slice(0, lastNonWsIdx + 1) : inner;
    const tail = lastNonWsIdx >= 0 ? inner.slice(lastNonWsIdx + 1) : "";

    const needsComma = !beforeTail.endsWith(",");
    const withComma = needsComma ? `${beforeTail},` : beforeTail;

    const lineIndentMatch = /\n([ \t]*)\S/.exec(inner);
    const itemIndent = lineIndentMatch?.[1] ?? "    ";

    if (inner.includes("\n")) {
      const closingIndentMatch = /\n([ \t]*)$/.exec(tail);
      const closingIndent = closingIndentMatch?.[1] ?? "  ";
      nextInner = `${withComma}\n${itemIndent}${entry},\n${closingIndent}`;
    } else {
      nextInner = `${withComma} ${entry} `;
    }
  }

  const updated = `${normalized.slice(0, openIdx + 1)}${nextInner}${normalized.slice(closeIdx)}`;
  return {
    ok: true,
    source: hasCrlf ? updated.replace(/\n/g, "\r\n") : updated,
  };
}
