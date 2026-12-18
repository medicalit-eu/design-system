import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const portal = (state: string) =>
  'storybook/iframe.html?viewMode=story&globals=a11y.manual:!true&id=portal-workspace--' + state

test('archive filters, sort order, keyboard selection and detail preserve context', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(portal('archive'))
  const results = page.getByRole('table', { name: 'Exercises' })
  const map = page.getByRole('region', { name: 'Training map' })
  await expect(map).toBeVisible()
  await expect(results.getByRole('rowheader')).toHaveCount(12)
  await expect(results.getByRole('rowheader').first()).toHaveCSS('height', '36px')
  const audit = await new AxeBuilder({ page }).include('.ng-portal').analyze()
  expect(audit.violations).toEqual([])
  await page.getByRole('combobox', { name: 'Channel' }).selectOption('Video')
  await page.getByRole('button', { name: 'Filter', exact: true }).press('Enter')
  await expect(results.getByRole('rowheader')).toHaveCount(5)
  await page.getByRole('button', { name: 'Time', exact: true }).press('Enter')
  await expect(results.getByRole('columnheader', { name: 'Time' })).toHaveAttribute('aria-sort', 'ascending')
  await page.keyboard.press('Tab')
  await expect(results.getByRole('button', { name: 'Open EX-1031' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  const selected = results.getByRole('button', { name: 'Open EX-1032' })
  await expect(selected).toBeFocused()
  await expect(map).toContainText('Sports hall')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Back to archive' })).toBeFocused()
  const note = page.getByRole('textbox', { name: 'Local note' })
  const save = page.getByRole('button', { name: 'Save note' })
  await save.press('Enter')
  await expect(note).toBeFocused()
  await expect(note).toHaveAccessibleDescription('Enter a note before saving.')
  await note.fill('Review exercise materials.')
  await save.press('Enter')
  await expect(note).toHaveAccessibleDescription('Saved for this session.')
  await page.keyboard.press('Escape')
  await expect(selected).toBeFocused()
  await expect(results.getByRole('rowheader')).toHaveCount(5)
  await map.getByRole('button', { name: /Pin 32,/ }).click()
  await expect(note).toHaveValue('Review exercise materials.')
  await page.getByRole('button', { name: 'Back to archive' }).click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(results.getByRole('rowheader')).toHaveCount(12)
})

test('phone layout keeps filters, map, data, notes and checklist accessible', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 })
  await page.emulateMedia({ forcedColors: 'active' })
  await page.goto(portal('archive'))
  const toggle = page.getByRole('button', { name: /Filters/ })
  await toggle.press('Enter')
  await page.getByLabel('To', { exact: true }).fill('2026-09-21')
  await page.getByRole('button', { name: 'Filter', exact: true }).press('Enter')
  await expect(page.getByRole('rowheader')).toHaveCount(4)
  await expect(toggle).toContainText('21 Sept')
  await toggle.press('Enter')
  const search = page.getByRole('searchbox', { name: 'Exercise or location' })
  await search.fill('West park')
  await search.press('Enter')
  await expect(toggle).toBeFocused()
  await expect(page.getByRole('rowheader')).toHaveCount(1)
  await page.getByRole('button', { name: 'Open EX-1031' }).press('Enter')
  const panels = page.getByRole('group', { name: 'Exercise panels' })
  await panels.getByRole('button', { name: 'Map' }).press('Enter')
  await page.getByRole('button', { name: 'Zoom in' }).press('Enter')
  await expect(page.getByText('Fictional campus · 2×')).toBeVisible()
  await panels.getByRole('button', { name: 'Notes' }).press('Enter')
  await expect(page.getByRole('textbox', { name: 'Local note' })).toBeVisible()
  await panels.getByRole('button', { name: 'Data' }).press('Enter')
  await expect(page.getByText('Exercise data')).toBeVisible()
  await page.getByRole('button', { name: 'Checklists' }).press('Enter')
  await page.getByRole('checkbox', { name: 'Find one video exercise' }).press('Space')
  await expect(page.getByRole('status')).toHaveText('1 of 4 complete')
  await page.getByRole('button', { name: 'Reset checklist' }).press('Enter')
  await expect(page.getByRole('status')).toHaveText('0 of 4 complete')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('archive shows a recovery action for each non-data state', async ({ page }) => {
  for (const [phase, role, message, action] of [
    ['loading', 'status', 'Loading sample exercises…', 'Finish loading'],
    ['empty', 'status', 'No exercises match these filters.', 'Clear filters'],
    ['error', 'alert', 'Could not load the sample archive.', 'Retry'],
  ] as const) {
    await page.goto(portal(phase))
    const results = page.getByRole('region', { name: 'Exercise results' })
    await expect(results.getByRole(role)).toHaveText(message)
    await results.getByRole('button', { name: action }).press('Enter')
    await expect(results.getByRole('rowheader')).toHaveCount(12)
  }
})

test('the guide keeps the archive and map together at desktop width', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 896 })
  await page.goto('portal/')
  const workspace = page.getByRole('region', { name: 'Training workspace' })
  await expect(workspace.getByRole('region', { name: 'Training map' })).toBeVisible()
  const search = workspace.getByRole('searchbox')
  await search.fill('gate')
  await search.press('Enter')
  await expect(workspace.getByRole('rowheader')).toHaveCount(2)
  await expect(workspace.getByRole('rowheader').first()).toHaveCSS('height', '36px')
  const rows = workspace.getByRole('button', { name: /^Open EX-/ })
  await rows.first().press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(workspace.getByRole('textbox', { name: 'Local note' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(rows.last()).toBeFocused()
  await expect(search).toHaveValue('gate')
})

test('the initial filter stays disabled until the interactive workspace is ready', async ({ page }) => {
  let resume!: () => void
  const allowed = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route('**/_astro/*.js', async (route) => {
    await allowed
    await route.continue()
  })
  const load = page.goto('portal/', { waitUntil: 'commit' })
  await load
  const search = page.getByRole('searchbox', { name: 'Exercise or location' })
  try {
    await expect(search).toBeVisible()
    await expect(search).toBeDisabled()
  } finally {
    resume()
  }
  await expect(search).toBeEnabled()
  await search.fill('gate')
  await search.press('Enter')
  await expect(page.getByRole('rowheader')).toHaveCount(2)
  await expect(page).toHaveURL(/\/portal\/$/)
})

test('pre-rendered tables remain keyboard scrollable before scripts load', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 })
  await page.route('**/_astro/*.js', (route) => route.abort())
  for (const [path, name] of [
    ['components/', 'Drafts'],
    ['portal/', 'Exercise results'],
  ]) {
    await page.goto(path)
    const table = page.getByRole('region', { name, exact: true })
    await table.focus()
    await expect(table).toBeFocused()
    const result = await new AxeBuilder({ page }).analyze()
    expect(result.violations).toEqual([])
  }
})
