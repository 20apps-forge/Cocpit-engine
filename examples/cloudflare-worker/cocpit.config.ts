import { defineConfig } from '@cocpit/config';

export default defineConfig({
  name: 'cloudflare-worker-example',
  adapter: 'cloudflare',
  routes: [
    {
      path: '/tools/example',
      target: 'https://example.com',
      rewrite: {
        assetBase: '/tools/example',
        injectHead: [
          '<script>window.__COCPIT__={siteKey:"example"};</script>',
        ],
      },
    },
  ],
  middleware: {
    cors: true,
    logger: true,
  },
  sdk: {
    enabled: true,
    endpoint: '/_cocpit/collect',
    siteKey: 'example-site',
  },
});
