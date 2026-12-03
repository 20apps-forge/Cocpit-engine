/**
 * Rewrite url() references inside CSS so assets resolve under assetBase.
 */
export function rewriteCss(css: string, assetBase: string): string {
  const base = assetBase.replace(/\/$/, "");
  return css.replace(
    /url\(\s*(['"]?)(\/[^'")]+|https?:\/\/[^'")]+)\1\s*\)/g,
    (match, _quote: string, url: string) => {
      if (url.startsWith(base)) return match;
      return `url(${base}${url})`;
    },
  );
}
