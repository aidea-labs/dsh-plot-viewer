#!/usr/bin/env node

import { Command } from 'commander'
import packageInfo from '../package.json' with { type: 'json' }

const program = new Command()
  .name(packageInfo.name)
  .description(packageInfo.description)
  .version(packageInfo.version, '-v, --version')

program.action(() => program.outputHelp())
program.parse()
