import { expect, test, type Locator } from '@playwright/test'

const path = 'portal/typography/'
const families = { open: 'Open Sans', sans: 'NG-SOS Sans', compact: 'NG-SOS Compact' }
const visibleCards = 'article[data-family]:visible'
const sample = (card: Locator, name: string) => card.locator(`[data-sample="${name}"]:visible`).first()

async function checkText(card: Locator, family: string) {
  for (const field of ['note', 'address']) {
    const text = sample(card, field)
    await expect(text).toBeVisible()
    const font = await text.evaluate(async (el) => {
      const style = getComputedStyle(el)
      const name = style.fontFamily.split(',')[0].replace(/"/g, '')
      const faces = await document.fonts.load(
        `${style.fontWeight} ${style.fontSize} "${name}"`,
        el.textContent ?? '',
      )
      return faces.length ? name : null
    })
    expect(font, field).toBe(family)
  }
}

test('all three fonts reach Czech notes and addresses in both views without moving the map', async ({
  page,
}) => {
  await page.goto(path + 'cs/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  const cards = page.locator(visibleCards)
  await expect(cards).toHaveCount(3)
  for (const [key, font] of Object.entries(families)) {
    await checkText(page.locator(`article[data-family="${key}"] .focus`), font)
  }
  await page.locator('button[data-view="full"]').click()
  const map = sample(cards, 'map')
  const geometry = () =>
    map.evaluate((el: HTMLElement) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight])
  let baseline: number[] | undefined
  for (const [key, font] of Object.entries(families)) {
    await page.locator(`button[data-font="${key}"]`).click()
    await expect(cards).toHaveCount(1)
    await expect(cards).toHaveAttribute('data-family', key)
    await checkText(cards.locator('.viewport'), font)
    await expect(map).toBeVisible()
    baseline ??= await geometry()
    expect(await geometry()).toEqual(baseline)
  }
})

test('the issue link opens Open Sans with independent readability changes across scenarios', async ({
  page,
}) => {
  await page.goto(path + 'cs/?font=open&readable=1&view=full&scene=detailactive')
  const card = page.locator(visibleCards)
  const readable = page.locator('#readable')
  const scene = page.locator('#scene')
  await expect(card).toHaveAttribute('data-family', 'open')
  await expect(card.locator('.viewport')).toBeVisible()
  await expect(readable).toBeChecked()
  const time = sample(card, 'timestamp')
  await expect(time).toHaveCSS('font-size', '12px')
  await expect(time).toHaveCSS('line-height', '15px')
  await expect(sample(card, 'connection')).toHaveCSS('color', 'rgb(56, 113, 25)')
  await expect(sample(card, 'close')).toHaveCSS('color', 'rgb(187, 20, 52)')
  await readable.uncheck()
  await expect(time).toHaveCSS('font-size', '10px')
  await expect(time).toHaveCSS('line-height', '15px')
  await scene.selectOption('calls')
  await expect(sample(card, 'source')).toHaveCSS('font-size', '9.75px')
  await readable.check()
  await expect(sample(card, 'source')).toHaveCSS('font-size', '12px')
  await expect(sample(card, 'source')).toHaveCSS('padding-top', '4.75px')
  await scene.selectOption('detailactive-missing')
  await expect(sample(card, 'hint')).toHaveCSS('color', 'rgba(33, 37, 41, 0.75)')
  await expect(card).toHaveAttribute('data-family', 'open')
})

test('English comparison fits a narrow screen in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.evaluate(() => document.fonts.ready)
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme })
    await expect(page.locator(visibleCards)).toHaveCount(3)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  }
})

test('width, local edits and shareable options stay independent of the family', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(path + 'cs/')
  await page.evaluate(() => document.fonts.ready)
  const metrics = page.locator('.metrics')
  await expect(metrics.first()).toContainText('px')
  const noteWidth = async () =>
    metrics.evaluateAll((els) => els.map((el) => parseInt(el.querySelector('span span')!.textContent!, 10)))
  const original = await noteWidth()
  expect(original[0]).toBeGreaterThan(original[2])
  await page.locator('#width').press('Home')
  await expect(page.locator('#width-value')).toHaveText('240 px')
  expect(await noteWidth()).toEqual(original)
  await page.locator('#custom summary').click()
  const note = 'Zazvoňte u vchodu C <b>8</b>'
  const address = 'Cvičná ulice 18, Hala B'
  await page.locator('#note').fill(note)
  await page.locator('#address').fill(address)
  await expect(page.locator('.focus [data-sample="note"]')).toHaveText(Array(3).fill(note))
  await expect(page.locator('.focus .located [data-sample="address"]')).toHaveText(Array(3).fill(address))
  await expect(page.locator('.focus [data-sample="note"] b')).toHaveCount(0)
  await page.locator('#readable').check()
  expect(new URL(page.url()).searchParams.toString()).toBe('readable=1&width=240')
  await page.locator('[data-view="full"]').click()
  await page.locator('[data-font="all"]').click()
  await expect(page.locator('.viewport [data-sample="note"]')).toHaveText(Array(3).fill(note))
  await page.locator('#zoom').click()
  const panels = page.locator('.viewport')
  await panels.first().evaluate((el) => (el.scrollLeft = 264))
  await expect
    .poll(() => panels.evaluateAll((els) => els.map((el) => el.scrollLeft)))
    .toEqual([264, 264, 264])
  await page.locator('#reset').click()
  await expect(page.locator('#readable')).not.toBeChecked()
  await expect(page.locator('.focus [data-sample="note"]').first()).toHaveText(
    'Volající potvrdil východní vchod u haly B.',
  )
  expect(new URL(page.url()).search).toBe('')
})
