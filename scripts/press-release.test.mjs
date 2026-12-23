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
  assert.equal(release.zip, 'downloads/press/v2.2/ng-sos-press-kit-v2.2.zip')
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
    assert.match(svg.toString(), /viewBox="0 0 116 30"/)
    const paths = Array.from(svg.toString().matchAll(/ d="([^"]+)"/g), (match) => match[1])
    assert.equal(paths.length, 14)
    // All variants use the exact same approved 2.2 outlines, including both identical S shapes.
    assert.equal(
      digest(JSON.stringify(paths)),
      'cf9bc4cf4eedf8834baff2924e43b984880e711627cb277442a4e04e002405f3',
    )
    const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    // Sample alpha down the center of the larger hyphen. Allow one pixel of antialiasing.
    let hyphenHeight = 0
    for (let y = 0; y < height; y++) {
      if (data[(y * width + 1008) * 4 + 3] >= 128) hyphenHeight++
    }
    assert.ok(Math.abs(hyphenHeight - 42) <= 1, 'Expected the approved hyphen')
    // The white gaps on either side of the phone must survive rasterization.
    for (const [x, y] of [
      [7.2, 18.9],
      [25.45, 8.1],
    ]) {
      const px = Math.floor((x * width) / 116)
      const py = Math.floor((y * height) / 30)
      assert.equal(data[(py * width + px) * 4 + 3], 0)
    }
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
