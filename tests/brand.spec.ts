import { expect, test } from '@playwright/test'

const chapters = ['intro', 'call', 'logo', 'color', 'type', 'materials', 'media', 'start']

test('the guide renders all three brand families and links to both stories', async ({ page }) => {
  await page.goto('./')
  // A missing face can still pass document.fonts.check() through a system fallback.
  const rendered = await page.evaluate(async () => {
    await document.fonts.ready
    return ['.cover p', '.cover h1', '.edition'].map((selector) => {
      const style = getComputedStyle(document.querySelector(selector)!)
      const family = style.fontFamily.split(',')[0].replaceAll('"', '')
      return [...document.fonts].find(
        (font) => font.family === family && font.weight === style.fontWeight && font.status === 'loaded',
      )?.family
    })
  })
  expect(rendered).toEqual(['NG-SOS Sans', 'NG-SOS Signal', 'NG-SOS Compact'])
  await expect(page.locator('.cover a[lang="cs"]')).toHaveAttribute('href', /\/brand\/cs\/$/)
  await page.locator('.cover').getByRole('link', { name: 'Brand story' }).click()
  await expect(page.locator('#intro')).toBeVisible()
  await expect(page.locator('#previous')).toBeDisabled()
})

test('keyboard navigation preserves the chapter across languages and restarts in Czech', async ({ page }) => {
  await page.goto('brand/#logo')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('PageDown')
  await expect(page.locator('nav [aria-current="step"]')).toHaveAttribute('href', '#type')
  await page.getByRole('link', { name: 'Česky' }).click()
  await expect(page).toHaveURL(/\/brand\/cs\/#type$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  await expect(page.locator('#type h2')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#color')).toBeVisible()
  await page.keyboard.press('End')
  await expect(page.locator('#counter')).toHaveText('08 / 08')
  await page.getByRole('button', { name: 'Od začátku' }).press('Enter')
  await expect(page).toHaveURL(/\/brand\/cs\/#intro$/)
  await expect(page.locator('#intro')).toBeVisible()
  await expect(page.locator('#previous')).toBeDisabled()
})

for (const path of ['brand/', 'brand/cs/']) {
  test(`one call links to all four formats in the language of ${path}`, async ({ page }) => {
    const cs = path === 'brand/cs/'
    const media = cs ? '/media/cs/' : '/media/'
    const artwork = cs ? '/media/v1/cs/' : '/media/v1/en/'
    await page.goto(path + '#materials')
    await page.locator('#next').click()
    const chapter = page.locator('#media')
    await expect(chapter).toBeVisible()
    await expect(chapter).toContainText(cs ? 'žluté schody' : 'yellow stairs')
    await expect(chapter.locator(`a[href$="${media}#video"]`)).toBeVisible()
    for (const [id, file, ratio] of [
      ['slides', 'slide-3.webp', 16 / 9],
      ['reel', 'reel.webp', 9 / 16],
      ['social', 'post-2.png', 4 / 5],
    ] as const) {
      const image = chapter.locator(`a[href$="${media}#${id}"] img[src$="${artwork}${file}"]`)
      await expect(image).toBeVisible()
      await expect(image).toHaveAttribute('alt', /\S/)
      const size = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode()
        return img.naturalWidth / img.naturalHeight
      })
      expect(size, id).toBeCloseTo(ratio, 2)
    }
    for (const [width, height] of [
      [1024, 600],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height })
      const overflow = await page.locator('main').evaluate(async (main) => {
        await document.fonts.ready
        return main.scrollHeight - main.clientHeight
      })
      expect(overflow, `${width} × ${height}`).toBeLessThanOrEqual(1)
    }
  })

  test(`the full Benešov panel matches the language of ${path}`, async ({ page }) => {
    const lang = path === 'brand/cs/' ? 'cs' : 'en'
    await page.goto(path + '#materials')
    const card = page.locator('#materials .roll-up')
    await expect(card).toHaveAttribute('href', new RegExp('/templates/roll-up/\\?lang=' + lang + '$'))
    const artwork = card.frameLocator('iframe')
    await expect(artwork.locator('h1 [lang]:visible')).toHaveAttribute('lang', lang)

    for (const [width, height, media] of [
      [320, 720, 'screen'],
      [960, 1280, 'screen'],
      [1280, 720, 'print'],
    ] as const) {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ media })
      const holder = (await card.locator('div').boundingBox())!
      const panel = (await artwork.locator('.stand').boundingBox())!
      const view = `${width} × ${height} · ${media}`
      expect(panel.width / panel.height, view).toBeCloseTo(850 / 2000, 3)
      expect(panel.height, view).toBeGreaterThan(holder.height * 0.85)
      expect(panel.y, view).toBeGreaterThanOrEqual(holder.y - 1)
      expect(panel.y + panel.height, view).toBeLessThanOrEqual(holder.y + holder.height + 1)
    }
  })

  test(`all chapters fit a 320px screen in ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    await page.goto(path)
    for (const chapter of chapters) {
      if (chapter !== 'intro') await page.locator('#next').click()
      await expect(page.locator('main > section:visible')).toHaveAttribute('id', chapter)
      const overflow = await page.locator('main').evaluate(async (main) => {
        await document.fonts.ready
        return Math.max(
          main.scrollWidth - main.clientWidth,
          document.documentElement.scrollWidth - innerWidth,
        )
      })
      expect(overflow, chapter).toBeLessThanOrEqual(0)
    }
  })
}

test('the standalone story and team downloads are readable without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  await page.goto('brand/cs/')
  await expect(page.locator('main > section:visible')).toHaveCount(chapters.length)
  await expect(page.locator('footer')).toBeHidden()
  await expect(page.locator('#language')).toHaveAttribute('href', /\/brand\/$/)
  const files = page.locator('#start a[download]')
  await expect(files).toHaveCount(3)
  for (const link of await files.all()) {
    await expect(link).toBeVisible()
    const file = await page.request.get(await link.evaluate((a: HTMLAnchorElement) => a.href))
    expect(file.ok(), file.url()).toBe(true)
  }
  await page.close()
})

test('presenter controls work and the eight chapters print at 16:9', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('brand/cs/')
  const full = page.locator('#full')
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await full.click()
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true)
    await full.click()
    await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false)
  }
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.print = 'requested')
  })
  await page.locator('#print').click()
  await expect(page.locator('body')).toHaveAttribute('data-print', 'requested')
  for (const chapter of chapters) {
    await page.locator('nav a[href="#' + chapter + '"]').click()
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('main > section:visible')).toHaveAttribute('id', chapter)
    expect(
      await page.locator('main').evaluate((el) => el.scrollHeight - el.clientHeight),
      chapter,
    ).toBeLessThanOrEqual(1)
  }
  const bytes = await page.pdf({ printBackground: true, preferCSSPageSize: true })
  const pdf = bytes.toString('latin1')
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(chapters.length)
  expect(pdf).toMatch(/\/MediaBox\s*\[0 0 960 540\]/)
})
