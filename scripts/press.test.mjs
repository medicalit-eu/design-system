import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { buildPress } from './press.mjs'

// Entirely synthetic. Never read or copy actual brand assets in these tests.
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="20" viewBox="0 0 80 20"><circle cx="40" cy="10" r="7" fill="#222"/></svg>'
const pdf = '%PDF-1.6\n% synthetic bytes for pass-through verification\n%%EOF'
const approval = {
  status: 'Approved',
  reference: 'TEST',
  publicRedistribution: true,
  terms: 'For test use only.',
}
const hash = (data) => createHash('sha256').update(data).digest('hex')

async function setup(t) {
  const root = await mkdtemp(join(tmpdir(), 'press-test-'))
  t.after(() => rm(root, { force: true, recursive: true }))
  const source = join(root, 'assets/press')
  await mkdir(source, { recursive: true })
  const logo = { id: 'dot-on-light', label: 'Dot', usage: 'Test fixture', sha256: null, clearance: null }
  const manual = { sha256: hash(pdf), clearance: null }
  const manifest = { version: '2.0', logos: [logo], manual }
  return {
    source,
    manifest,
    logo,
    manual,
    read: (file) => readFile(join(root, 'public', file)),
    async allowLogo(bytes = svg) {
      logo.clearance = { ...approval, pngExport: true }
      logo.sha256 = hash(bytes)
      await writeFile(join(source, 'ng-sos-dot-on-light.svg'), bytes)
    },
    async build() {
      await writeFile(join(source, 'manifest.json'), JSON.stringify(manifest))
      return buildPress(root, 'https://example.org/preview')
    },
  }
}

test('uncleared files stay out and the guide works on a project path', async (t) => {
  const { build, read, source } = await setup(t)
  const data = await build()
  assert.equal(data.manual, null)
  assert.equal(data.zip, null)
  assert.deepEqual(data.logos, [])
  const guide = (await read(data.readme)).toString()
  assert.match(guide, /pending clearance/)
  assert.ok(guide.includes('https://example.org/preview/foundations/logo/'))
  await writeFile(join(source, 'pending.svg'), svg)
  await assert.rejects(build(), /Uncleared source/)
})

test('verified vectors pass through, PNGs have transparency and ZIP contents match', async (t) => {
  const { allowLogo, build, read, logo, manual, source } = await setup(t)
  await allowLogo()
  const data = await build()
  assert.equal(data.manual, null)
  const [asset] = data.logos
  assert.equal((await read(asset.svg)).toString(), svg)
  const png = await read(asset.png)
  const { width, height, hasAlpha } = await sharp(png).metadata()
  assert.deepEqual([width, height, hasAlpha], [1600, 400, true])
  const { min, max } = (await sharp(png).stats()).channels[3]
  assert.deepEqual([min, max], [0, 255])
  const zip = unzipSync(await read(data.zip))
  assert.deepEqual(Object.keys(zip).sort(), [
    'README.txt',
    'ng-sos-dot-on-light.png',
    'ng-sos-dot-on-light.svg',
  ])
  assert.deepEqual(Buffer.from(zip['ng-sos-dot-on-light.png']), png)
  assert.equal(Buffer.from(zip['ng-sos-dot-on-light.svg']).toString(), svg)
  assert.deepEqual(Buffer.from(zip['README.txt']), await read(data.readme))
  assert.match((await read(data.readme)).toString(), /For test use only/)

  // A release can revoke a logo while allowing only the manual.
  logo.clearance = null
  await rm(join(source, 'ng-sos-dot-on-light.svg'))
  manual.clearance = approval
  await writeFile(join(source, 'ng-sos-manual-v2.0.pdf'), pdf)
  const updated = await build()
  assert.equal(updated.zip, null)
  assert.equal((await read(updated.manual)).toString(), pdf)
  assert.equal(updated.manualTerms, approval.terms)
  for (const file of [data.zip, asset.png, asset.svg]) await assert.rejects(read(file), /ENOENT/)
  manual.sha256 = hash('another file')
  await assert.rejects(build(), /SHA-256/)
  await assert.rejects(read(updated.manual), /ENOENT/)
})

test('a new logo release keeps the manual URL and refreshes both earlier kits', async (t) => {
  const { allowLogo, build, read, logo, manual, manifest, source } = await setup(t)
  await allowLogo()
  manual.version = '2.0'
  manual.clearance = approval
  await writeFile(join(source, 'ng-sos-manual-v2.0.pdf'), pdf)
  const first = await build()
  manifest.version = '2.1'
  const previous = await build()

  manifest.version = '2.2'
  const replacement = svg.replace('#222', '#777')
  await allowLogo(replacement)
  const current = await build()
  assert.equal(current.zip, 'downloads/press/v2.2/ng-sos-press-kit-v2.2.zip')
  assert.equal(current.manualVersion, '2.0')
  assert.equal(current.manual, previous.manual)
  assert.equal((await read(current.manual)).toString(), pdf)
  await assert.rejects(read('downloads/press/v2.2/ng-sos-manual-v2.2.pdf'), /ENOENT/)
  assert.equal((await read(current.logos[0].svg)).toString(), replacement)
  for (const legacy of [first, previous]) {
    for (const key of ['readme', 'zip']) assert.deepEqual(await read(legacy[key]), await read(current[key]))
    for (const key of ['svg', 'png']) {
      assert.deepEqual(await read(legacy.logos[0][key]), await read(current.logos[0][key]))
    }
  }

  logo.clearance = null
  await rm(join(source, 'ng-sos-dot-on-light.svg'))
  await build()
  for (const release of [first, previous, current]) {
    for (const file of [release.zip, release.logos[0].svg, release.logos[0].png]) {
      await assert.rejects(read(file), /ENOENT/)
    }
  }
})

test('press and manual versions must be version numbers', async (t) => {
  const { build, manual, manifest } = await setup(t)
  manual.version = '../manual'
  await assert.rejects(build(), /Invalid press release version/)
  manual.version = '2.0'
  manifest.version = '../press'
  await assert.rejects(build(), /Invalid press release version/)
})

test('each approval condition and the exact file identity are required', async (t) => {
  const { allowLogo, build, logo } = await setup(t)
  for (const overrides of [
    { status: 'Proposed' },
    { publicRedistribution: false },
    { pngExport: false },
    { reference: '' },
    { terms: '' },
  ]) {
    await allowLogo()
    Object.assign(logo.clearance, overrides)
    await assert.rejects(build(), /clearance/)
  }
  await allowLogo()
  logo.sha256 = hash('different artwork')
  await assert.rejects(build(), /SHA-256/)
})

test('rejects active content, linked graphics and nontransparent artwork', async (t) => {
  const { allowLogo, build } = await setup(t)
  for (const change of [
    '<script/>',
    '<image href="https://example.org/test"/>',
    '<g onload="test"/>',
    '<path fill="url(#external)"/>',
  ]) {
    await allowLogo(svg.replace('</svg>', change + '</svg>'))
    await assert.rejects(build(), /self-contained/)
  }
  await allowLogo(svg.replace('</svg>', '<rect width="80" height="20"/></svg>'))
  await assert.rejects(build(), /transparent/)
})
