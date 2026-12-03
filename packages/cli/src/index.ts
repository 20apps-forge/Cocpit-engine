#!/usr/bin/env node
import { Command } from 'commander';
import { initCommand } from './commands/init';
import { addRouteCommand } from './commands/add-route';
import { devCommand } from './commands/dev';
import { deployCommand } from './commands/deploy';

const program = new Command();

program
  .name('cocpit')
  .description('Cocpit CLI — scaffold, run, and deploy your tool cockpit')
  .version('0.0.0');

program.addCommand(initCommand);
program.addCommand(addRouteCommand);
program.addCommand(devCommand);
program.addCommand(deployCommand);

program.parse();
