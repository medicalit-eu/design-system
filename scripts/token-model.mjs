import assert from 'node:assert/strict'

export const meta = (node) => node.$extensions?.['dev.ng-sos'] ?? {}
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function leaves(document) {
  const result = new Map()
  function visit(group, prefix, type) {
    assert(isObject(group), 'Expected a group at ' + prefix)
    for (const [key, token] of Object.entries(group)) {
      if (['$type', '$extensions', '$description'].includes(key)) continue
      const path = prefix + key
      assert(/^[a-z0-9][a-z0-9-]*$/.test(key) && isObject(token), 'Invalid token ' + path)
      const kind = token.$type ?? type
      if (Object.hasOwn(token, '$value')) {
        assert(
          Object.keys(token).every((k) => ['$type', '$value', '$description', '$extensions'].includes(k)),
          'Unexpected child of ' + path,
        )
        result.set(path, { type: kind, token })
      } else visit(token, path + '.', kind)
    }
  }
  visit(document, '', document.$type)
  return result
}

export function hex(value) {
  assert(isObject(value) && value.colorSpace === 'srgb' && (value.alpha ?? 1) === 1, 'Expected opaque sRGB')
  const channels = value.components
  assert(
    Array.isArray(channels) &&
      channels.length === 3 &&
      channels.every((c) => Number.isFinite(c) && c >= 0 && c <= 1),
    'Invalid sRGB components',
  )
  const result =
    '#' +
    channels
      .map((c) =>
        Math.round(c * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  if (value.hex !== undefined) assert.equal(result, value.hex.toUpperCase(), 'Inconsistent sRGB and hex')
  return result
}

function checkValue(type, value, path, resolve) {
  const valid = (test) => assert(test, 'Invalid ' + type + ' at ' + path)
  switch (type) {
    case 'color':
      return hex(value)
    case 'gradient':
      valid(Array.isArray(value) && value.length >= 2)
      return value.map(({ color, position }) => {
        valid(Number.isFinite(position) && position >= 0 && position <= 1)
        return { color: resolve(color, 'color', path), position }
      })
    case 'fontFamily':
      valid(
        [value].flat().length &&
          [value]
            .flat()
            .every((name) => typeof name === 'string' && /^[\p{L}\p{N} -]+$/u.test(name) && name.trim()),
      )
      return value
    case 'fontWeight':
      valid(Number.isFinite(value) && value >= 1 && value <= 1000)
      return value
    case 'dimension':
      valid(
        isObject(value) &&
          Number.isFinite(value.value) &&
          value.value >= 0 &&
          ['px', 'rem'].includes(value.unit),
      )
      return value
    default:
      throw new Error('Unsupported or missing type at ' + path)
  }
}

function resolveAll(entries) {
  const resolved = new Map()
  const stack = new Set()
  function resolve(value, type, path) {
    const ref = typeof value === 'string' && /^\{([^{}]+)\}$/.exec(value)
    if (!ref) return checkValue(type, value, path, resolve)
    const target = ref[1]
    assert(entries.has(target), 'Unknown token ' + target + ' referenced by ' + path)
    assert.equal(entries.get(target).type, type, 'Type mismatch at ' + path)
    return read(target)
  }
  function read(path) {
    if (resolved.has(path)) return resolved.get(path)
    assert(!stack.has(path), 'Circular reference at ' + path)
    stack.add(path)
    const { type, token } = entries.get(path)
    const value = resolve(token.$value, type, path)
    stack.delete(path)
    resolved.set(path, value)
    return value
  }
  for (const path of entries.keys()) read(path)
  return resolved
}

const luminance = (hex) => {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const v = parseInt(channel, 16) / 255
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(values) {
  const checks = []
  function pair(fg, bg, min = 4.5) {
    const a = luminance(values.get(fg)),
      b = luminance(values.get(bg))
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    checks.push({ foreground: fg, background: bg, ratio, minimum: min })
    assert(
      ratio >= min,
      'Contrast below ' + min + ':1 for ' + fg + ' on ' + bg + ' (' + ratio.toFixed(3) + ':1)',
    )
  }
  const actionStates = ['', '-hover', '-pressed']
  const reserved = new Set([
    values.get('color.primary-red'),
    values.get('color.dark-red'),
    ...actionStates.map((suffix) => values.get('app.danger' + suffix)),
  ])
  for (const suffix of actionStates) {
    pair('app.on-action', 'app.action' + suffix)
    if (suffix) pair('app.on-danger', 'app.danger' + suffix)
    assert(
      !reserved.has(values.get('app.action' + suffix)),
      'Primary and destructive actions must be distinct',
    )
  }
  for (const surface of ['surface', 'surface-subtle']) {
    for (const text of ['text', 'accent', 'accent-hover', 'status-info', 'status-error'])
      pair('role.' + text, 'role.' + surface)
    pair('role.focus', 'role.' + surface, 3)
  }
  for (const surface of ['surface', 'surface-subtle', 'canvas', 'navigation', 'hover', 'selected']) {
    for (const text of ['text', 'muted', 'action-text']) {
      const secondaryLabel = text === 'muted' && surface === 'surface-subtle'
      pair('app.' + text, 'app.' + surface, secondaryLabel ? 7 : 4.5)
    }
    for (const control of ['focus', 'control', 'action-border']) pair('app.' + control, 'app.' + surface, 3)
  }
  for (const surface of ['surface', 'surface-subtle', 'canvas']) {
    for (const state of ['success', 'warning', 'info', 'danger'])
      pair('app.' + state + '-text', 'app.' + surface)
  }
  for (const suffix of ['', '-hover']) pair('role.on-accent', 'role.accent' + suffix)
  for (const color of ['teal', 'violet', 'amber']) pair('app.on-avatar', 'app.avatar-' + color)
  pair('app.badge-text', 'app.surface-subtle', 7)
  pair('app.text', 'app.danger-subtle')
  pair('app.on-header', 'app.header')
  for (const state of ['success', 'warning', 'info', 'danger']) {
    pair('app.on-' + state, 'app.' + state)
    pair('app.badge-text', 'app.badge-' + state, 7)
    pair('app.' + state + '-text', 'app.badge-' + state, 3)
    pair('app.' + state + '-text', 'app.' + state + '-subtle', 7)
  }
  return checks
}

// The authority always comes from the core, never from an overlay.
export function validate(core, app, tenant) {
  const entries = leaves(core)
  const permissions = new Map()
  for (const [path, { token }] of entries) {
    const { override } = meta(token)
    assert(['none', 'app', 'tenant'].includes(override), 'Invalid override at ' + path)
    permissions.set(path, override)
  }
  let checks
  function check() {
    const values = resolveAll(entries)
    checks = contrast(values)
    return values
  }
  let values = check()
  for (const [layer, doc] of [
    ['app', app],
    ['tenant', tenant],
  ]) {
    if (doc === undefined) continue
    const { namespace, coreVersion } = meta(doc)
    if (coreVersion !== undefined) assert.equal(coreVersion, meta(core).version, 'Core version mismatch')
    if (namespace !== undefined) {
      assert(
        layer === 'app' && /^[a-z][a-z0-9-]*$/.test(namespace) && !Object.hasOwn(core, namespace),
        'Invalid app namespace',
      )
    }
    const changes = leaves(doc)
    for (const [path, entry] of changes) {
      const permission = permissions.get(path)
      if (permission === undefined) {
        assert(
          layer === 'app' && namespace && path.startsWith(namespace + '.'),
          'Unknown token or namespace ' + path,
        )
      } else {
        assert(
          permission === 'tenant' || (layer === 'app' && permission === 'app'),
          layer + ' cannot override ' + path,
        )
        const type = entries.get(path).type
        if (entry.type === undefined) entry.type = type
        assert.equal(entry.type, type, 'Type mismatch at ' + path)
      }
      entries.set(path, entry)
    }
    values = check()
  }
  return { entries, values, permissions, checks }
}
