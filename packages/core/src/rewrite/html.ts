import type { RewriteContext } from '@cocpit/types';

/**
 * Rewrite HTML so that asset URLs (src, href, srcset) point at the
 * configured assetBase instead of the upstream origin.
 *
 * Cloudflare adapter overrides this with native HTMLRewriter.
 */
export function rewriteHtml(html: string, context: RewriteContext): string {
  const { options } = context;
  let out = html;

  if (options.assetBase) {
    const base = options.assetBase.replace(/\/$/, '');
    // Rewrite absolute upstream URLs and root-relative asset paths.
    out = out.replace(
      /(src|href)="(\/[^"']*|https?:\/\/[^"']+)"/g,
      (match, attr: string, url: string) => {
        if (url.startsWith('data:') || url.startsWith('#') || url.startsWith('mailto:')) {
          return match;
        }
        if (url.startsWith(base)) return match;
        return `${attr}="${base}${url}"`;
      },
    );
  }

  if (options.injectHead?.length) {
    const tags = options.injectHead.join('\n');
    out = out.includes('</head>')
      ? out.replace('</head>', `${tags}\n</head>`)
      : out.replace('<head>', `<head>\n${tags}`);
  }

  if (options.injectBody?.length) {
    const tags = options.injectBody.join('\n');
    out = out.includes('</body>')
      ? out.replace('</body>', `${tags}\n</body>`)
      : `${out}\n${tags}`;
  }

  return out;
}
