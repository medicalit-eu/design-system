import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { grayscale, PDFDict, PDFDocument, PDFName, StandardFonts } from 'pdf-lib'
import { chromium } from 'playwright'

const source = 'public/templates/v1/roll-up.html'
const mm = (value) => (value * 72) / 25.4
const requiredFonts = ['NGSOSSans-Regular', 'NGSOSSans-Medium', 'NGSOSSans-SemiBold', 'NGSOSSignal-SemiBold']

// Inspect the exported faces, including fallback fonts used for individual glyphs.
export function verifyRollupFonts(pdf) {
  const used = new Set()
  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFDict) || object.get(PDFName.of('Type')) !== PDFName.of('Font')) continue
    const name = object.lookup(PDFName.of('BaseFont'))
    used.add(name instanceof PDFName ? name.decodeText().replace(/^[A-Z]{6}\+/, '') : '(unnamed)')
  }
  const missing = requiredFonts.filter((name) => !used.has(name))
  const unexpected = [...used].filter((name) => !requiredFonts.includes(name))
  if (missing.length || unexpected.length) {
    throw new Error(
      [
        'Roll-up font verification failed.',
        missing.length && 'Missing ' + missing.join(', ') + '.',
        unexpected.length && 'Unexpected ' + unexpected.join(', ') + '.',
        'Regenerate the HTML with the bundled NG-SOS fonts or use --layout-only for local drafts.',
      ]
        .filter(Boolean)
        .join(' '),
    )
  }
}

// The exported PDF must match the editable artwork, including its embedded fonts and logos.
export function rollupSourceId(html) {
  return 'roll-up-' + createHash('sha256').update(html.replaceAll('\r\n', '\n')).digest('hex')
}

async function proof(browserPage, language, layoutOnly, sourceId) {
  await browserPage.evaluate(() => document.fonts.ready)
  const bytes = await browserPage.pdf({
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: false,
  })
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false })
  if (pdf.getPageCount() !== 1) throw new Error('Expected exactly one roll-up page')
  if (!layoutOnly) verifyRollupFonts(pdf)

  // Allow Chromium's fractional millimetre rounding, never rescale a different format.
  const page = pdf.getPage(0)
  const { width, height } = page.getSize()
  if (Math.abs(width - mm(880)) > mm(0.5) || Math.abs(height - mm(2195)) > mm(0.5)) {
    throw new Error('Expected an 880 × 2195 mm roll-up sheet including the crop mark margins')
  }
  page.scale(mm(880) / width, mm(2195) / height)
  page.setCropBox(0, 0, mm(880), mm(2195))
  page.setBleedBox(mm(10), mm(10), mm(860), mm(2175))
  page.setTrimBox(mm(15), mm(15), mm(850), mm(2165))

  // Start an unscaled stream. Each 5 mm mark ends 2 mm clear of the bleed.
  page.resetPosition()
  const stroke = { color: grayscale(0), thickness: 0.25 }
  for (const [x, dx] of [
    [15, -1],
    [865, 1],
  ]) {
    for (const [y, dy] of [
      [15, -1],
      [2180, 1],
    ]) {
      const point = (a, b) => ({ x: mm(x + dx * a), y: mm(y + dy * b) })
      page.drawLine({ ...stroke, start: point(7, 0), end: point(12, 0) })
      page.drawLine({ ...stroke, start: point(0, 7), end: point(0, 12) })
    }
  }

  if (layoutOnly) {
    // The lower 10 mm of the sheet are outside the bleed.
    const font = await pdf.embedFont(StandardFonts.HelveticaBold)
    const size = mm(7)
    const x = (mm(880) - font.widthOfTextAtSize('DRAFT', size)) / 2
    page.drawText('DRAFT', { x, y: mm(2.5), font, size })
  }

  // Discard browser identifiers and timestamps for a reproducible public proof.
  const info = pdf.context.lookup(pdf.context.trailerInfo.Info)
  for (const key of info.keys()) info.delete(key)
  pdf.setTitle(`${layoutOnly ? 'DRAFT ' : ''}NG-SOS Platform Roll-up (${language})`)
  pdf.setAuthor('NG-SOS')
  pdf.setKeywords([sourceId])
  pdf.setSubject(
    'Proposed RGB review proof. Visible 850 × 2000 mm, trim 850 × 2165 mm, top rail 15 mm, cassette 150 mm, bleed 5 mm.',
  )
  return pdf.save()
}

export async function renderRollupProofs(html, { layoutOnly = false } = {}) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ offline: true })
    await page.emulateMedia({ media: 'print' })
    await page.setContent(html)
    const render = async (id, name) => {
      // Print styles hide the language controls. Select the radio, then verify the visible copy.
      await page.locator('#stand-' + id).evaluate((radio) => radio.click())
      if (!(await page.locator(`h1 [lang="${id}"]`).isVisible()))
        throw new Error('Missing ' + name + ' artwork')
      return proof(page, name, layoutOnly, rollupSourceId(html))
    }
    const cs = await render('cs', 'Czech')
    const en = await render('en', 'English')
    return { en, cs }
  } finally {
    await browser.close()
  }
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { 'layout-only': { type: 'boolean', default: false } } })
  const layoutOnly = values['layout-only']
  const { en, cs } = await renderRollupProofs(await readFile(source, 'utf8'), { layoutOnly })
  const directory = layoutOnly ? 'output/pdf' : 'public/examples/v1'
  const suffix = layoutOnly ? '-layout.pdf' : '.pdf'
  await mkdir(directory, { recursive: true })
  await writeFile(`${directory}/platform-roll-up${suffix}`, en)
  await writeFile(`${directory}/platform-roll-up-cs${suffix}`, cs)
}
