#!/usr/bin/env node

import { Command } from 'commander'
import packageInfo from '../package.json' with { type: 'json' }
import { doctor } from './doctor/index.js'

const program = new Command()
  .name(packageInfo.name)
  .description(packageInfo.description)
  .version(packageInfo.version, '-v, --version')

program.action(() => program.outputHelp())

program.command('doctor')
  .description('Check plotting runtimes in the current shell')
  .action(doctor)

program.parse()
