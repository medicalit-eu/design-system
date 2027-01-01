import { createHash } from 'node:crypto'
import { meta, validate } from './token-model.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { contrast } from '../src/data/contrast.mjs'

const read = (file) => readFileSync(file, 'utf8')
const source = JSON.parse(read('tokens/ng-sos.tokens.json'))
const { colors, roles, version, declarations } = JSON.parse(read('src/generated/catalog.json'))
const publicDir = 'public/tokens/v' + version + '/'

test('all released primitives and roles round-trip through the public tokens and CSS', () => {
  const css = read(publicDir + 'tokens.css')
  assert.equal(css, read('src/generated/tokens.css'))
  assert.deepEqual(JSON.parse(read(publicDir + 'ng-sos.tokens.json')), source)
  assert.equal(colors.length, 10, 'Review foundation coverage when the manual changes')
  for (const color of colors) {
    assert.equal(color.status, 'Approved')
    assert.ok([9, 10].includes(color.page))
    assert.equal(color.cmyk.length, 4)
    assert.ok(color.cmyk.every((v) => Number.isInteger(v) && v >= 0 && v <= 100))
    assert.ok(css.includes('--ng-color-' + color.id + ': ' + color.hex + ';'))
  }
  for (const { id, target, hex } of roles) {
    assert.equal(declarations['--ng-' + id], 'var(--' + target + ')')
    assert.equal(hex, validate(source).values.get('role.' + id))
  }
})

test('semantic text, action and focus pairs meet AA thresholds without rounding', () => {
  const role = (id) => ({
    rgb: roles
      .find((r) => r.id === id)
      .hex.slice(1)
      .match(/../g)
      .map((c) => parseInt(c, 16)),
  })
  const check = (a, b, min) => assert.ok(contrast(role(a), role(b)) >= min, a + ' on ' + b)
  for (const bg of ['surface', 'surface-subtle']) {
    for (const text of ['text', 'accent', 'accent-hover', 'status-info', 'status-error']) check(text, bg, 4.5)
    check('focus', bg, 3)
  }
  check('on-accent', 'accent', 4.5)
  check('on-accent', 'accent-hover', 4.5)
})

test('the 1.2.0 release remains byte identical and manual colors only add override metadata', () => {
  const sha = {
    'tokens.css': 'd57a91b0897b5a5b5a2a2b261752f7785da7dbbcb00102d7b03e2498b348355e',
    'ng-sos.tokens.json': 'f83500b8e81684416488e794f032075f8beb8159c1ff9d60dc60651505b29e4e',
  }
  for (const [name, hash] of Object.entries(sha)) {
    for (const dir of ['tokens/releases', 'public/tokens'])
      assert.equal(
        createHash('sha256')
          .update(read(dir + '/v1.2.0/' + name))
          .digest('hex'),
        hash,
      )
  }
  const manual = structuredClone(source.color)
  for (const [name, token] of Object.entries(manual)) if (!name.startsWith('$')) delete meta(token).override
  assert.deepEqual(manual, JSON.parse(read('tokens/releases/v1.2.0/ng-sos.tokens.json')).color)
})

test('the published brand type stacks and 1.3.0 downloads remain available', () => {
  for (const [family, stack] of Object.entries({
    sans: '"NG-SOS Sans", Arial, sans-serif',
    signal: '"NG-SOS Signal", var(--ng-font-sans)',
    compact: '"NG-SOS Compact", var(--ng-font-sans)',
    mono: '"Space Mono", ui-monospace, monospace',
  }))
    assert.equal(declarations['--ng-font-' + family], stack)
  for (const [name, hash] of Object.entries({
    'tokens.css': 'b344b3060693f85ad05c59e9c91972a06e0a7727838699826aa0e021b4b3ca7f',
    'ng-sos.tokens.json': '8cc24e11bf115705f8946b98224883936364da961b0418e727fd82b9946b9ea9',
  })) {
    for (const dir of ['tokens/releases', 'public/tokens']) {
      const file = read(dir + '/v1.3.0/' + name)
      assert.equal(createHash('sha256').update(file).digest('hex'), hash)
    }
  }
})

