import { expect, test } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import press from '../src/generated/press.json' with { type: 'json' }

const slides = ['intro', 'phone', 'incident', 'workspace', 'interfaces', 'next-steps']

test('the overview starts with the three emergency questions and uses the approved SVG', async ({ page }) => {
  await page.goto('brand/')
  const intro = page.locator('#intro')
  await expect(intro.getByRole('heading', { name: 'Every emergency call needs three answers.' })).toBeVisible()
  await expect(intro.locator('dt')).toHaveText(['Where?', 'Who?', 'What happened?'])
  const logo = intro.getByRole('img', { name: 'NG-SOS' })
  const white = press.logos.find((mark) => mark.id === 'white-on-dark')!
  await expect(logo).toHaveAttribute('src', new RegExp(white.svg.replaceAll('.', '\\.') + '$'))
  await expect(intro).toHaveCSS('background-image', 'none')
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 720 })
    const bounds = await logo.evaluate(async (image: HTMLImageElement) => {
      await image.decode()
      const rect = image.getBoundingClientRect()
      const line = image.nextElementSibling!.getBoundingClientRect()
      return { ratio: rect.width / rect.height, space: line.top - rect.bottom, height: rect.height }
    })
    expect(bounds.ratio).toBeCloseTo(116 / 30, 2)
    expect(bounds.space + 0.1).toBeGreaterThanOrEqual((bounds.height * 15.56) / 30)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
})

test('the home link opens the overview and presentation controls follow the data flow', async ({ page }) => {
  await page.goto('./')
  await page.locator('.cover').getByRole('link', { name: 'What is NG-SOS?' }).click()
  await expect(page).toHaveURL(/\/brand\/$/)
  await expect(page.locator('#counter')).toHaveText('01 / 06')
  await expect(page.getByRole('button', { name: 'Previous slide' })).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#phone$/)
  await expect(page.locator('#phone .card')).toHaveCount(4)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('#incident h3')).toHaveText(['Caller’s phone', 'NG-SOS', 'Control room'])
  await page.getByRole('link', { name: /How the systems connect/ }).click()
  await expect(page.locator('#interfaces')).toBeVisible()
  await expect(page.locator('#interfaces dt')).toHaveText([
    /Dispatch system → NG-SOS/, /NG-SOS → Dispatch system/,
  ])
  await page.getByRole('button', { name: 'Next slide' }).click()
  await expect(page.locator('#next-steps')).toBeVisible()
  await page.getByRole('button', { name: 'Restart presentation' }).click()
  await expect(page.locator('#intro')).toBeVisible()
})

test('slides keep their palette in dark mode and print one per page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('brand/')
  await expect.poll(() => page.locator('header picture img').evaluate((img: HTMLImageElement) => img.currentSrc))
    .toMatch(/white-on-dark\.svg$/)
  await expect(page.locator('#intro')).toHaveCSS('background-color', 'rgb(80, 0, 13)')
  for (const id of slides) {
    await page.locator('footer nav a[href="#' + id + '"]').click()
    await expect(page.locator('main > section:visible')).toHaveAttribute('id', id)
    expect(await page.locator('main').evaluate((main) => main.scrollHeight - main.clientHeight)).toBeLessThanOrEqual(1)
  }
  await page.evaluate(() => document.fonts.ready)
  const printed = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, printBackground: true }))
  expect(printed.getPageCount()).toBe(slides.length)
})

test('on a small screen, reading a slide takes priority over paging', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('brand/#phone')
  await page.locator('main').focus()
  await expect(page.locator('#phone')).toBeVisible()
  await page.keyboard.press('PageDown')
  await expect(page).toHaveURL(/#phone$/)
  await expect.poll(() => page.locator('main').evaluate((main) => main.scrollTop)).toBeGreaterThan(0)
  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/#incident$/)
  await expect.poll(() => page.locator('main').evaluate((main) => main.scrollTop)).toBe(0)
})

test('the presentation remains readable without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('brand/')
  await expect(page.locator('main > section:visible')).toHaveCount(slides.length)
  await expect(page.locator('footer')).toBeHidden()
  await page.close()
})

test('old language URLs preserve bookmarks and point to the sole canonical page', async ({ page, request, baseURL }) => {
  const links = [
    ['cs/#logo', 'team/#logo'],
    ['cs/#generator', 'foundations/logo/#generator'],
    ['brand/cs/#intro', 'brand/#intro'],
    ['brand/cs/#logo', 'foundations/logo/'],
    ['media/cs/#reel', 'media/#reel'],
    ['portal/typography/cs/?font=open', 'portal/typography/?font=open'],
  ]
  for (const [old, target] of links) {
    await page.goto(old)
    await expect(page).toHaveURL(new URL(target, baseURL).href)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    const alias = await (await request.get(old.split('#')[0])).text()
    expect(alias).toContain('name="robots" content="noindex"')
  }
  await page.goto('brand/#color')
  await expect(page).toHaveURL(/\/foundations\/color\/$/)
})
