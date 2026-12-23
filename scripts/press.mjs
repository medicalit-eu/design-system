import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { zipSync } from 'fflate'
import { SaxesParser } from 'saxes'
import sharp from 'sharp'
import { brand } from '../src/data/content.mjs'
import { contact, site } from '../src/data/site.mjs'

// Only accept self-contained vector masters. Keep the approved bytes intact.
// Unsupported artwork goes back to the owner for a new export.
function checkSvg(bytes) {
  const elements = new Set([
    'svg',
    'g',
    'path',
    'rect',
    'circle',
    'ellipse',
    'polygon',
    'polyline',
    'line',
    'title',
    'desc',
  ])
  const attributes = new Set([
    'xmlns',
    'version',
    'id',
    'width',
    'height',
    'viewBox',
    'transform',
    'preserveAspectRatio',
    'x',
    'y',
    'x1',
    'y1',
    'x2',
    'y2',
    'cx',
    'cy',
    'r',
    'rx',
    'ry',
    'points',
    'd',
    'fill',
    'fill-rule',
    'clip-rule',
    'stroke',
    'stroke-width',
    'stroke-linecap',
    'stroke-linejoin',
  ])
  const reject = () => {
    throw new Error('Expected a self-contained SVG master with outlined artwork')
  }
  const parser = new SaxesParser()
  for (const event of ['doctype', 'processinginstruction', 'cdata']) parser.on(event, reject)
  parser.on('xmldecl', ({ encoding }) => {
    if (encoding && !/^utf-8$/i.test(encoding)) reject()
  })
  let root = true
  parser.on('opentag', ({ name, attributes: attrs }) => {
    if (!elements.has(name)) reject()
    if (root) {
      if (name !== 'svg' || attrs.xmlns !== 'http://www.w3.org/2000/svg' || !attrs.viewBox) reject()
      root = false
    } else if (name === 'svg' || 'xmlns' in attrs) reject()
    for (const [key, value] of Object.entries(attrs)) {
      if (!attributes.has(key)) reject()
      if (['fill', 'stroke'].includes(key) && !/^(?:none|#[a-f0-9]{3}|#[a-f0-9]{6})$/i.test(value)) reject()
    }
  })
  parser.write(new TextDecoder('utf-8', { fatal: true }).decode(bytes)).close()
}

async function makePng(svg) {
  checkSvg(svg)
  // Rasterize narrow viewBoxes at export size so small source units never blur the PNG.
  const { width } = await sharp(svg).metadata()
  const density = Math.max(72, Math.ceil((72 * 1600) / width))
  const image = sharp(svg, { density }).resize({ width: 1600 }).ensureAlpha()
  const png = await image.png().toBuffer()
  const { min, max } = (await sharp(png).stats()).channels[3]
  if (min !== 0 || !max) throw new Error('Expected visible artwork on a transparent background')
  return png
}

async function verifiedFile(directory, file, { sha256, clearance }) {
  const { status, reference, publicRedistribution, pngExport, terms } = clearance
  if (
    status !== 'Approved' ||
    publicRedistribution !== true ||
    !reference?.trim() ||
    !terms?.trim() ||
    (file.endsWith('.svg') && pngExport !== true)
  ) {
    throw new Error(`Missing release clearance for ${file}`)
  }
  const bytes = await readFile(join(directory, file))
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) {
    throw new Error(`Approval does not match the SHA-256 of ${file}`)
  }
  return bytes
}

function usageText(manifest, rulesUrl) {
  const choices = manifest.logos.map(({ id, label, usage, clearance }) => {
    const availability = clearance
      ? `ng-sos-${id}.svg and .png (1600 px wide). ${clearance.terms}`
      : 'Artwork pending clearance.'
    return `${label}\n${usage}\n${availability}`
  })
  return `NG-SOS logo guide · v${manifest.version}

Choose a version
----------------
${choices.join('\n\n')}

Placement
---------
${brand.logo}

${brand.logoSource}

${brand.clear}

${brand.minimum}

${brand.avoid.join('\n')}

Use the SVG for scalable artwork and the transparent PNG for raster-only
layouts. Keep the supplied colors and proof printed output with your supplier.

${brand.rights}

Logo rules
${rulesUrl}

Press contact
${contact}
`
}

function releasePath(version) {
  if (typeof version !== 'string' || !/^\d+\.\d+(?:\.\d+)?$/.test(version)) {
    throw new Error('Invalid press release version')
  }
  return `downloads/press/v${version}/`
}

// These two generated paths are disposable. Clear stale permissions even when validation fails.
export async function buildPress(root = process.cwd(), siteUrl = site.href) {
  const output = join(root, 'public/downloads/press')
  const index = join(root, 'src/generated/press.json')
  await rm(output, { recursive: true, force: true })
  await rm(index, { force: true })

  const source = join(root, 'assets/press')
  const entries = await readdir(source, { withFileTypes: true })
  if (entries.some((entry) => !entry.isFile())) throw new Error('Expected only regular files in assets/press')
  const manifest = JSON.parse(await readFile(join(source, 'manifest.json'), 'utf8'))
  const { version, manual, logos } = manifest
  const base = releasePath(version)
  const manualVersion = manual.version ?? version
  const manualBase = releasePath(manualVersion)
  const variants = logos.map(({ id, label, usage }) => ({ id, label, usage }))
  const ids = new Set()
  const files = {}
  const expected = new Set(['manifest.json'])
  const result = {
    version,
    manualVersion,
    variants,
    logos: [],
    readme: base + 'README.txt',
    manual: null,
    manualTerms: null,
    zip: null,
  }
  for (const logo of logos) {
    const { id, label, usage } = logo
    if (!/^[a-z]+-on-[a-z]+$/.test(id) || ids.has(id)) throw new Error(`Invalid or duplicate variant ${id}`)
    ids.add(id)
    if (logo.clearance === null) continue
    const svg = `ng-sos-${id}.svg`
    const png = `ng-sos-${id}.png`
    expected.add(svg)
    files[svg] = await verifiedFile(source, svg, logo)
    files[png] = await makePng(files[svg])
    result.logos.push({ id, label, usage, terms: logo.clearance.terms, svg: base + svg, png: base + png })
  }
  const rules = new URL('foundations/logo/', siteUrl.endsWith('/') ? siteUrl : siteUrl + '/')
  files['README.txt'] = Buffer.from(usageText(manifest, rules.href))
  const zip = result.logos.length ? zipSync(files, { mtime: new Date(2000, 0, 1) }) : null
  if (zip) result.zip = base + `ng-sos-press-kit-v${version}.zip`
  let manualBytes
  if (manual.clearance !== null) {
    const pdf = `ng-sos-manual-v${manualVersion}.pdf`
    expected.add(pdf)
    manualBytes = await verifiedFile(source, pdf, manual)
    if (!manualBytes.subarray(0, 5).equals(Buffer.from('%PDF-'))) throw new Error('Invalid manual')
    result.manual = manualBase + pdf
    result.manualTerms = manual.clearance.terms
  }

  for (const entry of entries) {
    if (!expected.has(entry.name)) throw new Error(`Uncleared source in assets/press: ${entry.name}`)
  }
  // Previously shared 2.0 and 2.1 links serve the current approved artwork, never a retired copy.
  for (const kitVersion of new Set([version, '2.0', '2.1'])) {
    const target = join(root, 'public', releasePath(kitVersion))
    await mkdir(target, { recursive: true })
    for (const [name, data] of Object.entries(files)) await writeFile(join(target, name), data)
    if (zip) await writeFile(join(target, `ng-sos-press-kit-v${kitVersion}.zip`), zip)
  }
  if (manualBytes) {
    const target = join(root, 'public', result.manual)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, manualBytes)
  }
  await mkdir(dirname(index), { recursive: true })
  await writeFile(index, JSON.stringify(result, null, 2) + '\n')
  return result
}

if (import.meta.main) await buildPress()
