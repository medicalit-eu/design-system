import { series } from '../src/templates/series.mjs'
import { writeKits } from './brand-kits.mjs'
import { verifyRollupFonts } from './rollup-proof.mjs'
import { PDFDocument } from 'pdf-lib'
import { existsSync } from 'node:fs'
import { writeWorkspace } from './workspace-template.mjs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { templates } from '../src/templates/index.mjs'
import { web } from '../src/templates/screens.mjs'
import { rollUp } from '../src/templates/roll-up.mjs'
import { a4 } from '../src/templates/publications.mjs'
import { writeMedia, mediaKits } from './media.mjs'
import { merchandise } from '../src/templates/merchandise.mjs'

// Only embed approved, unmodified files from the verified public release.
await rm('public/templates/v1', { recursive: true, force: true })
const press = JSON.parse(await readFile('src/generated/press.json', 'utf8'))
const escapeText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// A saved template must render with no network or installed brand fonts.
// Keep each family with its notice so the Signal face can travel with SVG proofs too.
async function familyStyle(family, cuts) {
  const id = family.toLowerCase()
  const directory = 'assets/type-lab/' + id
  const license = await readFile(directory + '/OFL.txt', 'utf8')
  const rules = await Promise.all(
    cuts.map(async ([name, weight]) => {
      const file = await readFile(directory + '/' + name + '.woff2')
      return `@font-face { font-family: "NG-SOS ${family}"; font-weight: ${weight}; font-display: swap; src: url(data:font/woff2;base64,${file.toString('base64')}) format("woff2") }`
    }),
  )
  return `<style id="${id}-font">
/* ${license} */
${rules.join('\n')}
</style>`
}

const fonts = (
  await Promise.all([
    familyStyle('Sans', [
      ['regular', 400],
      ['medium', 500],
      ['semibold', 600],
    ]),
    familyStyle('Signal', [['semibold', 600]]),
    familyStyle('Compact', [['regular', 400]]),
  ])
).join('\n')

async function artwork(masters) {
  for (const id of masters) {
    const asset = press.logos.find((mark) => mark.id === id)
    if (!asset) continue
    const bytes = await readFile('public/' + asset.svg)
    const svgData = 'data:image/svg+xml;base64,' + bytes.toString('base64')
    return {
      svgData,
      variant: id,
      lightSurface: id === 'primary-on-light',
      image: `<img class="mark" alt="NG-SOS" data-variant="${id}" src="${svgData}">`,
      terms: escapeText(asset.terms),
    }
  }
  return {}
}

const tokens = await readFile('src/generated/tokens.css', 'utf8')
const rollupProofs = ['platform-roll-up.pdf', 'platform-roll-up-cs.pdf'].map((file) => 'examples/v1/' + file)
const files = rollupProofs.filter((file) => existsSync('public/' + file))
if (files.length === 1) throw new Error('Review both language proofs together or withhold both')
for (const file of files) {
  const pdf = await PDFDocument.load(await readFile('public/' + file))
  verifyRollupFonts(pdf)
  if (pdf.getTitle()?.includes('DRAFT')) throw new Error('Keep draft proofs outside public/')
}
await writeFile('src/generated/rollup-proofs.json', JSON.stringify(files))

const renderers = { web, a4, 'roll-up': rollUp, mug: merchandise, 't-shirt': merchandise }

