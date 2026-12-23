import { test, expect } from '@playwright/test'
import { strFromU8, unzipSync } from 'fflate'
import { productKit, standKit, wordTemplate } from '../src/data/content.mjs'

test('both team guides expose the right downloads, languages and examples', async ({ page, request }) => {
  for (const [prefix, lang] of [
    ['team/', 'en'],
    ['cs/', 'cs'],
  ]) {
    await page.goto(prefix)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    for (const kit of [standKit, productKit, wordTemplate])
      await expect(page.locator('main a[download][href$="' + kit + '"]')).toHaveCount(1)
    await expect(page.locator('#benesov iframe')).toHaveCount(3)
    await expect(page.locator('#story')).toContainText('NG-SOS Call Taking')
    await expect(page.locator('#story')).toContainText('NG-SOS AI')
    await expect(page.locator('#logo .master img')).toHaveAttribute('src', /primary-on-light.svg$/)
  }
  const products = unzipSync(await (await request.get(productKit)).body())
  expect(Object.keys(products).filter((name) => name.endsWith('.svg'))).toHaveLength(6)
  for (const name of ['AI', 'Portal', 'Admin'])
    for (const ink of ['red', 'white']) {
      const file = 'NG-SOS-' + name + '-' + ink + '.svg'
      expect(strFromU8(products[file])).toBe(
        await (await request.get('type-examples/lettering/' + file)).text(),
      )
    }
  const word = unzipSync(await (await request.get(wordTemplate)).body())
  const footer = strFromU8(word['word/footer1.xml'])
  for (const text of [
    'NG-SOS, s.r.o.',
    'Vachova 43/5',
    'CZ03759865',
    'qp6we52',
    'C 86630',
    'info@ng-sos.com',
    'NUMPAGES',
  ])
    expect(footer).toContain(text)
})

test('all three Codex layouts work offline with the same safe area and no partner artwork', async ({
  browser,
  request,
}) => {
  const assets = unzipSync(await (await request.get(standKit)).body())
  const page = await browser.newPage({ offline: true, viewport: { width: 850, height: 2000 } })
  expect(JSON.parse(strFromU8(assets['stand.json'])).pdfBoxesXYWHFromBottomLeft.TrimBox).toEqual([
    15, 15, 850, 2165,
  ])
  for (const id of ['location', 'tanr', 'platform']) {
    const source = strFromU8(assets['roll-up-' + id + '.html'])
    expect(source).not.toMatch(/<img class="(zachranka|vodafone-foundation)"/)
    await page.setContent(source)
    await page.addStyleTag({ content: '.frame { max-width:none }.controls {display:none!important}' })
    const errors = await page.locator('.stand').evaluate(async (el) => {
      await document.fonts.ready
      const panel = el.getBoundingClientRect()
      const items = el.querySelectorAll(
        'h1,h2,.stand-lead,.stand-channels,.sources,.operator,.matrix,.stand-stats,.stand-features,footer',
      )
      let previous = 0
      return [...items]
        .filter((node) => {
          if (node.tagName === 'H2') return node.scrollWidth > node.clientWidth + 1
          const rect = node.getBoundingClientRect()
          const overlap = rect.top < previous - 1
          previous = rect.bottom
          return (
            overlap ||
            node.scrollWidth > node.clientWidth + 1 ||
            rect.top - panel.top < 50 ||
            panel.bottom - rect.bottom < 50 ||
            rect.left - panel.left < 15 ||
            panel.right - rect.right < 15
          )
        })
        .map((node) => node.className || node.tagName)
    })
    expect(errors, id).toEqual([])
    await expect(page.locator('.mark')).toHaveAttribute('data-variant', 'white-on-dark')
  }
  await page.close()
})

test('shipped typefaces preserve the approved spacing and Compact digit widths', async ({ page }) => {
  await page.goto('cs/')
  const results = await page.evaluate(async () => {
    const ctx = document.createElement('canvas').getContext('2d')!
    ctx.fontKerning = 'normal'
    const w = (s: string) => ctx.measureText(s).width
    const values = []
    for (const family of ['Sans', 'Signal', 'Compact']) {
      // All three families use 2000 units per em. One pixel per unit avoids
      // platform rounding of fractional advances (3.6 px becomes 4 on Linux).
      ctx.font = '600 2000px "NG-SOS ' + family + '"'
      const loaded = await document.fonts.load(ctx.font, 'Tř.1')
      values.push({
        family,
        loaded: loaded.length,
        period: w('.1') - w('.') - w('1'),
        caron: w('Tř') - w('T') - w('ř'),
        stems: [...'iIl'].map(w),
        digits: [...'0123456789'].map(w),
      })
    }
    return values
  })
  for (const result of results) {
    expect(result.loaded).toBeGreaterThan(0)
    expect(result.caron).toBeCloseTo(72, 1)
    if (result.family === 'Compact') {
      expect(new Set(result.stems).size).toBe(1)
      expect(new Set(result.digits).size).toBe(1)
    } else expect(result.period).toBeCloseTo(-40, 1)
  }
})
