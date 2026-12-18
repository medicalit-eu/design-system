import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const story = (name: string) => 'storybook/iframe.html?viewMode=story&id=reference-' + name

test('a direct manager link loads a story with the guide’s accent token', async ({ page }) => {
  await page.goto('./')
  const accent = await page.evaluate(() => {
    const probe = document.createElement('span')
    probe.style.color = getComputedStyle(document.documentElement).getPropertyValue('--ng-accent')
    return probe.style.color
  })
  expect(accent).toBeTruthy()
  await page.goto('storybook/?path=/story/reference-buttons--example')
  const frame = page.frameLocator('#storybook-preview-iframe')
  const button = frame.getByRole('button', { name: 'Save draft' })
  await expect(button).toBeVisible()
  await expect(button).toHaveCSS('background-color', accent)
  await button.focus()
  await button.press('Space')
  await expect(frame.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-busy', 'true')
  await expect(frame.getByRole('status')).toHaveText('Draft saved.')
  await expect(button).toBeFocused()
})

test('each story fits a narrow screen and passes automated checks in the example', async ({
  page,
  request,
}) => {
  const index = await request.get('storybook/index.json')
  expect(index.ok()).toBe(true)
  const ids = Object.keys((await index.json()).entries)
  const groups = ['buttons', 'inputs', 'feedback', 'cards', 'tables', 'dialogs', 'patterns']
  expect(ids).toEqual(expect.arrayContaining(groups.map((name) => 'reference-' + name + '--example')))
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.setViewportSize({ width: 360, height: 800 })

  for (const id of ids) {
    await test.step(id, async () => {
      await page.goto('storybook/iframe.html?viewMode=story&globals=a11y.manual:!true&id=' + id)
      await expect(page.locator('main.story-layout')).toBeVisible()
      // A keyboard play function owns focus. Exercise disclosure on the ordinary examples.
      if (!id.endsWith('--keyboard')) {
        await page.getByText('React example', { exact: true }).click()
        await expect(page.locator('.story-code code')).toBeVisible()
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
      const result = await new AxeBuilder({ page }).include('main.story-layout').analyze()
      expect(result.violations).toEqual([])
      expect(errors).toEqual([])
    })
  }
})

test('dialog supports keyboard entry, dismissal, confirmation and focus return', async ({ page }) => {
  await page.goto(story('dialogs--example'))
  const opener = page.getByRole('button', { name: 'Open dialog' })
  await opener.focus()
  await opener.press('Enter')
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Confirm' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()
  await opener.click()
  await page.getByRole('button', { name: 'Confirm' }).click()
  await expect(page.getByRole('status')).toHaveText('Draft archived.')
  await expect(opener).toBeFocused()
})

test('filter, validate a rename and return to the changed row', async ({ page }) => {
  await page.goto(story('patterns--example'))
  const search = page.getByLabel('Search drafts')
  await search.fill('zz')
  await expect(page.getByText('No matching drafts.', { exact: false })).toBeVisible()
  await search.fill('field')
  await page.getByRole('button', { name: 'Rename Field guide' }).click()
  const field = page.getByLabel('Document name')
  await expect(field).toBeFocused()
  await field.fill('  ')
  await field.press('Enter')
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toHaveAccessibleDescription('Error: Enter a document name.')
  await field.fill('Annual report')
  await field.press('Enter')
  await expect(page.getByRole('button', { name: 'Rename Annual report' })).toBeFocused()
})
