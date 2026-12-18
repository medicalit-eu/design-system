import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { buildPress } from './press.mjs'

test('the published files match the current owner-approved manifest', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'press-release-'))
  t.after(() => rm(root, { force: true, recursive: true }))
  await cp('assets/press', join(root, 'assets/press'), { recursive: true })
  const manifest = JSON.parse(await readFile('assets/press/manifest.json', 'utf8'))
  const release = await buildPress(root)
  const read = (file) => readFile(join(root, 'public', file))
  const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

  if (manifest.manual.clearance) {
    const pdf = await read(release.manual)
    assert.equal(digest(pdf), manifest.manual.sha256)
    assert.ok(pdf.subarray(-128).includes('%%EOF'))
    assert.equal(release.manualTerms, manifest.manual.clearance.terms)
  } else {
    assert.equal(release.manual, null)
  }

  const cleared = manifest.logos.filter((logo) => logo.clearance)
  assert.deepEqual(
    release.logos.map((logo) => logo.id),
    cleared.map((logo) => logo.id),
  )
  if (!cleared.length) {
    assert.equal(release.zip, null)
    return
  }
  const archive = unzipSync(await read(release.zip))
  assert.equal(Object.keys(archive).length, 1 + 2 * cleared.length)
  assert.deepEqual(Buffer.from(archive['README.txt']), await read(release.readme))
  for (const [i, logo] of release.logos.entries()) {
    const svg = await read(logo.svg)
    const png = await read(logo.png)
    assert.equal(digest(svg), cleared[i].sha256)
    assert.deepEqual(Buffer.from(archive[`ng-sos-${logo.id}.svg`]), svg)
    assert.deepEqual(Buffer.from(archive[`ng-sos-${logo.id}.png`]), png)
    const { width, height, hasAlpha } = await sharp(png).metadata()
    assert.equal(width, 1600)
    assert.ok(hasAlpha)
    assert.ok(Math.abs(width / height - 3.8666) < 0.01, 'Check the manual v2.0 lockup proportions')
  }
})
