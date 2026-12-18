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
    assert.equal(release.manual, 'downloads/press/v2.0/ng-sos-manual-v2.0.pdf')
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
  assert.equal(release.zip, 'downloads/press/v2.1/ng-sos-press-kit-v2.1.zip')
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
    assert.deepEqual([width, height], [1600, 414])
    assert.ok(hasAlpha)
    // The manual uses different source units for the dark artwork on page 4.
    const dark = logo.id === 'dark-on-light'
    const frame = dark ? '102.819 26.592' : '401.891 103.938'
    assert.ok(
      svg
        .toString()
        .match(/viewBox="([^"]+)"/)[1]
        .endsWith(' ' + frame),
    )
    const paths = Array.from(svg.toString().matchAll(/ d="([^"]+)"/g), (match) => match[1])
    assert.equal(paths.length, 14, 'Use the original vector paths from pages 3 and 4 of the manual')
    assert.equal(
      digest(JSON.stringify(paths)),
      dark
        ? '2d2fd7443051a698ed0a56ed84934277f59ef8ea4b47e75074c6c1518b496f05'
        : '031a483df59799f3449f81d2b228f8d99961191f03f3ec17f751d5cb53447624',
    )
    const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    // Sample alpha down the center of the larger hyphen. Allow one pixel of antialiasing.
    let hyphenHeight = 0
    for (let y = 0; y < height; y++) {
      if (data[(y * width + 1008) * 4 + 3] >= 128) hyphenHeight++
    }
    assert.ok(Math.abs(hyphenHeight - 42) <= 1, 'Expected the thicker manual hyphen')
    const offset = data.findIndex((value, i) => i % 4 === 3 && value === 255)
    assert.ok(offset > 0)
    assert.equal(
      data.subarray(offset - 3, offset).toString('hex'),
      svg
        .toString()
        .match(/fill="#(\w+)"/)[1]
        .toLowerCase(),
    )
  }
})
