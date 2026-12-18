import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { templates } from '../src/templates/index.mjs'

test('standalone templates fit narrow screens and gallery frames', async ({ page }) => {
  for (const { title, file, width, height, status } of templates) {
    await test.step(title, async () => {
      await page.setViewportSize({ width: 320, height: 700 })
      await page.goto(file)
      await expect(page.getByRole('main')).toContainText(status, { ignoreCase: true })
      const audit = await new AxeBuilder({ page }).analyze()
      expect(audit.violations).toEqual([])

      await page.locator('.guide summary').click()
      for (const size of ['100%', '200%']) {
        await page.evaluate((value) => {
          document.documentElement.style.fontSize = value
        }, size)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
      }

      // The gallery uses an inert, proportional iframe for each example.
      const frameHeight = Math.round((320 * height) / width)
      await page.setViewportSize({ width: 320, height: frameHeight })
      await page.goto(file.replace('.html', '.preview.html'))
      await page.evaluate(() => {
        document.documentElement.style.fontSize = ''
      })
      await expect(page.locator('.guide')).toBeHidden()
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
        frameHeight + 1,
      )
    })
  }
})

test('each embedded logo is the unchanged released variant', async ({ page, request }) => {
  const { logos }: { logos: { id: string; svg: string }[] } = JSON.parse(
    await readFile('src/generated/press.json', 'utf8'),
  )
  for (const { file, masters } of templates) {
    await page.goto(file)
    const release = masters.map((id) => logos.find((logo) => logo.id === id)).find(Boolean)
    const image = page.locator('img.mark')
    await expect(image).toHaveCount(release ? 1 : 0)
    if (!release) continue
    const response = await request.get(release.svg)
    expect(response.ok()).toBe(true)
    await expect(image).toHaveAttribute('data-variant', release.id)
    await expect(image).toHaveAttribute(
      'src',
      'data:image/svg+xml;base64,' + (await response.body()).toString('base64'),
    )
    const padding = await image.evaluate((element) => {
      const css = getComputedStyle(element)
      return [css.paddingTop, css.paddingBottom, css.paddingLeft, css.paddingRight].map(
        (p) => parseFloat(p) / parseFloat(css.width),
      )
    })
    // Regression check for these layouts. The N still needs a visual check after master changes.
    expect(Math.min(...padding)).toBeCloseTo(0.18)
  }
})

test('workshop examples respond to keyboard input', async ({ page }) => {
  await page.goto('templates/v1/web.html')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('main details[open]')).toHaveCount(1)

  await page.goto('templates/v1/app.html')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(page.getByRole('status')).toHaveText('1 of 4 steps complete')

  await page.goto('templates/v1/slides.html')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: 'Speaker' })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('status')).toHaveText('3 / 3')
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('status')).toHaveText('2 / 3')

  for (const id of ['mug', 't-shirt']) {
    await page.goto(`templates/v1/${id}.html`)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await expect(page.getByLabel('Flat artwork')).toBeChecked()
    await expect(page.locator('.flat')).toBeVisible()
    await expect(page.locator('.mockup')).toBeHidden()
  }
})

test('print layouts keep the intended page count and size', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF export requires Chromium')
  // Chromium writes a MediaBox in points per page. Allow 1 point for rounding.
  for (const [id, count, width, height] of [
    ['a4', 1, 595.28, 841.89],
    ['roll-up', 1, 2409.45, 5669.29],
    ['slides', 3, 720, 405],
  ] as const) {
    await page.goto(`templates/v1/${id}.html`)
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    const pages = [...pdf.toString('latin1').matchAll(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/g)]
    expect(pages, id).toHaveLength(count)
    for (const [, w, h] of pages) {
      expect(Math.abs(Number(w) - width)).toBeLessThan(1)
      expect(Math.abs(Number(h) - height)).toBeLessThan(1)
    }
  }
})
