/**
 * Build SDK → CDN-ready files.
 * Bundles packages/sdk into standalone files suitable for CDN hosting
 * (jsdelivr / unpkg style paths).
 *
 * Usage: pnpm sdk:cdn
 */
import { execSync } from 'node:child_process';
import { mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const SDK_DIST = join(ROOT, 'packages/sdk/dist');
const CDN_OUT = join(ROOT, 'public/cdn');

function main() {
  // Ensure SDK is built
  if (!existsSync(SDK_DIST)) {
    console.log('Building @cocpit/sdk...');
    execSync('pnpm --filter @cocpit/sdk build', { cwd: ROOT, stdio: 'inherit' });
  }

  mkdirSync(CDN_OUT, { recursive: true });

  const files = [
    'cocpit-sdk.esm.js',
    'cocpit-sdk.cjs',
    'cocpit-sdk.iife.js',
    'cocpit-sdk.d.ts',
  ];

  for (const file of files) {
    const src = join(SDK_DIST, file);
    if (existsSync(src)) {
      copyFileSync(src, join(CDN_OUT, file));
      console.log(`  ${file}`);
    }
  }

  console.log(`\nCDN bundle written to ${CDN_OUT}`);
}

main();
