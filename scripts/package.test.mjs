import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { stagePackage } from './package.mjs'

const read = (file) => readFileSync(file, 'utf8')
const expected = [
  'package.json',
  'README.md',
  'LICENSE',
  '_bootstrap.scss',
  'shadcn.css',
  'shadcn-components.css',
  'tokens/app-dark.tokens.json',
  'tokens/ng-sos.tokens.json',
  'tokens/app.tokens.json',
  'scripts/token-model.mjs',
  'scripts/token-model.d.mts',
  'scripts/validate.mjs',
  ...['app', 'tokens'].flatMap((name) => [
    '_' + name + '.scss',
    ...['css', 'json', 'ts', 'js', 'd.ts', 'cjs', 'd.cts'].map((ext) => name + '.' + ext),
  ]),
]

test('the isolated token tarball installs offline with both module formats, types and validator', (t) => {
  const parent = mkdtempSync(join(tmpdir(), 'ng-sos-tokens-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  const stage = join(parent, 'package')
  const cwd = join(parent, 'consumer')
  mkdirSync(cwd)
  const write = (file, value) => writeFileSync(join(cwd, file), value)
  const run = (bin, ...args) => execFileSync(bin, args, { cwd, encoding: 'utf8' })
  stagePackage(stage)
  writeFileSync(join(stage, 'unrelated.txt'), 'Must be excluded')
  const [pack] = JSON.parse(run('npm', 'pack', '--json', '--ignore-scripts', '--offline', stage))
  const version = JSON.parse(read('tokens/ng-sos.tokens.json')).$extensions['dev.ng-sos'].version
  assert.equal(pack.name, '@ng-sos/design-tokens')
  assert.equal(pack.version, version)
  assert.deepEqual(pack.files.map((file) => file.path).sort(), expected.sort())

  write('package.json', '{"private":true}')
  run('npm', 'install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', './' + pack.filename)
  const installed = join(cwd, 'node_modules', pack.name)
  for (const file of expected) assert.equal(read(join(installed, file)), read(join(stage, file)), file)

  write(
    'smoke.mjs',
    `
    import assert from 'node:assert/strict'
    import { createRequire } from 'node:module'
    import { tokens } from '@ng-sos/design-tokens'
    import { app } from '@ng-sos/design-tokens/app'
    import { validate } from '@ng-sos/design-tokens/validate'
    const require = createRequire(import.meta.url)
    const core = require('@ng-sos/design-tokens/ng-sos.tokens.json')
    const result = validate(core, {
      $extensions: { 'dev.ng-sos': { namespace: 'example' } },
      example: { submit: { $type: 'color', $value: '{app.action}' } }
    })
    assert.equal(result.values.get('example.submit'), app.action)
    assert.equal(result.permissions.get('color.maroon'), 'none')
    assert.deepEqual(require('@ng-sos/design-tokens').tokens, tokens)
    assert.deepEqual(require('@ng-sos/design-tokens/app').app, app)
    assert.deepEqual(require('@ng-sos/design-tokens/tokens.json'), tokens)
    assert.deepEqual(require('@ng-sos/design-tokens/app.json'), app)
    assert.equal(tokens['app.action'], app.action)
    assert.ok(app.action)
    for (const path of ['ng-sos.tokens.json','app.tokens.json','app-dark.tokens.json','shadcn.css','shadcn-components.css','tokens.css','app.css','tokens.scss','app.scss','bootstrap.scss']) {
      require.resolve('@ng-sos/design-tokens/' + path)
    }
  `,
  )
  run(process.execPath, 'smoke.mjs')
  const consumer = `
    import { tokens, type Tokens } from '@ng-sos/design-tokens'
    import { app, type App } from '@ng-sos/design-tokens/app'
    const action: App['action'] = tokens['app.action']
    const height: Tokens['app.control-height'] = app['control-height']
    const size: number = height.value
  `
  write(
    'consumer.mts',
    consumer +
      `
    import { validate } from '@ng-sos/design-tokens/validate'
    const values: Map<string, unknown> = validate({}).values
  `,
  )
  write('consumer.cts', consumer)
  run(
    process.execPath,
    resolve('node_modules/typescript/bin/tsc'),
    '--strict',
    '--module',
    'nodenext',
    '--noEmit',
    'consumer.mts',
    'consumer.cts',
  )

  const cli = join(cwd, 'node_modules/.bin/ng-sos-validate')
  write('app.json', '{"app":{"action":{"$value":"{palette.slate}"}}}')
  write('tenant.json', '{"app":{"header":{"$value":"{palette.slate}"}}}')
  assert.ok(run(cli, 'app.json', 'tenant.json').includes(version))
  write('invalid.json', '{"color":{"maroon":{"$value":"{palette.slate}"}}}')
  const rejected = spawnSync(cli, ['invalid.json'], { cwd, encoding: 'utf8' })
  assert.equal(rejected.status, 1)
  assert.match(rejected.stderr, /cannot override color\.maroon/)
})