const app = JSON.parse(read('tokens/examples/app.tokens.json'))
const tenant = JSON.parse(read('tokens/examples/tenant.tokens.json'))
const color = (value) => ({ $value: value })
const change = (props) => ({ app: props })

test('every leaf declares its boundary, including the two header roles', () => {
  const { permissions, values, entries } = validate(source, app, tenant)
  assert.deepEqual(
    [...permissions].filter(([, p]) => p === 'tenant').map(([key]) => key),
    ['app.header', 'app.on-header'],
  )
  assert.equal(values.get('app.header'), '#50000D')
  assert.equal(values.get('example.padding').value, 12)
  const missing = structuredClone(source)
  delete meta(missing.space[1]).override
  assert.throws(() => validate(missing), /Invalid override/)
  for (const [path, permission] of permissions) {
    if (!path.startsWith('app.')) assert.equal(permission, 'none', path)
    if (path.startsWith('app.') || path.startsWith('palette.'))
      assert.equal(meta(entries.get(path).token).status, 'Proposed')
  }
})

test('app and tenant overlays cannot change the core permissions or shadow primitives', () => {
  assert.throws(
    () =>
      validate(source, {
        color: { maroon: { ...color('{color.white}'), $extensions: { 'dev.ng-sos': { override: 'app' } } } },
      }),
    /cannot override color.maroon/,
  )
  assert.throws(
    () => validate(source, app, change({ action: color('{color.white}') })),
    /cannot override app.action/,
  )
  assert.throws(
    () => validate(source, change({ focus: color('{palette.white}') })),
    /cannot override app.focus/,
  )
  assert.throws(() => validate(source, change({ typo: color('{palette.white}') })), /Unknown token/)
  assert.throws(() => validate(source, change({ action: color('{palette.missing}') })), /Unknown token/)
  assert.throws(() => validate(source, change({ action: color('{space.1}') })), /Type mismatch/)
  assert.throws(
    () =>
      validate(
        source,
        change({ action: color('{app.action-hover}'), 'action-hover': color('{app.action}') }),
      ),
    /Circular/,
  )
  assert.throws(
    () => validate(source, { ...app, $extensions: { 'dev.ng-sos': { namespace: 'color' } } }),
    /Invalid app namespace/,
  )
  assert.throws(() => validate(source, { 'color.maroon': color('{color.white}') }), /Invalid token/)
})

test('test resolved values and hover at 4.5:1, focus and control boundaries at 3:1', () => {
  for (const id of ['text', 'control', 'action-hover', 'action-text', 'action-border', 'success-text']) {
    assert.throws(() => validate(source, change({ [id]: color('{palette.gray-300}') })), /Contrast below/)
  }
  assert.throws(() => validate(source, app, change({ header: color('{palette.white}') })), /Contrast below/)
  assert.throws(() => validate(source, change({ 'on-danger': color('{palette.black}') })), /4.5:1/)
  const broken = structuredClone(source)
  broken.app.focus.$value = '{palette.gray-300}'
  assert.throws(() => validate(broken), /3:1 for app.focus/)
  assert.throws(
    () => validate(source, change({ text: color({ ...source.palette.black.$value, alpha: 0.1 }) })),
    /opaque/,
  )
})

