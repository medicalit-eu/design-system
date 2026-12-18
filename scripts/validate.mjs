#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { validate, meta } from './token-model.mjs'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const args = process.argv.slice(2)
try {
  if (args.length < 1 || args.length > 2)
    throw new Error('Usage: ng-sos-validate app.tokens.json [tenant.tokens.json]')
  const core = read(new URL('../tokens/ng-sos.tokens.json', import.meta.url))
  validate(core, ...args.map(read))
  console.log('Valid against NG-SOS core ' + meta(core).version)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
