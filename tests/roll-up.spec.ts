import { readFile } from 'node:fs/promises'
import { expect, test, type Locator } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import sharp from 'sharp'
import { rollupSourceId, verifyRollupFonts } from '../scripts/rollup-proof.mjs'

const guide = 'templates/roll-up/'
test.use({ viewport: { width: 1440, height: 1000 } })

async function checkArtwork(paper: Locator, lang: 'en' | 'cs', view: 'panel' | 'guides' | 'print') {
  await expect(paper.locator('h1 [lang]:visible')).toHaveAttribute('lang', lang)
  await expect(paper.locator('.stand-guides')).toBeVisible({ visible: view === 'guides' })
  const geometry = await paper.evaluate((element) => {
    const sheet = element.getBoundingClientRect()
    const panel = element.querySelector('.stand')!.getBoundingClientRect()
    const mm = (px: number) => Math.round((px * 850) / panel.width)
    return {
      sheet: [mm(sheet.width), mm(sheet.height)],
      panel: [mm(panel.left - sheet.left), mm(panel.top - sheet.top), mm(panel.width), mm(panel.height)],
    }
  })
  expect(geometry).toEqual(
    view === 'panel'
      ? { sheet: [850, 2000], panel: [0, 0, 850, 2000] }
      : { sheet: [880, 2195], panel: [15, 30, 850, 2000] },
  )
}

test('both roll-up headers match the website gradient across the full width', async ({ page }) => {
  const sample = async (area: Locator, row: number) => {
    const { data, info } = await sharp(await area.screenshot())
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    return [0.05, 0.25, 0.4, 0.5, 0.75, 0.95].flatMap((x) => {
      const offset = (Math.floor(info.height * row) * info.width + Math.floor(info.width * x)) * info.channels
      return [...data.subarray(offset, offset + 3)]
    })
  }
  await page.goto('foundations/color/')
  const reference = await sample(page.locator('main .gradient'), 0.5)
  for (const lang of ['cs', 'en']) {
    await page.goto('templates/v1/roll-up.html?lang=' + lang)
    await expect(page.locator('h1 [lang]:visible')).toHaveAttribute('lang', lang)
    // Sample above the logos. Allow for rasterization and pixel rounding at different widths.
    const header = await sample(page.locator('.stand header'), 0.025)
    const differences = header.map((channel, i) => Math.abs(channel - reference[i]))
    expect(Math.max(...differences), lang).toBeLessThanOrEqual(5)
  }
})

test('the gallery switches language and guides independently in the artwork', async ({ page }) => {
  await page.goto(guide + '?lang=cs')
  const paper = page.frameLocator('iframe[title="Platform roll-up preview"]').locator('.paper')
  const layout = page.getByRole('checkbox', { name: /Show trim/ })
  await checkArtwork(paper, 'cs', 'panel')
  await layout.check()
  await checkArtwork(paper, 'cs', 'guides')
  await page.getByRole('radio', { name: 'English' }).check()
  await checkArtwork(paper, 'en', 'guides')
  await layout.uncheck()
  await checkArtwork(paper, 'en', 'panel')
  await expect(page).toHaveURL(/\?lang=en$/)
  await page.reload()
  await checkArtwork(paper, 'en', 'panel')
  await page.getByRole('radio', { name: 'Czech' }).check()
  await checkArtwork(paper, 'cs', 'panel')
  await expect(page).toHaveURL(/\?lang=cs$/)
  await expect(page.getByRole('link', { name: 'Open full preview' })).toHaveAttribute(
    'href',
    /html\?lang=cs$/,
  )
})

test('the template gallery keeps the original Czech lines and the visible Benešov panel', async ({
  page,
}) => {
  await page.goto('templates/')
  const frame = page.locator('iframe[title="Roll-up sample"]')
  await frame.scrollIntoViewIfNeeded()
  const paper = frame.contentFrame().locator('.paper')
  await checkArtwork(paper, 'cs', 'panel')
  const artwork = paper.locator('.stand')
  const copy = await artwork.evaluate(async (panel) => {
    await document.fonts.ready
    return (panel as HTMLElement).innerText.split(/\n+/).filter(Boolean)
  })
  expect(copy).toEqual([
    'Platforma pro rozšířenou',
    'tísňovou komunikaci',
    'Světově unikátní řešení',
    'pro operační střediska.',
    'Apple EED, Google ELS,',
    'mobilní aplikace a WebRTC.',
    '185+',
    'dispečinků',
    '8',
    'zapojených zemí',
    'Přesná lokalizace',
    'Apple EED, Google ELS a mobilní aplikace',
    'v jednom datovém podkladu.',
    'Video a média z více zdrojů',
    'Apple EED, Google ELS, web a mobilní aplikace.',
    'Spolupráce mezi operačními středisky',
    'Sdílení incidentů v reálném čase',
    'mezi operačními středisky a státy.',
    'AI podpora call takera',
    'Přepis, překlad a rozpoznání důležitých okamžiků.',
    'Komplexní tísňová mobilní aplikace',
    'Tísňová komunikace, varování, AED, prevence a edukace.',
    'ng-sos.com',
  ])
  const bounds = (await frame.boundingBox())!
  const display = (await artwork.boundingBox())!
  expect(Math.abs(bounds.height - display.height)).toBeLessThan(2)
  expect(Math.abs(bounds.width - display.width)).toBeLessThan(2)
})