test('the standalone app formats expose the same resolved roles and no demo dimensions', () => {
  const resolved = JSON.parse(read(publicDir + 'tokens.json'))
  const application = JSON.parse(read(publicDir + 'app.json'))
  assert.equal(application.action, '#384951')
  assert.doesNotMatch(read(publicDir + 'app.tokens.json'), /"\{[a-z]+\./)
  assert.deepEqual(application.font, ['NG-SOS Sans', 'Arial', 'sans-serif'])
  assert.equal(application['button-height'].value, 34)
  assert.equal(application['control-height'].value, 34)
  assert.equal(application['regular-button-height'].value, 42)
  assert.equal(application['regular-control-height'].value, 42)
  for (const id of ['gap', 'inset', 'spacer']) {
    assert.deepEqual(application[id], application['compact-' + id])
  }
  for (const [k, v] of Object.entries(application)) assert.deepEqual(v, resolved['app.' + k])
  for (const name of ['app.css', '_app.scss', 'app.json', 'app.ts']) {
    const file = read(publicDir + name)
    assert.match(file, /#384951/)
    assert.match(file, /#D82F36/)
    assert.doesNotMatch(file, /#50000D|row-height|var\(--ng-color/)
  }
  assert.match(read('src/generated/tenant.css'), /\.sample-tenant[\s\S]*--ng-app-header: #50000D/)
})

test('both app appearances keep identity, navigation and actions separate', () => {
  const dark = JSON.parse(read('tokens/app-dark.tokens.json'))
  const css = read(publicDir + 'app.css')
  const night = validate(source, dark)
  assert.deepEqual(JSON.parse(read(publicDir + 'app-dark.tokens.json')), dark)
  for (const id of Object.keys(dark.app)) {
    const declaration = '--ng-app-' + id + ': ' + night.values.get('app.' + id) + ';'
    assert.ok(css.split('[data-ng-theme="dark"] {')[1].split('}')[0].includes(declaration))
  }
  for (const overlay of [undefined, dark]) {
    const { values } = validate(source, overlay)
    const role = (id) => values.get('app.' + id)
    assert.equal(role('header'), '#D82F36')
    assert.equal(role('action'), values.get('palette.slate'))
    assert.equal(role('on-action'), '#FFFFFF')
    assert.notEqual(role('header'), role('navigation'))
    assert.notEqual(role('selected'), role('hover'))
    assert.notEqual(role('action'), values.get('role.accent'))
    assert.notEqual(role('action'), role('danger'))
    assert.deepEqual(
      ['badge', 'segment', 'field', 'button', 'card', 'panel', 'modal'].map(
        (kind) => role(kind + '-radius').value,
      ),
      [4, 5, 7, 7, 10, 12, 14],
    )
    validate(source, overlay, tenant)
  }
  assert.throws(() => validate(source, change({ action: color('{app.danger}') })), /must be distinct/)
  assert.throws(
    () => validate(source, change({ 'action-hover': color('{color.dark-red}') })),
    /must be distinct/,
  )
  assert.throws(
    () => validate(source, change({ 'danger-hover': color('{palette.white}') })),
    /Contrast below/,
  )
  assert.throws(() => validate(source, change({ selected: color('{palette.gray-700}') })), /Contrast below/)
})

test('released files stay available to pinned consumers', () => {
  for (const suffix of ['app', 'tokens']) {
    for (const name of [
      suffix + '.css',
      '_' + suffix + '.scss',
      suffix + '.json',
      suffix + '.ts',
      suffix === 'app' ? 'app.tokens.json' : 'ng-sos.tokens.json',
    ]) {
      const file = 'v2.0.0/' + name
      assert.equal(read('public/tokens/' + file), read('tokens/releases/' + file))
    }
  }
  assert.match(read('public/tokens/v2.0.0/app.css'), /--ng-app-button-radius: 3px;/)
  for (const name of ['app.css', 'tokens.css', 'shadcn.css', 'app-dark.tokens.json', 'ng-sos.tokens.json'])
    assert.equal(read('public/tokens/v2.1.0/' + name), read('tokens/releases/v2.1.0/' + name))
  assert.match(read('public/tokens/v2.1.0/app.css'), /--ng-app-regular-gap: 8px;/)
  for (const name of [
    'app.css',
    'tokens.css',
    'shadcn.css',
    'shadcn-components.css',
    'app-dark.tokens.json',
    'ng-sos.tokens.json',
  ])
    assert.equal(read('public/tokens/v2.2.0/' + name), read('tokens/releases/v2.2.0/' + name))
  assert.doesNotMatch(read('public/tokens/v2.2.0/shadcn-components.css'), /safe-area/)
  for (const name of readdirSync(new URL('../tokens/releases/v2.3.0/', import.meta.url)))
    assert.equal(read('public/tokens/v2.3.0/' + name), read('tokens/releases/v2.3.0/' + name))
  assert.doesNotMatch(read('public/tokens/v2.3.0/shadcn-components.css'), /@utility struck/)
})

test('badges and alerts enforce enhanced contrast and compact mode only changes spacing and minimum heights', () => {
  const prior = { colorSpace: 'srgb', components: [17, 99, 68].map((n) => n / 255), hex: '#116344' }
  assert.throws(() => validate(source, change({ 'success-text': color(prior) })), /7:1 for app.success-text/)
  assert.throws(() => validate(source, change({ 'badge-text': color(prior) })), /7:1 for app.badge-text/)
  for (const state of ['info', 'success', 'warning', 'danger']) {
    assert.throws(
      () => validate(source, change({ ['badge-' + state]: color('{app.badge-text}') })),
      /7:1 for app.badge-text on app.badge-/,
    )
  }
  for (const output of ['app.css', 'tokens.css']) {
    const file = read(publicDir + output)
    const regular = file.split('[data-ng-density="regular"] {')[1].split('}')[0]
    const css = file.split('[data-ng-density="compact"] {')[1].split('}')[0]
    assert.equal(css.match(/--ng-app-[\w-]+:/g)?.length, 7)
    for (const id of ['control-height', 'button-height', 'gap', 'inset', 'spacer', 'section', 'step']) {
      assert.ok(regular.includes('--ng-app-' + id + ': var(--ng-app-regular-' + id + ');'))
      const role = id.endsWith('height') ? 'height' : id
      assert.ok(css.includes('--ng-app-' + id + ': var(--ng-app-compact-' + role + ');'))
    }
  }
})

test('regular mode is clearly airier, not only taller', () => {
  const { values } = validate(source)
  const size = (id) => values.get('app.' + id).value
  for (const id of ['gap', 'inset', 'spacer', 'section'])
    assert.ok(size('regular-' + id) >= 1.6 * size('compact-' + id), id)
  assert.ok(size('regular-step') >= 1.25 * size('compact-step'))
})

test('no text is smaller than 14 px, or 16 px on a phone', () => {
  const { values } = validate(source)
  for (const id of ['meta-size', 'label-size', 'body-size', 'title-size', 'heading-size']) {
    const { value, unit } = values.get('app.' + id)
    assert.ok(unit === 'rem' && value >= 0.875, id)
  }
  assert.deepEqual(values.get('app.touch-text-size'), { value: 1, unit: 'rem' })
  const phone = read(publicDir + 'app.css')
    .split('@media (max-width: 47.99rem) {')[1]
    .split('\n}\n')[0]
  for (const id of ['meta-size', 'label-size', 'body-size'])
    assert.ok(phone.includes('--ng-app-' + id + ': var(--ng-app-touch-text-size);'), id)
})

test('one place reads the edges of the display and the guide names every utility for them', () => {
  const css = read(publicDir + 'shadcn-components.css')
  for (const side of ['top', 'right', 'bottom', 'left'])
    assert.ok(css.includes(`--safe-${side}: env(safe-area-inset-${side}, 0px);`), side)
  // One place reads the edges, so an application can simulate them in its tests.
  assert.equal(css.match(/env\(safe-area-inset-/g).length, 4)
  const guide = read('packages/design-tokens/README.md')
  for (const name of [
    ...['pt-safe-*', 'pb-safe-*', 'px-safe-*', '-mb-safe-*', 'p-safe'],
    ...['h-safe-*', 'max-h-safe-*', 'bottom-safe-*', 'on-header'],
  ]) {
    assert.ok(css.includes('@utility ' + name + ' {'), name)
    assert.ok(guide.includes('`' + name.replace('*', '4') + '`'), name)
  }
})

test('the look of deferred actions needs no animation and the guide names every utility for it', () => {
  const css = read(publicDir + 'shadcn-components.css')
  const guide = read('packages/design-tokens/README.md')
  for (const name of ['struck', 'rises', 'countdown']) {
    const utility = css.split('@utility ' + name + ' {')[1].split('\n}\n')[0]
    assert.ok(!utility.split('@media (prefers-reduced-motion: no-preference)')[0].includes('animation'), name)
    assert.ok(guide.includes('| `' + name + '` |'), name)
  }
})

test('the shadcn/ui files use only roles that the app theme has', () => {
  const theme = read(publicDir + 'app.css')
  for (const file of ['shadcn.css', 'shadcn-components.css']) {
    const used = new Set(read(publicDir + file).match(/var\(--ng-app-[a-z0-9-]+/g))
    assert.ok(used.size > 20, file)
    for (const role of used) assert.ok(theme.includes(role.slice(4) + ':'), role.slice(4) + ' in ' + file)
  }
})
