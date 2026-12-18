import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { applications } from '../src/data/applications'
import catalog from '../src/generated/catalog.json' with { type: 'json' }

test('navigation exposes each override at its generated permission level and only approved listings', async ({
  page,
}) => {
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: 'Guide' })
  await nav.getByRole('link', { name: 'Core and apps' }).click()
  const table = page.getByRole('table', { name: 'Override permissions' })
  for (const permission of ['none', 'app', 'tenant']) {
    const row = table.getByRole('row').filter({ has: page.getByText(permission, { exact: true }) })
    await row.locator('summary').press('Enter')
    const expected = catalog.permissions.filter((item) => item.override === permission)
    expect(expected.length).toBeGreaterThan(0)
    await expect(row.locator('dt')).toHaveText(expected.map((item) => item.path))
    await row.locator('summary').press('Enter')
  }
  await nav.getByRole('link', { name: 'Applications' }).click()
  const portal = page
    .getByRole('article')
    .filter({ has: page.getByRole('heading', { name: 'NG-SOS Portal', exact: true }) })
  await expect(portal).toContainText('2.0.0 · Local pilot')
  await expect(portal.getByRole('link')).toHaveCount(0)
  const published = applications.filter((app) => app.approved === true)
  const cards = page.getByRole('article')
  await expect(cards).toHaveCount(published.length)
  if (published.length === 0) await expect(page.getByText('No public entries yet')).toBeVisible()
  for (const [index, app] of published.entries()) {
    const card = cards.nth(index)
    for (const value of [
      app.name,
      app.description,
      app.technology,
      app.coreVersion,
      ...app.overrides,
      ...app.exceptions,
    ])
      await expect(card).toContainText(value)
    const link = card.getByRole('link')
    if (app.storybook?.public === true) await expect(link).toHaveAttribute('href', app.storybook.url)
    else await expect(link).toHaveCount(0)
  }
})

for (const path of ['portal/', 'templates/v1/app.html']) {
  test(path + ' preserves search and keyboard focus across layout changes', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(path)
    const search = page.getByRole('searchbox', { name: 'Search documents' })
    const detail = page.getByRole('article', { name: 'Document detail' })
    await expect(detail).toBeVisible()
    await search.fill('guide')
    await expect(page.getByRole('status')).toHaveText('2 documents')
    const result = page.getByRole('button', { name: /Venue guide/ })
    await result.press('Enter')
    await expect(detail.getByRole('heading', { name: 'Venue guide' })).toBeVisible()
    const back = page.getByRole('button', { name: 'Back to list' })
    await expect(back).toBeFocused()
    await page.setViewportSize({ width: 320, height: 720 })
    await expect(search).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(detail).toBeHidden()
    await expect(search).toHaveValue('guide')
    await expect(result).toBeFocused()
    await result.press('Space')
    await back.click()
    await expect(result).toBeFocused()
  })
}

test('the sample tenant changes the header without changing actions or feedback', async ({ page }) => {
  await page.goto('portal/')
  await page.getByLabel('Example state').selectOption('error')
  const header = page.locator('.work-header')
  const retry = page.getByRole('button', { name: 'Try again' })
  const background = (el: HTMLElement | SVGElement) => getComputedStyle(el).backgroundColor
  const initial = await header.evaluate(background)
  const action = await retry.evaluate(background)
  const alert = await page.getByRole('alert').evaluate(background)
  const tenant = page.getByLabel('Sample tenant header')
  await tenant.check()
  await expect(header).not.toHaveCSS('background-color', initial)
  await expect(retry).toHaveCSS('background-color', action)
  await expect(page.getByRole('alert')).toHaveCSS('background-color', alert)
  await tenant.uncheck()
  await expect(header).toHaveCSS('background-color', initial)
})

test('recovery from loading, no matches and failure returns focus to search', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('templates/v1/app.html')
  const search = page.getByLabel('Search documents')
  for (const [view, role, message, action] of [
    ['loading', 'status', 'Loading documents', 'Finish loading'],
    ['empty', 'status', 'No documents match', 'Clear search'],
    ['error', 'alert', 'Documents could not be loaded', 'Try again'],
  ] as const) {
    await page.getByLabel('Example state').selectOption(view)
    await expect(page.getByRole(role)).toContainText(message)
    await page.getByRole('button', { name: action }).press('Enter')
    await expect(search).toBeFocused()
    await expect(search).toHaveValue('')
    await expect(page.getByRole('status')).toHaveText('4 documents')
  }
  await search.fill('zzzz')
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(search).toBeFocused()
})

test('the initial search stays disabled until the workspace is ready', async ({ page }) => {
  let resume!: () => void
  const allowed = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/_astro/*.js', async (route) => {
    await allowed
    await route.continue()
  })
  await page.goto('portal/', { waitUntil: 'commit' })
  const search = page.getByLabel('Search documents')
  try {
    await expect(search).toBeVisible()
    await expect(search).toBeDisabled()
  } finally {
    resume()
  }
  await expect(search).toBeEnabled()
})

test('the pre-rendered table and list stay readable before scripts load', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.route('**/_astro/*.js', (route) => route.abort())
  for (const path of ['components/', 'portal/']) {
    await page.goto(path)
    if (path === 'components/') {
      const table = page.getByRole('region', { name: 'Drafts', exact: true })
      await table.focus()
      await expect(table).toBeFocused()
    } else await expect(page.getByRole('button', { name: /Field guide/ })).toBeVisible()
    const result = await new AxeBuilder({ page }).analyze()
    expect(result.violations).toEqual([])
  }
})

test('the guide links to the generic Storybook detail', async ({ page }) => {
  await page.goto('portal/')
  await page.locator('a[href*="patterns-workspace--detail"]').click()
  const frame = page.frameLocator('#storybook-preview-iframe')
  await expect(frame.getByRole('button', { name: 'Back to list' })).toBeVisible({ timeout: 15000 })
})
