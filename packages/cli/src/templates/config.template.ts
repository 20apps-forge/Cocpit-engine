export const CONFIG_TEMPLATE = `import { defineConfig } from '@cocpit/config';

export default defineConfig({
  name: 'my-cockpit',
  adapter: 'cloudflare',
  routes: [
    {
      path: '/tools/example',
      target: 'https://example.com',
      rewrite: {
        assetBase: '/tools/example',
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
    siteKey: 'dev-site-key',
  },
});
`;
