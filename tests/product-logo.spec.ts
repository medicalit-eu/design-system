import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

async function save(page: Page) {
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#generator .action').click(),
  ])
  const svg = await readFile(await file.path(), 'utf8')
  expect(svg).not.toMatch(/<text|<style|<image|<script|font-|base64|href=|url\(/i)
  const elements = [...svg.matchAll(/<(\w+)/g)].map(([, name]) => name)
  expect([...new Set(elements)]).toEqual(['svg', 'title', 'g', 'path'])
  return { svg, filename: file.suggestedFilename() }
}

test('product presets preserve the master, ink gaps and one N of clear space', async ({ page }) => {
  await page.goto('foundations/logo/#generator')
  const generator = page.locator('#generator')
  await expect(generator.locator('.output svg')).toHaveAccessibleName('NG-SOS Portal')
  await expect(generator.getByRole('button', { name: 'Portal', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const master = await readFile('assets/press/ng-sos-primary-on-light.svg', 'utf8')
  const artwork = master.slice(master.indexOf('>') + 1, master.lastIndexOf('</svg>')).trim()
  for (const [name, width] of Object.entries({
    AI: 175.19716,
    Portal: 213.09716,
    Admin: 215.18238,
  })) {
    const button = generator.getByRole('button', { name, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(generator.getByRole('textbox')).toHaveValue(name)
    const { svg, filename } = await save(page)
    expect(filename).toBe('NG-SOS-' + name + '-red.svg')
    expect(svg).toContain(artwork)
    expect(svg).toContain('viewBox="0 0 ' + width + ' 61.12"')
    expect(svg).toContain('fill="#FC062E" transform="translate(15.35572 15.56)"')
    const bounds = await generator.locator('.output g').evaluate((g) => {
      const paths = [...g.querySelectorAll('path')].slice(14)
      const ink = paths.map((p) => ({
        x: p.getBBox().x + p.transform.baseVal.getItem(0).matrix.e,
        width: p.getBBox().width,
      }))
      return { first: Math.min(...ink.map((i) => i.x)), last: Math.max(...ink.map((i) => i.x + i.width)) }
    })
    expect(bounds.first - 116).toBeCloseTo(6.6, 3)
    expect(width - bounds.last).toBeCloseTo(2 * 15.35572, 3)
  }
  expect((await new AxeBuilder({ page }).include('#generator').analyze()).violations).toEqual([])
})

test('custom Czech names export only transparent outlines, including in dark mode on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('foundations/logo/#generator')
  const generator = page.locator('#generator')
  const field = generator.getByRole('textbox', { name: 'Product name' })
  const action = generator.getByRole('button', { name: 'Download SVG outlines' })
  await expect(field).toBeEnabled()
  await page.context().setOffline(true)
  await field.fill('Při\u0301jem &   volání 112')
  await generator.getByRole('button', { name: 'White' }).click()
  await generator.getByRole('checkbox').check()
  const { svg } = await save(page)
  expect(svg).toContain('<title>NG-SOS Příjem &amp; volání 112</title>')
  expect(svg).toContain('fill="#FEFEFE"')
  expect(svg).not.toMatch(/rect|stroke=|gradient/i)
  await generator.getByRole('checkbox').uncheck()
  expect((await save(page)).svg).toEqual(svg)
  await field.fill('<logo> 📞')
  await expect(action).toBeDisabled()
  await expect(generator.getByRole('alert')).toContainText('Unsupported characters')
  await expect(generator.locator('.output svg')).toHaveCount(0)
  await field.fill('Žilina')
  await expect(action).toBeEnabled()
  await expect(generator.locator('.output svg')).toHaveAccessibleName('NG-SOS Žilina')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('the protective space of a product logo is one N beyond the product name', async ({ page }) => {
  await page.goto('foundations/logo/#protective-space')
  const figure = page.locator('#protective-space figure').filter({ has: page.getByAltText('NG-SOS Portal') })
  const box = async (selector: string) => (await figure.locator(selector).boundingBox())!
  const zone = await box('.zone')
  const file = await box('.lockup img')
  const east = await box('.east')
  const west = await box('.west')
  const scale = zone.width / 213.09716
  // The file holds the artwork and the space, so it fills the zone.
  expect(file.width).toBeCloseTo(zone.width, 0)
  expect(file.height).toBeCloseTo(61.12 * scale, 0)
  expect(west.x).toBeCloseTo(zone.x, 0)
  expect(east.x - zone.x).toBeCloseTo((213.09716 - 15.35572) * scale, 0)
  expect(east.width).toBeCloseTo(15.35572 * scale, 0)
})
