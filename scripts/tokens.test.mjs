import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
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
  for (const { id, color } of roles) {
    assert.equal(declarations['--ng-' + id], 'var(--ng-color-' + color + ')')
    assert.ok(colors.some((c) => c.id === color))
  }
})

test('semantic text, action and focus pairs meet AA thresholds without rounding', () => {
  const role = (id) => colors.find((c) => c.id === roles.find((r) => r.id === id).color)
  const check = (a, b, min) => assert.ok(contrast(role(a), role(b)) >= min, a + ' on ' + b)
  for (const bg of ['surface', 'surface-subtle']) {
    for (const text of ['text', 'accent', 'accent-hover', 'status-info', 'status-error']) check(text, bg, 4.5)
    check('focus', bg, 3)
  }
  check('on-accent', 'accent', 4.5)
  check('on-accent', 'accent-hover', 4.5)
})

test('Portal tenant colors stay scoped and support white text', () => {
  for (const id of ['bar', 'action']) {
    const { hex, components } = source.app[id].$value
    assert.equal(declarations['--ng-app-' + id], hex)
    const rgb = components.map((c) => Math.round(c * 255))
    assert.ok(
      contrast(
        { rgb },
        colors.find((c) => c.id === 'white'),
      ) >= 4.5,
    )
  }
})
