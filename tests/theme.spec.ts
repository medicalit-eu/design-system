import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { menu } from '../src/data/content.mjs'
import { templates } from '../src/templates/index.mjs'

test('mobile appearance follows the system before scripts and leaves the brand artwork unchanged', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    viewport: { width: 393, height: 854 },
    colorScheme: 'light',
    javaScriptEnabled: false,
  })
  await page.goto('./')
  const root = page.locator('html')
  const header = page.locator('.brand img')
  const currentLogo = () => header.evaluate((img: HTMLImageElement) => img.currentSrc)
  const artwork = () =>
    page.locator('.identity').evaluate((el) => ({
      color: getComputedStyle(el).backgroundColor,
      background: getComputedStyle(el).backgroundImage,
      decoration: getComputedStyle(el, '::after').content,
      logo: el.querySelector('img')!.currentSrc,
    }))
  const light = await artwork()
  expect(light.color).toBe('rgb(80, 0, 13)')
  expect(light.background).toBe('none')
  expect(light.decoration).toBe('none')
  expect(light.logo).toMatch(/white-on-dark\.svg$/)
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark')
  await expect(root).toHaveCSS('color-scheme', 'light dark')
  await expect.poll(currentLogo).toMatch(/primary-on-light\.svg$/)
  await expect(page.locator('.cover h1')).toHaveCSS('background-image', /linear-gradient/)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveCSS('background-color', 'rgb(22, 25, 29)')
  await expect.poll(currentLogo).toBe(light.logo)
  await expect(page.locator('.cover h1')).toHaveCSS('color', 'rgb(248, 250, 253)')
  await expect(page.locator('.cover .action')).toHaveCSS('background-color', 'rgb(229, 0, 37)')
  await expect(page.locator('.cover .action')).toHaveCSS('color', 'rgb(254, 254, 254)')
  expect(await artwork()).toEqual(light)
  for (const width of [393, 920]) {
    await page.setViewportSize({ width, height: 1035 })
    const offset = await page.locator('.identity').evaluate((el) => {
      const panel = el.getBoundingClientRect()
      const logo = el.querySelector('img')!.getBoundingClientRect()
      return Math.abs(logo.top - panel.top - (panel.bottom - logo.bottom))
    })
    expect(offset).toBeLessThan(1)
    expect(await artwork()).toEqual(light)
  }
  await page.emulateMedia({ colorScheme: 'light' })
  await expect.poll(currentLogo).toMatch(/primary-on-light\.svg$/)
  await expect(root).toHaveCSS('background-color', 'rgb(254, 254, 254)')
  expect(await artwork()).toEqual(light)
  await page.close()
})

test('dark mode keeps the actual logo variants, colors and type samples on their specified backgrounds', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('foundations/logo/')
  await expect(page.locator('.art.primary-on-light')).toHaveCSS('background-color', 'rgb(254, 254, 254)')
  await expect(page.locator('.art.white-on-dark')).toHaveCSS('background-color', 'rgb(33, 37, 41)')
  await page.goto('foundations/color/')
  const swatches = () =>
    page
      .locator('.swatches article > div')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor))
  const colors = await swatches()
  expect(colors.length).toBeGreaterThanOrEqual(5)
  await expect(page.locator('.headline-sample')).toHaveCSS('background-color', 'rgb(254, 254, 254)')
  await page.emulateMedia({ colorScheme: 'light' })
  expect(await swatches()).toEqual(colors)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('foundations/typography/#try')
  await page.getByRole('button', { name: 'Gradient text on white' }).click()
  await expect(page.locator('#specimen')).toHaveCSS('background-color', 'rgb(254, 254, 254)')
  await expect(page.locator('#big')).toHaveCSS('background-image', /linear-gradient/)
  await expect(page.locator('#custom-text')).toHaveCSS('background-color', 'rgb(22, 25, 29)')
  await page.getByRole('button', { name: 'Dark background' }).click()
  await expect(page.locator('#specimen')).toHaveCSS('background-color', 'rgb(33, 37, 41)')
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(254, 254, 254)')
})

test('dark guide supports mobile navigation, search and readable text across the catalogue', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.setViewportSize({ width: 393, height: 854 })
  const audit = async (path: string) => {
    const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
    expect.soft(violations, path).toEqual([])
  }
  await page.goto('./')
  await page.locator('.mobile-toggle').click()
  await expect(page.locator('#sidebar')).toHaveCSS('background-color', 'rgb(22, 25, 29)')
  await audit('navigation')
  await page.locator('.mobile-toggle').click()
  await page.locator('.search').click()
  await expect(page.locator('#find')).toHaveCSS('background-color', 'rgb(22, 25, 29)')
  await audit('search')
  await page.keyboard.press('Escape')
  const routes = [
    ...menu.flatMap((section) => section.items.map(([, path]) => path)),
    ...templates.map(({ id }) => 'templates/' + id + '/'),
  ]
  for (const path of routes) {
    await page.goto(path || './')
    await expect(page.locator('main h1')).toBeVisible()
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(22, 25, 29)')
    await audit(path || 'home')
  }
})

test('standalone artwork declares its own fixed canvas, including previews', async ({ request }) => {
  const samples = templates.flatMap(({ file }) => [file, file.replace('.html', '.preview.html')])
  for (const format of ['slides', 'chat', 'video', 'posts', 'reel'])
    samples.push('templates/v1/' + format + '.cs.html')
  for (const path of samples) {
    const response = await request.get(path)
    expect(response.ok(), path).toBe(true)
    const scheme = path.startsWith('templates/v1/app.') ? 'light dark' : 'only light'
    expect((await response.text()).slice(0, 500), path).toContain(
      '<meta name="color-scheme" content="' + scheme + '">',
    )
  }
})

test('Storybook switches its chrome independently of the product preview', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('storybook/?path=/story/reference-buttons--example')
  const logo = page.locator('img[alt="NG-SOS Design System"]')
  await expect(logo).toHaveAttribute('src', /white-on-dark\.svg$/)
  const frame = page.frameLocator('#storybook-preview-iframe')
  await expect(frame.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'only light')
  const save = frame.getByRole('button', { name: 'Save draft' })
  await expect(save).toHaveCSS('background-color', 'rgb(56, 73, 81)')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(logo).toHaveAttribute('src', /primary-on-light\.svg$/)
  await expect(save).toHaveCSS('background-color', 'rgb(56, 73, 81)')
})
