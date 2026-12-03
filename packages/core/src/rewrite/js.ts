/**
 * Rewrite asset path literals inside JS bundles (e.g. "/assets/x.png")
 * so they resolve under assetBase.
 */
export function rewriteJsAssetPaths(js: string, assetBase: string): string {
  const base = assetBase.replace(/\/$/, "");
  return js.replace(
    /(["'`])(\/assets\/[^"'`]+|\/static\/[^"'`]+|\/fonts\/[^"'`]+)\1/g,
    (match, quote: string, path: string) => {
      if (path.startsWith(base)) return match;
      return `${quote}${base}${path}${quote}`;
    },
  );
}