test('the downloaded HTML works offline and keeps both languages within the safe area', async ({
  page,
  context,
}) => {
  await page.goto(guide)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download editable HTML' }).click(),
  ])
  await page.goto('about:blank')
  await context.setOffline(true)
  await page.setContent(await readFile(await download.path(), 'utf8'))
  const paper = page.locator('.paper')
  await checkArtwork(paper, 'cs', 'panel')
  await page.getByLabel('Print layout').check()
  for (const [label, lang] of [
    ['English', 'en'],
    ['Čeština', 'cs'],
  ] as const) {
    await page.getByRole('radio', { name: label }).check()
    await checkArtwork(paper, lang, 'guides')
    const issues = await paper.locator('.stand').evaluate(async (stand) => {
      await document.fonts.ready
      const panel = stand.getBoundingClientRect()
      const mm = panel.width / 850
      const problems: string[] = []
      const rows = stand.querySelectorAll(
        '.stand-brands, h1, .stand-lead, .stand-channels, .stand-stats, .stand-features li, footer',
      )
      const headline = stand.querySelector('h1')!
      if (Math.abs(headline.getBoundingClientRect().height / mm - 174) > 1)
        problems.push('Expected two headline lines')
      const rowTops = [...stand.querySelectorAll('.stand-features li')].map(
        (row) => (row.getBoundingClientRect().top - panel.top) / mm,
      )
      if ([983, 1124, 1236, 1377, 1489].some((y, i) => Math.abs(rowTops[i] - y) > 2))
        problems.push('Feature rows shifted')
      let bottom = panel.top
      for (const row of rows) {
        const bounds = row.getBoundingClientRect()
        if (bounds.top < bottom) problems.push('Overlapping row ' + row.outerHTML.slice(0, 40))
        if (row.scrollWidth > row.clientWidth + 1) problems.push('Overflow in ' + row.outerHTML.slice(0, 40))
        bottom = bounds.bottom
      }
      for (const pair of stand.querySelectorAll('.stand-brands, .stand-stats, footer')) {
        const [left, right] = Array.from(pair.children, (node) => node.getBoundingClientRect())
        if (left.right > right.left) problems.push('Overlapping items in ' + (pair.className || pair.tagName))
      }
      // The dotted rectangle is inset 15 mm horizontally and 50 mm vertically.
      // Only the artwork inside the padded logo box needs to fit.
      for (const element of stand.querySelectorAll(
        'img, h1, p, .stand-stats, .stand-features li, footer a',
      )) {
        const box = element.getBoundingClientRect()
        const css = getComputedStyle(element)
        if (
          box.left + parseFloat(css.paddingLeft) < panel.left + 15 * mm ||
          box.right - parseFloat(css.paddingRight) > panel.right - 15 * mm ||
          box.top + parseFloat(css.paddingTop) < panel.top + 50 * mm ||
          box.bottom - parseFloat(css.paddingBottom) > panel.bottom - 50 * mm
        )
          problems.push('Outside safe area ' + element.outerHTML.slice(0, 40))
        if (element instanceof HTMLImageElement && !element.naturalWidth)
          problems.push('Missing artwork ' + element.className)
      }
      return problems
    })
    expect(issues, label).toEqual([])
  }
  await page.emulateMedia({ media: 'print' })
  await checkArtwork(paper, 'cs', 'print')
})

test('both 1:1 proofs retain their print boxes and downloads require verified fonts', async ({
  page,
  request,
}) => {
  await page.goto(guide)
  const source = await request.get('templates/v1/roll-up.html')
  expect(source.ok()).toBe(true)
  const sourceId = rollupSourceId(await source.text())
  for (const [label, file, language] of [
    ['English PDF', 'platform-roll-up.pdf', 'English'],
    ['Czech PDF', 'platform-roll-up-cs.pdf', 'Czech'],
  ] as const) {
    const link = page.getByRole('link', { name: label })
    await expect(link).toHaveAttribute('href', new RegExp('/examples/v1/' + file + '$'))
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    expect(download.suggestedFilename()).toBe(file)
    const pdf = await PDFDocument.load(await readFile(await download.path()))
    verifyRollupFonts(pdf)
    expect(pdf.getKeywords(), 'Regenerate both PDFs with npm run proof:roll-up').toBe(sourceId)
    expect(pdf.getTitle()).not.toContain('DRAFT')
    expect(pdf.getTitle()).toContain(language)
    expect(pdf.getPageCount()).toBe(1)
    const proof = pdf.getPage(0)
    const mm = ({ x, y, width, height }: ReturnType<typeof proof.getMediaBox>) =>
      [x, y, width, height].map((points) => Number(((points * 25.4) / 72).toFixed(4)))
    expect(mm(proof.getMediaBox())).toEqual([0, 0, 880, 2195])
    expect(mm(proof.getCropBox())).toEqual([0, 0, 880, 2195])
    expect(mm(proof.getBleedBox())).toEqual([10, 10, 860, 2175])
    expect(mm(proof.getTrimBox())).toEqual([15, 15, 850, 2165])
  }
})
