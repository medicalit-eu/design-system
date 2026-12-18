import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const portal = (state: string) =>
  'storybook/iframe.html?viewMode=story&globals=a11y.manual:!true&id=portal-workspace--' + state
const app = 'templates/v1/app.html'

test('the archive preserves the operator layout and the full map surface', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(app)
  const list = page.getByRole('region', { name: 'Incident results' })
  const canvas = page.locator('.portal-map-area .portal-canvas')
  const entries = list.getByRole('link')
  await expect(page.getByRole('table')).toHaveCount(0)
  await expect(entries).toHaveCount(12)
  await expect(entries.nth(1)).toContainText('+1 202 555 0141')
  await expect(entries.nth(1)).toContainText(/10:37\s*AM, 23 minutes ago/)
  await expect(entries.nth(1)).toContainText('Workshop B, Campus')
  await expect(list.locator('.portal-counts strong')).toHaveText(['12', '5'])
  await page.evaluate(() => document.fonts.ready)
  await expect(list).toHaveCSS('width', '500px')
  await expect(entries.first()).toHaveCSS('height', '93px')
  await expect(entries.nth(4)).toBeInViewport({ ratio: 1 })
  await expect(canvas).toBeVisible()
  expect(await canvas.boundingBox()).toMatchObject({ width: 762, height: 551 })
  await list.evaluate((e) => (e.scrollTop = 515))
  expect(await canvas.boundingBox()).toMatchObject({ width: 762, height: 551 })
  await page.setViewportSize({ width: 1920, height: 1080 })
  expect(await canvas.boundingBox()).toMatchObject({ width: 1402, height: 911 })
  await page.setViewportSize({ width: 992, height: 720 })
  await expect(canvas).toBeVisible()
  await page.setViewportSize({ width: 991, height: 720 })
  await expect(canvas).toBeHidden()
  await expect(list).toHaveCSS('width', '991px')
})

