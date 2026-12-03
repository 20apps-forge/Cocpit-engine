export function formatRouteTitle(path: string, label?: string): string {
  if (label && label.trim() !== "") {
    return `${label.trim()} (${path})`;
  }
  return path;
}

export function normalizePrefix(path: string): string {
  const trimmed = path.trim();
  if (trimmed === "") {
    return "/";
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export interface DiffLine {
  kind: "same" | "removed" | "added";
  text: string;
}

export function computeLineDiff(before: string, after: string): DiffLine[] {
  const left = before.split("\n");
  const right = after.split("\n");
  const max = Math.max(left.length, right.length);
  const out: DiffLine[] = [];

  for (let i = 0; i < max; i += 1) {
    const a = left[i];
    const b = right[i];
    if (a === b && a !== undefined) {
      out.push({ kind: "same", text: a });
      continue;
    }
    if (a !== undefined) {
      out.push({ kind: "removed", text: a });
    }
    if (b !== undefined) {
      out.push({ kind: "added", text: b });
    }
  }

  return out;
}