for (const item of templates) {
  const master = await artwork(item.masters)
  const path = `public/${item.file}`
  await mkdir(dirname(path), { recursive: true })
  if (item.id === 'slides') {
    await writeMedia({ tokens, fonts, artwork })
    continue
  }
  if (item.id === 'app') {
    await writeWorkspace(path, item, tokens, master, await familyStyle('Sans', [
      ['regular', 400],
      ['semibold', 600],
    ]))
    continue
  }
  function compose({ css, html, script }) {
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="only light">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${item.title} · NG-SOS · ${item.status} v1</title>
${fonts}
  <style>
${tokens}
  * { box-sizing: border-box }
  body { margin: 0; font: var(--ng-weight-regular) 1rem/1.5 var(--ng-font-sans); color: var(--ng-text); background: var(--ng-surface-subtle) }
  h1, h2, h3, p, ul, ol, figure { margin: 0 }
  h1, h2, h3, strong { font-weight: var(--ng-weight-demi) }
  h1, h2, h3 { line-height: 1.05; letter-spacing: -.025em }
  svg { display: block; width: 100%; height: auto }
  h1 { font-family: var(--ng-font-signal) }
  .mono { font-family: var(--ng-font-compact); font-weight: 400; text-transform: uppercase; letter-spacing: .08em }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 1em }
  /* The padding is generous layout space for these examples. Recheck one N on every side after edits. */
  img.mark { box-sizing: content-box; flex: none; display: block; width: var(--logo-width); height: auto; padding: calc(var(--logo-width) * .18) }
  .gradient { color: var(--ng-emphasis) }
  @supports (background-clip: text) {
    @media screen and (forced-colors: none) {
      .gradient { background: var(--ng-gradient); background-clip: text; color: transparent }
    }
  }
  button, input, summary { font: inherit; color: inherit; cursor: pointer }
  :focus-visible { outline: 3px solid var(--ng-focus); outline-offset: 3px }
  .guide { max-width: 46rem; margin: 0 auto; padding: 1rem; color: var(--ng-text) }
  .guide summary { color: var(--ng-emphasis); font-weight: var(--ng-weight-demi) }
  .guide p { margin-top: .75rem }
  .frame { container-type: inline-size; margin: auto }
  .sheet { aspect-ratio: ${item.aspect}; background: var(--ng-surface) }
  #preview:target .frame { width: min(100%, calc(100dvh * ${item.aspect})); max-width: none }
  #preview:target .controls { display: none !important }
  @media print {
    * { print-color-adjust: exact; -webkit-print-color-adjust: exact }
    .controls { display: none !important }
    .frame { width: 100%; max-width: none }
  }
${css}
  </style>
</head>
<body id="preview">
<!-- EDIT HERE. Replace sample copy in <main>. Keep any embedded master intact.
     ${item.status} example v1. Keep the included font licenses with the files. -->
<main class="frame">
${html}
</main>
<footer class="guide controls">
  <details>
    <summary>${item.status} · Edit this ${item.title.toLowerCase()}</summary>
    <p>Save this HTML file and open it in a text editor. Find “EDIT HERE”, replace the sample and reopen the file in a browser. Assets and styles are inline.</p>
    <p>${item.logo} ${item.typography} ${item.spacing}</p>
    ${master.terms ? `<p>Logo terms · ${master.terms} Keep one N width on each side and one N height above and below.</p>` : ''}
    <p>${item.exportGuide}</p>
    <p>This file includes NG-SOS Sans, Signal and Compact under the SIL Open Font License. Retain the notices in the source. Check line breaks and usage rights in the exported artwork. Screen colors are for review only.</p>
  </details>
</footer>
${script ? `<script>\n${script}\n</script>` : ''}
</body>
</html>
`
  }
  const document = compose(renderers[item.id](item, master))
  await writeFile(path, document)
  // A fragment in an iframe can scroll the parent page on first load.
  // Build its noninteractive view from the exact same source without a hash.
  const snapshot = path.replace('.html', '.preview.html')
  const snapshotOf = (document) =>
    document
      .replace('<body id="preview">', '<body id="preview" class="snapshot">')
      .replaceAll(':target', '.snapshot')
      .replace(/<script>[\s\S]*?<\/script>/g, '')
  const preview = snapshotOf(document)
  if (item.id !== 'roll-up') {
    await writeFile(snapshot, preview)
  } else {
    const sources = {}
    for (const panel of [undefined, ...series]) {
      const file = 'roll-up-' + (panel?.id ?? 'platform') + '.html'
      let html = compose(rollUp(item, master, { partners: false, panel }))
      if (panel?.id === 'tanr') {
        const license = await readFile('node_modules/lucide-react/LICENSE', 'utf8')
        html = html.replace('</head>', '<!-- ' + license + ' -->\n</head>')
      }
      sources[file] = html
      await writeFile('public/templates/v1/' + file, html)
      if (panel)
        await writeFile('public/templates/v1/' + file.replace('.html', '.preview.html'), snapshotOf(html))
    }
    await writeKits(item, sources, tokens)
    // All guide views are static snapshots of the same offline artwork.
    for (const lang of ['en', 'cs']) {
      const localized =
        lang === 'cs'
          ? preview
          : preview
              .replace('type="radio" checked', 'type="radio"')
              .replace('id="stand-en"', 'id="stand-en" checked')
      await writeFile(lang === 'cs' ? path.replace('.html', '.cs.preview.html') : snapshot, localized)
      await writeFile(
        path.replace('.html', '.' + lang + '.layout.html'),
        localized
          .replace('id="stand-print"', 'id="stand-print" checked')
          .replace('100dvh * 850 / 2000', '100dvh * 880 / 2195'),
      )
    }
  }
}

if (!process.argv.includes('--source-only')) await mediaKits()
