import { Command } from 'commander';
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG_TEMPLATE } from '../templates/config.template';

export const initCommand = new Command('init')
  .description('Generate cocpit.config.ts in the current directory')
  .option('-f, --force', 'Overwrite existing config')
  .action((opts: { force?: boolean }) => {
    const target = join(process.cwd(), 'cocpit.config.ts');

    if (existsSync(target) && !opts.force) {
      console.error('cocpit.config.ts already exists. Use --force to overwrite.');
      process.exit(1);
    }

    writeFileSync(target, CONFIG_TEMPLATE, 'utf8');
    console.log(`Created ${target}`);
    console.log('Next: pnpm add @cocpit/core @cocpit/config');
  });