test('filters, keyboard navigation and a closed record preserve the operator’s place', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(portal('archive'))
  const results = page.getByRole('region', { name: 'Incident results' })
  const links = results.getByRole('link')
  await expect(links).toHaveCount(12)
  const audit = await new AxeBuilder({ page }).include('.ng-portal').analyze()
  expect(audit.violations).toEqual([])
  const phone = page.getByRole('textbox', { name: 'Phone no.' })
  await phone.fill('555 01')
  await phone.press('Enter')
  await links.last().focus()
  const position = await results.evaluate((el) => el.scrollTop)
  expect(position).toBeGreaterThan(0)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('link', { name: 'Back to archive' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(links.last()).toBeFocused()
  expect(await results.evaluate((el) => el.scrollTop)).toBe(position)
  await expect(phone).toHaveValue('555 01')
  await phone.fill('')
  const note = page.getByRole('textbox', { name: 'Note' })
  await note.fill('entrance')
  await note.press('Enter')
  await expect(links).toHaveCount(2)
  await expect(page.locator('.portal-marker')).toHaveCount(2)
  await links.last().press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Incident closed')).toBeVisible()
  await expect(page.getByText('EX-1041 · Workshop B').first()).toBeVisible()
  await expect(page.getByRole('region', { name: 'Chat history' })).toContainText('I am outside Workshop B.')
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled()
  await expect(page.getByRole('region', { name: 'Caller details' })).toContainText(
    'Caller confirmed the east entrance',
  )
  await expect(page.getByRole('region', { name: 'Training map' }).locator('.portal-canvas')).toHaveCSS(
    'width',
    '458px',
  )
  expect((await new AxeBuilder({ page }).include('.ng-portal').analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Share with crew' }).click()
  await expect(page.getByRole('dialog', { name: 'Share with crew' }).getByRole('textbox')).toHaveValue(
    /incident=EX-1041/,
  )
  await page.keyboard.press('Escape')
  await expect(page.getByText('Incident closed')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(links.first()).toBeFocused()
  await expect(note).toHaveValue('entrance')
  await note.fill('')
  const name = page.getByRole('textbox', { name: "Caller's name" })
  await name.fill('alex')
  await name.press('Enter')
  await expect(links).toHaveCount(1)
  await expect(links).toContainText('Workshop A')
})

test('map pins preview in place, restore focus and retain zoom and layers', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto(app)
  const map = page.getByRole('region', { name: 'Training map' })
  const pin = map.getByRole('button', { name: 'Preview EX-1041 at Workshop B' })
  await pin.click()
  await expect(map.getByRole('dialog')).toContainText('0141')
  await expect(page.getByRole('region', { name: 'Incident results' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(pin).toBeFocused()
  await map.getByRole('button', { name: 'Map layers' }).click()
  await map.getByRole('checkbox', { name: 'Place names' }).check()
  await page.keyboard.press('Escape')
  await map.getByRole('button', { name: 'Zoom in' }).click()
  await pin.press('Enter')
  const link = map.getByRole('link', { name: 'Go to incident' })
  await expect(link).toHaveAttribute('href', /incident=EX-1041/)
  await link.press('Enter')
  await expect(page.getByRole('link', { name: 'Back to archive' })).toBeFocused()
  await page.goBack()
  await expect(pin).toBeFocused()
  await expect(map.getByText('Campus', { exact: true })).toBeVisible()
  await expect(map.getByRole('button', { name: 'Zoom out' })).toBeEnabled()
  await page.goForward()
  await page.getByRole('link', { name: 'Back to archive' }).click()
  await expect(pin).toBeFocused()
})

test('narrow archive keeps the filter dialog and five detail panels', async ({ page }) => {
  await page.setViewportSize({ width: 951, height: 1035 })
  await page.goto(portal('archive'))
  const toggle = page.getByRole('button', { name: /Incidents from/ })
  await expect(page.getByRole('region', { name: 'Training map' })).toHaveCount(0)
  await toggle.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Filter' })
  await dialog.getByLabel('Date to').fill('2026-09-21')
  await dialog.getByRole('button', { name: 'Filter', exact: true }).press('Enter')
  await expect(toggle).toBeFocused()
  const results = page.getByRole('region', { name: 'Incident results' })
  await expect(results.getByRole('link')).toHaveCount(4)
  await page.setViewportSize({ width: 320, height: 760 })
  await page.emulateMedia({ forcedColors: 'active' })
  await toggle.press('Enter')
  await dialog.getByLabel('Phone no.').fill('0131')
  await dialog.getByLabel('Phone no.').press('Enter')
  await expect(results.getByRole('link')).toHaveCount(1)
  await results.getByRole('link').press('Enter')
  const panels = page.getByRole('group', { name: 'Incident panels' })
  await expect(panels.getByRole('button')).toHaveCount(5)
  await panels.getByRole('button', { name: 'Map' }).press('Enter')
  await page.getByRole('button', { name: 'Zoom in' }).press('Enter')
  const sources = page.getByRole('switch', { name: 'Location sources' })
  await sources.press('Space')
  await expect(sources).toBeChecked()
  await panels.getByRole('button', { name: 'Chat' }).press('Enter')
  await expect(page.getByRole('region', { name: 'Chat history' })).toBeVisible()
  await panels.getByRole('button', { name: 'More' }).press('Enter')
  await expect(page.getByRole('button', { name: 'Share with crew' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(results.getByRole('link')).toBeFocused()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('button', { name: 'Checklists' }).press('Enter')
  await page.getByRole('checkbox', { name: 'Inspect a pin on the map' }).press('Space')
  await expect(page.getByRole('status')).toHaveText('1 of 4 complete')
  await page.getByRole('button', { name: 'Reset checklist' }).press('Enter')
  await expect(page.getByRole('status')).toHaveText('0 of 4 complete')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('archive shows a recovery action for each non-data state', async ({ page }) => {
  for (const [phase, role, message, action] of [
    ['loading', 'status', 'Loading sample incidents…', 'Finish loading'],
    ['empty', 'status', 'No incidents match these filters.', 'Clear filters'],
    ['error', 'alert', 'Could not load the sample archive.', 'Retry'],
  ] as const) {
    await page.goto(portal(phase))
    const results = page.getByRole('region', { name: 'Incident results' })
    await expect(results.getByRole(role)).toHaveText(message)
    await results.getByRole('button', { name: action }).press('Enter')
    await expect(results.getByRole('link')).toHaveCount(12)
  }
})

test('the embedded guide keeps the archive and map together at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 896 })
  await page.goto('portal/')
  const workspace = page.getByRole('region', { name: 'Training workspace' })
  await expect(workspace.getByRole('region', { name: 'Training map' })).toBeVisible()
  const phone = workspace.getByRole('textbox', { name: 'Phone no.' })
  await phone.fill('0141')
  await phone.press('Enter')
  const match = workspace.getByRole('link', { name: /Workshop B/ })
  await match.press('Enter')
  await expect(workspace.getByRole('link', { name: 'Back to archive' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(match).toBeFocused()
  await expect(phone).toHaveValue('0141')
})

test('the initial filter stays disabled until the interactive workspace is ready', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  let resume!: () => void
  const allowed = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/_astro/*.js', async (route) => {
    await allowed
    await route.continue()
  })
  await page.goto('portal/', { waitUntil: 'commit' })
  const search = page.getByRole('textbox', { name: 'Note' })
  try {
    await expect(search).toBeVisible()
    await expect(search).toBeDisabled()
  } finally {
    resume()
  }
  await expect(search).toBeEnabled()
  await search.fill('entrance')
  await search.press('Enter')
  await expect(page.getByRole('region', { name: 'Incident results' }).getByRole('link')).toHaveCount(2)
  await expect(page).toHaveURL(/\/portal\/$/)
})

test('pre-rendered lists and tables remain scrollable before scripts load', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.route('**/_astro/*.js', (route) => route.abort())
  for (const [path, name] of [
    ['components/', 'Drafts'],
    ['portal/', 'Incident results'],
  ]) {
    await page.goto(path)
    const area = page.getByRole('region', { name, exact: true })
    await area.focus()
    await expect(area).toBeFocused()
    const result = await new AxeBuilder({ page }).analyze()
    expect(result.violations).toEqual([])
  }
})

test('the guide opens the full Storybook canvas and the training inbox leads to the archive', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.goto('portal/')
  await page.locator('a[href*="portal-workspace--archive"]').click()
  const frame = page.frameLocator('#storybook-preview-iframe')
  await expect(frame.getByRole('region', { name: 'Training map' })).toBeVisible({ timeout: 15000 })
  await page.goto(app)
  await page.setViewportSize({ width: 951, height: 1035 })
  await page.getByRole('button', { name: 'NG-SOS Portal' }).click()
  await expect(page.getByText('There are currently no open incidents.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'New incident' })).toBeDisabled()
  await page.getByRole('button', { name: 'Go to the incident archive' }).click()
  await expect(page.getByRole('region', { name: 'Incident results' }).getByRole('link')).toHaveCount(12)
})
