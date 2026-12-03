/**
 * Join a base origin with a pathname, preserving query string.
 *
 * @param base - Base origin URL, e.g. `"https://grouper.vib.tools"`.
 * @param path - Pathname to append, e.g. `"/x"`.
 * @param search - Optional query string including leading `"?"`.
 * @returns Resolved URL instance.
 */
export function joinUrl(base: string, path: string, search = ""): URL {
  const url = new URL(base);
  const basePath = url.pathname.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  url.pathname = `${basePath}${cleanPath}`;
  url.search = search;
  return url;
}

/**
 * Remove a prefix from a pathname. Returns `"/"` if the result is empty.
 *
 * @param pathname - Full incoming pathname, e.g. `"/tools/grouper/x"`.
 * @param prefix - Route prefix to strip, e.g. `"/tools/grouper"`.
 * @returns Stripped pathname starting with `"/"`.
 */
export function stripPrefix(pathname: string, prefix: string): string {
  const normalized = prefix.length > 1 ? prefix.replace(/\/+$/, "") : prefix;
  if (!matchesPath(pathname, normalized)) {
    return pathname || "/";
  }
  if (normalized === "/") {
    return pathname || "/";
  }
  const rest = pathname.slice(normalized.length);
  if (rest === "") {
    return "/";
  }
  return rest.startsWith("/") ? rest : `/${rest}`;
}

/**
 * Return `true` if `pathname` equals `prefix` or starts with `prefix + "/"`.
 * Prevents prefix bleed such as `"/tools/grouper-x"` matching `"/tools/grouper"`.
 *
 * @param pathname - Incoming request pathname.
 * @param prefix - Configured route prefix.
 * @returns Whether `pathname` belongs to `prefix`.
 */
export function matchesPath(pathname: string, prefix: string): boolean {
  const normalized = prefix.length > 1 ? prefix.replace(/\/+$/, "") : prefix;
  if (normalized === "/") {
    return pathname.startsWith("/");
  }
  return pathname === normalized || pathname.startsWith(`${normalized}/`);
}
