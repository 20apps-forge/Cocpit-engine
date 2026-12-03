import type { CocpitConfig, RouteMatch } from '@cocpit/types';
import { rewriteHtml } from './rewrite/html';
import { rewriteCss } from './rewrite/css';
import { rewriteJsAssetPaths } from './rewrite/js';

export interface Proxy {
  /** Forward a request to the matched upstream and return a rewritten Response. */
  forward(request: Request, match: RouteMatch): Promise<Response>;
}

export interface ProxyOptions {
  adapter: string;
  sdk?: CocpitConfig['sdk'];
}

const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

/**
 * Create a reverse proxy that forwards requests to upstream targets and
 * rewrites response bodies so assets resolve under the Cocpit origin.
 */
export function createProxy(options: ProxyOptions): Proxy {
  return {
    async forward(request: Request, match: RouteMatch): Promise<Response> {
      const targetUrl = match.targetUrl + new URL(request.url).search;

      const headers = new Headers(request.headers);
      headers.set('host', new URL(targetUrl).host);
      for (const h of HOP_BY_HOP) headers.delete(h);

      const upstream = await fetch(targetUrl, {
        method: request.method,
        headers,
        body: request.body,
        redirect: 'manual',
      });

      const responseHeaders = new Headers(upstream.headers);
      for (const h of HOP_BY_HOP) responseHeaders.delete(h);

      const contentType = responseHeaders.get('content-type') ?? '';
      const rewriteOptions = match.route.rewrite;

      let body: BodyInit | null = upstream.body;

      if (contentType.includes('text/html') && rewriteOptions) {
        const html = await upstream.text();
        body = rewriteHtml(html, { route: match.route, options: rewriteOptions });
        // Note: streaming rewrite lands with the Cloudflare adapter.
      } else if (contentType.includes('text/css') && rewriteOptions?.assetBase) {
        const css = await upstream.text();
        body = rewriteCss(css, rewriteOptions.assetBase);
      } else if (
        (contentType.includes('javascript') || contentType.includes('application/json')) &&
        rewriteOptions?.assetBase
      ) {
        const js = await upstream.text();
        body = rewriteJsAssetPaths(js, rewriteOptions.assetBase);
      }

      return new Response(body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
      });
    },
  };
}
