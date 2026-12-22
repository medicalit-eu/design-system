import assert from 'node:assert/strict'
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { unzipSync } from 'fflate'
import { buildTypeLab } from './type-lab.mjs'
import { compactVersion, fontRevision } from '../src/data/type-versions.mjs'
import letterforms from '../src/data/letterforms.json' with { type: 'json' }

const brand = ['regular', 'medium', 'semibold', 'bold', 'extrabold']
const office = ['regular', 'italic', 'bold', 'bolditalic']
const faces = [...brand, 'italic', 'mediumitalic', 'semibolditalic', 'bolditalic', 'extrabolditalic']
const families = { sans: faces, signal: faces, compact: faces, dispatch: ['regular', 'semibold'], office }

test('Compact specimens retain rounded bowls, a clear zero and plain stems', () => {
  const { glyphs } = letterforms.compact
  for (const key of ['O', 'o', '0']) {
    const path = glyphs[key].path
    // One outer contour and one counter, with no central dot or flat sides.
    assert.equal(path.match(/M/g).length, 2)
    assert.doesNotMatch(path, /[HVL]/)
    assert.match(path, /Q/)
  }
  assert.ok(glyphs.Ó.path.includes(glyphs.O.path))
  assert.equal(glyphs[0].width, glyphs[1].width)
  for (const key of ['I', 'l', '1']) {
    // Both sides of the stem run directly into the baseline.
    assert.match(glyphs[key].path, /^M\d+ 0V\d+.*V0Z$/)
  }
})

test('type lab kits package only the reviewed OFL families and match their web specimens', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'type-lab-'))
  t.after(() => rm(root, { force: true, recursive: true }))
  const source = join(root, 'assets/type-lab')
  const download = (path) => readFile(join(root, 'public/downloads/type-lab/v1', path))
  await cp('assets/type-lab', source, { recursive: true })
  await writeFile(join(source, 'sans/extra.ttf'), 'Unreviewed font')
  await buildTypeLab(root)
  const kit = await download('ng-sos-type-lab.zip')
  const all = unzipSync(kit)
  const brandBundle = unzipSync(await download('ng-sos-brand-fonts.zip'))
  assert.equal(Object.keys(brandBundle).filter((f) => f.endsWith('.woff2')).length, 30)
  assert.deepEqual(
    Object.keys(brandBundle).sort(),
    Object.keys(all)
      .filter((f) => !f.match(/^(office|dispatch)\//))
      .sort(),
  )
  for (const entry of Object.keys(brandBundle))
    if (entry !== 'README.md') assert.deepEqual(all[entry], brandBundle[entry])
  const expected = ['README.md']
  for (const [family, styles] of Object.entries(families)) {
    const files = unzipSync(await download(family + '.zip'))
    const names = ['README.md', 'OFL.txt', 'fonts.css', ...styles.flatMap((s) => [s + '.ttf', s + '.woff2'])]
    assert.deepEqual(Object.keys(files).sort(), names.sort())
    for (const file of names) {
      const path = family + '/' + file
      expected.push(path)
      assert.deepEqual(all[path], files[file])
      assert.deepEqual(await download(path), Buffer.from(files[file]))
    }
    const license = Buffer.from(files['OFL.txt']).toString()
    assert.match(license, /SIL OPEN FONT LICENSE Version 1\.1/)
    assert.match(license, family === 'dispatch' ? /Open Sans Project Authors/ : /Manrope Project Authors/)
    if (family === 'office') assert.match(license, /Liberation Sans/)
    const readme = Buffer.from(files['README.md']).toString()
    assert.match(
      readme,
      family === 'office'
        ? /Archived experiment/
        : family === 'dispatch'
          ? /training trials only/
          : /Design System typeface/,
    )
    assert.match(readme, /Use Arial directly/)
    const css = Buffer.from(files['fonts.css']).toString()
    const revision = ['sans', 'signal', 'compact'].includes(family) ? fontRevision(family) : ''
    if (family === 'compact') {
      assert.ok(readme.includes('NG-SOS Compact ' + compactVersion))
      assert.ok(readme.includes('plain oval zero'))
    }
    assert.equal(css.match(/@font-face/g).length, styles.length)
    assert.equal(css.includes('unicode-range: U+0030-0039, U+0049, U+006C;'), family === 'dispatch')
    for (const style of styles) {
      assert.ok(css.includes(`url("./${style}.woff2${revision}")`))
      if (family === 'compact') {
        const font = Buffer.from(files[style + '.ttf'])
        assert.ok(font.includes('Version ' + compactVersion), style)
      }
      assert.deepEqual([...files[style + '.ttf'].slice(0, 4)], [0, 1, 0, 0])
      assert.equal(Buffer.from(files[style + '.woff2']).toString('ascii', 0, 4), 'wOF2')
    }
  }
  assert.deepEqual(Object.keys(all).sort(), expected.sort())
  await buildTypeLab(root)
  assert.deepEqual(await download('ng-sos-type-lab.zip'), kit)

  await writeFile(join(source, 'sans/OFL.txt'), 'Missing attribution')
  await assert.rejects(buildTypeLab(root), /Unexpected type lab asset: sans\/OFL.txt/)
  await assert.rejects(download('ng-sos-type-lab.zip'), { code: 'ENOENT' })
})
