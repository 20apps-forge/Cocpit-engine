import { Command } from 'commander';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const addRouteCommand = new Command('add-route')
  .description('Add a route to cocpit.config.ts')
  .requiredOption('-p, --path <path>', 'Route path prefix (e.g. /tools/seo)')
  .requiredOption('-t, --target <url>', 'Upstream target URL')
  .option('--name <name>', 'Human-friendly name')
  .action((opts: { path: string; target: string; name?: string }) => {
    const configPath = join(process.cwd(), 'cocpit.config.ts');
    if (!existsSync(configPath)) {
      console.error('cocpit.config.ts not found. Run `cocpit init` first.');
      process.exit(1);
    }

    const src = readFileSync(configPath, 'utf8');
    const routeLine = `  { path: '${opts.path}', target: '${opts.target}'${opts.name ? `, name: '${opts.name}'` : ''} },`;

    if (!src.includes('routes:')) {
      console.error('Could not find routes array in cocpit.config.ts');
      process.exit(1);
    }

    const updated = src.replace(/(routes:\s*\[)/, `$1\n${routeLine}`);
    writeFileSync(configPath, updated, 'utf8');
    console.log(`Added route ${opts.path} -> ${opts.target}`);
  });
