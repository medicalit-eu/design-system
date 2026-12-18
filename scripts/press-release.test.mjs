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
    assert.ok(Math.abs(width / height - 136 / 35) < 0.01, 'Check the website master proportions')
    const paths = Array.from(svg.toString().matchAll(/ d="([^"]+)"/g), (match) => match[1])
    assert.equal(paths.length, 15, 'Only the NG-SOS paths from the website header belong in the download')
    assert.equal(
      digest(JSON.stringify(paths)),
      'b8d706301abbaf9b160c3802ed0bd62abb7179618f649314786234bb4455e8a0',
    )
    const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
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
