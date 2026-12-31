import assert from 'node:assert/strict'
import { chmodSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'

const source = 'packages/design-tokens'
const generated = 'src/generated'
const read = (file) => readFileSync(file, 'utf8')

export function stagePackage(target) {
  const manifest = JSON.parse(read(source + '/package.template.json'))
  const version = JSON.parse(read('tokens/ng-sos.tokens.json')).$extensions['dev.ng-sos'].version
  assert.equal(
    version,
    JSON.parse(read(generated + '/catalog.json')).version,
    'Regenerate tokens before packing',
  )
  const files = []
  const write = (name, value) => {
    files.push(name)
    writeFileSync(join(target, name), value)
  }
  const copy = (from, name) => {
    files.push(name)
    copyFileSync(from, join(target, name))
  }
  for (const dir of ['scripts', 'tokens']) mkdirSync(join(target, dir), { recursive: true })
  for (const file of ['LICENSE', 'README.md', '_bootstrap.scss', 'shadcn.css', 'shadcn-components.css'])
    copy(join(source, file), file)
  copy('tokens/app-dark.tokens.json', 'tokens/app-dark.tokens.json')
  for (const file of ['scripts/validate.mjs', 'scripts/token-model.mjs', 'tokens/ng-sos.tokens.json']) {
    copy(file, file)
  }
  copy(source + '/token-model.d.mts', 'scripts/token-model.d.mts')
  chmodSync(join(target, 'scripts/validate.mjs'), 0o755)
  copy(generated + '/app.tokens.json', 'tokens/app.tokens.json')

  for (const entry of ['tokens', 'app']) {
    for (const name of [entry + '.css', '_' + entry + '.scss', entry + '.json', entry + '.ts']) {
      copy(join(generated, name), name)
    }
    const input = read(join(generated, entry + '.ts'))
    const scriptTarget = ts.ScriptTarget.ES2020
    const types = ts.transpileDeclaration(input, {
      compilerOptions: { target: scriptTarget, declaration: true },
    })
    assert.deepEqual(types.diagnostics, [])
    write(entry + '.d.ts', types.outputText)
    write(entry + '.d.cts', types.outputText)
    for (const [ext, module] of [
      ['.js', ts.ModuleKind.ES2020],
      ['.cjs', ts.ModuleKind.CommonJS],
    ]) {
      write(
        entry + ext,
        ts.transpileModule(input, { compilerOptions: { target: scriptTarget, module } }).outputText,
      )
    }
  }

  writeFileSync(join(target, 'package.json'), JSON.stringify({ ...manifest, version, files }, null, 2) + '\n')
}

if (import.meta.main) stagePackage('output/design-tokens')
