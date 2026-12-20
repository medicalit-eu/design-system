import { expect, test } from '@playwright/test'

test('the three exact styles can be checked locally without sending results', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('foundations/typography/#check-fonts')
  const panel = page.locator('#check-fonts')
  const check = panel.getByRole('button', { name: 'Check local fonts' })
  await expect(check).toBeVisible()
  await expect(panel.getByText('Unchecked')).toHaveCount(3)
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await context.setOffline(true)
  await check.press('Enter')
  await expect(panel.getByRole('status')).toContainText(/^[0-3] of 3 styles detected/)
  await expect(panel.getByText(/^(Available|Undetected)$/)).toHaveCount(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(requests).toEqual([])
})

test('the font check distinguishes individual styles and handles reactivation', async ({ page }) => {
  await page.addInitScript(() => {
    let calls = 0
    FontFace.prototype.load = async function () {
      if (this.family === 'LocalArticulatCheck' && ++calls === 2) throw new Error('test missing face')
      return this
    }
  })
  await page.goto('foundations/typography/')
  const panel = page.locator('#check-fonts')
  const check = panel.getByRole('button', { name: 'Check local fonts' })
  await check.click()
  await expect(panel.locator('[data-face="ArticulatCF-Medium"]')).toContainText('Undetected')
  await expect(panel.getByRole('status')).toContainText('2 of 3')
  await check.click()
  await expect(panel.getByRole('status')).toContainText('3 of 3')
})

test('specimen compares the same local input, including Central European accents', async ({ page }) => {
  await page.goto('foundations/typography/#try')
  const specimen = page.locator('#specimen')
  const chosen = page.locator('#big')
  await page.locator('#type-family').selectOption('Signal')
  await page.locator('#type-weight').selectOption('600')
  await page.locator('#italic').press('Enter')
  await page.getByRole('button', { name: 'Česky' }).click()
  await expect(chosen).toHaveAttribute('lang', 'cs')
  await expect(chosen).toHaveCSS('font-family', /NG-SOS Signal/)
  await expect(chosen).toHaveCSS('font-style', 'italic')
  await expect(chosen).toHaveCSS('font-weight', '600')
  await expect(page.locator('[data-preview]')).toHaveText(Array(3).fill('Příjezd k východní bráně'))
  const status = await page.evaluate(async () => {
    await document.fonts.ready
    return ['Sans', 'Signal', 'Compact'].map((face) =>
      document.fonts.check('italic 600 32px "NG-SOS ' + face + '"', 'ěšŤ'),
    )
  })
  expect(status).toEqual([true, true, true])
  await page.getByRole('button', { name: 'Dark background' }).click()
  await expect(specimen).toHaveAttribute('data-paper', 'ink')
  await page.locator('#size').press('Home')
  await expect(chosen).toHaveCSS('font-size', '14px')
  const input = 'Ľavý vchod <b>10:01</b>'
  await page.locator('#custom-text').fill(input)
  await expect(page.locator('[data-preview]')).toHaveText(Array(3).fill(input))
  await expect(chosen.locator('b')).toHaveCount(0)
  await page.locator('#reset-type').click()
  await expect(chosen).toHaveText('Listen first.')
  await expect(specimen).toHaveAttribute('data-paper', 'gradient')
  await expect(chosen).toHaveCSS('font-style', 'normal')
})

test('the brand gradient can move from the background to the letters on white', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('foundations/typography/#try')
  const stage = page.locator('#specimen')
  const text = page.locator('#big')
  const toggle = page.getByRole('button', { name: 'Gradient text on white' })
  const white = await stage.evaluate((el) => getComputedStyle(el).color)
  const gradient = await stage.evaluate((el) => getComputedStyle(el).backgroundImage)
  expect(gradient).toContain('linear-gradient')
  await toggle.press('Enter')
  await page.locator('#type-family').selectOption('Compact')
  await page.getByRole('button', { name: 'Česky' }).click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(stage).toHaveCSS('background-color', white)
  await expect(stage).toHaveCSS('background-image', 'none')
  await expect(text).toHaveCSS('background-image', gradient)
  await expect(text).toHaveCSS('background-clip', 'text')
  await page.emulateMedia({ forcedColors: 'active' })
  await expect(text).not.toHaveCSS('-webkit-text-fill-color', 'rgba(0, 0, 0, 0)')
  await page.emulateMedia({ forcedColors: 'none' })
  await page.locator('#reset-type').click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(stage).toHaveCSS('background-image', gradient)
  await expect(text).toHaveCSS('background-image', 'none')
})

test('letterforms, dispatcher details and product lettering are interactive at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('foundations/typography/#letters')
  const outlines = page.locator('#letters .outline')
  const before = await outlines.evaluateAll((els) => els.map((el) => el.getAttribute('d')))
  await page.locator('[data-key="Ř"]').press('Enter')
  const after = await outlines.evaluateAll((els) => els.map((el) => el.getAttribute('d')))
  expect(after).toHaveLength(3)
  after.forEach((value, i) => expect(value).not.toEqual(before[i]))
  await expect(page.locator('#observation')).toContainText('caron')
  await page.locator('[data-mode=chat]').click()
  await expect(page.locator('#dispatch-result')).toContainText('12 px')
  await expect(page.locator('#portal .trial .id')).toHaveCSS('font-family', /NG-SOS Dispatch/)
  await expect(page.locator('#portal .trial .message')).toHaveCSS('font-family', /^"Open Sans"/)
  await page.locator('#logotype button').last().click()
  for (const img of await page.locator('.marks img').all()) {
    await expect(img).toHaveAttribute('src', /-white.svg$/)
    await img.evaluate((el: HTMLImageElement) => el.decode())
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('the same Word template is available without scripts in the guide and gallery', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  for (const path of ['foundations/typography/', 'templates/']) {
    await page.goto(path)
    const template = page.locator('main a[href$=".dotx"]')
    await expect(template).toHaveCount(1)
    await expect(template).toHaveAttribute('href', /\/type-examples\/NG-SOS\.dotx$/)
    await expect(template).toBeVisible()
    await expect(page.locator('main a[href$=".docx"]')).toHaveCount(0)
  }
  await page.close()
})
