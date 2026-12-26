import { expect, test } from '@playwright/test'

test('website and application guidance both lead to the visible filters example', async ({ request }) => {
  for (const path of [
    'llms.txt',
    'design-system.md',
    'SKILL.md',
    'application-guide.md',
    'design/',
    'agents/',
  ]) {
    const response = await request.get(path)
    expect(response.ok(), path).toBe(true)
    expect(await response.text(), path).toContain('components/#filters')
  }
  const guide = await (await request.get('design-system.md')).text()
  for (const output of ['Public website', 'Application interface']) {
    const section = guide.split('### ' + output)[1]?.split('\n##')[0]
    expect(section, output).toContain('components/#filters')
  }
  expect(guide).toContain('A count alone')
})

test('each choice stays visible with filters closed and zero results', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('components/#filters')
  const sample = page.locator('#filters')
  const button = (name: string) => sample.getByRole('button', { name, exact: true })
  const toggle = button('Filters')
  const search = sample.getByLabel('Search drafts')
  const format = button('Remove Format: A4')
  const owner = button('Remove Owner: Alex Rivera')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(format).toContainText('A4')
  await expect(owner).toContainText('Alex Rivera')
  await search.fill('briefing')
  await expect(sample.getByText('No matching drafts.', { exact: false })).toBeVisible()
  await expect(owner).toBeVisible()
  await format.press('Enter')
  await expect(owner).toBeFocused()
  await expect(button('Rename Team briefing')).toBeVisible()
  await toggle.click()
  await sample.getByRole('checkbox', { name: 'Sam Lee' }).check()
  await toggle.click()
  await expect(owner).toBeVisible()
  await expect(button('Remove Owner: Sam Lee')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await button('Clear filters').press('Enter')
  await expect(toggle).toBeFocused()
  await expect(sample.getByRole('button', { name: /^Remove / })).toHaveCount(0)
  await expect(search).toHaveValue('briefing')
  await expect(button('Rename Team briefing')).toBeVisible()
})
