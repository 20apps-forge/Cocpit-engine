/**
 * Join URL path segments safely (no double slashes).
 */
export function joinPath(...segments: string[]): string {
  return segments
    .map((s, i) => {
      if (i === 0) return s.replace(/\/+$/, '');
      if (i === segments.length - 1) return s.replace(/^\/+/, '');
      return s.replace(/^\/+|\/+$/g, '');
    })
    .filter(Boolean)
    .join('/');
}

/**
 * Check whether a pathname is under a given route prefix.
 */
export function pathMatches(pathname: string, prefix: string): boolean {
  const p = prefix.endsWith('/') ? prefix.slice(0, -1) : prefix;
  return pathname === p || pathname.startsWith(`${p}/`);
}
