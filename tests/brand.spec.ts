import { expect, test } from '@playwright/test'

test('the homepage leads directly to the specification and examples by output', async ({ page }) => {
  await page.goto('./')
  const cover = page.locator('.cover')
  await expect(cover.getByRole('link', { name: 'For AI agents' })).toHaveAttribute('href', /\/agents\/$/)
  await expect(page.getByRole('link', { name: /Word document/ })).toHaveAttribute(
    'href', /\/foundations\/typography\/#documents$/,
  )
  await expect(page.getByRole('link', { name: /Conference roll-up/ })).toHaveAttribute(
    'href', /\/templates\/roll-up\/$/,
  )
  await cover.getByRole('link', { name: 'Brand specifications' }).click()
  await expect(page.getByRole('heading', { name: 'Brand specifications', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Gradient angle and stops' }).click()
  await expect(page.locator('#gradient code')).toHaveText(
    'background: linear-gradient(90deg, #50000D 0%, #E50025 50%, #FC062E 100%);',
  )
})

test('the agent handoff exposes the homepage URL and the implementation guide', async ({ page }) => {
  await page.goto('agents/')
  const canonical = await page.locator('link[rel=canonical]').getAttribute('href')
  const home = new URL('../', canonical!)
  await expect(page.getByRole('button', { name: 'Copy design link' })).toHaveAttribute('data-copy', home.href)
  await expect(page.getByRole('link', { name: 'Read the implementation guide' })).toHaveAttribute(
    'href', /\/design-system\.md$/,
  )
  await expect(page.getByRole('link', { name: 'Word template · DOTX' })).toHaveAttribute('href', /\/NG-SOS\.dotx$/)
  await expect(page.getByRole('link', { name: 'Editable roll-up kit · ZIP' })).toHaveAttribute(
    'href', /\/ng-sos-roll-ups\.zip$/,
  )
})

test('the draft serves only the current guide pages', async ({ request }) => {
  for (const route of ['brand/', 'cs/', 'brand/cs/', 'media/cs/', 'portal/typography/cs/']) {
    const response = await request.get(route, { maxRedirects: 0 })
    expect(response.status(), route).toBe(404)
  }
})
