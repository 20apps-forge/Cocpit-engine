import { defineConfig } from '@cocpit/config';

export default defineConfig({
  name: 'docker-vps-example',
  adapter: 'node',
  routes: [
    {
      path: '/tools/example',
      target: 'https://example.com',
      rewrite: { assetBase: '/tools/example' },
    },
  ],
  middleware: { cors: true, logger: true },
});
