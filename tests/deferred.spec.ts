import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const open = async (page: Page) => {
  await page.goto(
    'storybook/iframe.html?viewMode=story&globals=a11y.manual:!true&id=patterns-deferred-actions--remove-and-undo',
  )
  await expect(page.getByRole('switch', { name: 'Compact view' })).toBeEnabled()
}
const row = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name })
const notices = (page: Page) => page.getByRole('region', { name: 'Waiting actions' })
/** The page shows every second, so the clock must not jump over one. */
const pass = async (page: Page, seconds: number) => {
  for (let second = 0; second < seconds; second++) {
    await page.clock.runFor(1_000)
    await page.evaluate(() => new Promise((done) => queueMicrotask(() => done(null))))
  }
}

test('a removal waits, strikes the item through and leaves no trace when somebody takes it back', async ({
  page,
}) => {
  await open(page)
  const name = row(page, 'Field guide').getByText('Field guide')
  const before = await row(page, 'Team briefing').boundingBox()
  await page.getByRole('button', { name: 'Remove Field guide' }).click()
  await expect(name).toHaveCSS('text-decoration-line', 'line-through')
  await expect(notices(page)).toContainText('Field guide will be removed.')
  expect(await row(page, 'Team briefing').boundingBox()).toEqual(before)

  // The same place takes it back, and so do the notice and the keys.
  for (const undo of [
    () => page.getByRole('button', { name: 'Undo: Remove Field guide' }).click(),
    () => notices(page).getByRole('button', { name: 'Undo', exact: true }).click(),
    () => page.keyboard.press('Control+z'),
  ]) {
    await undo()
    await expect(notices(page)).toHaveCount(0)
    await expect(name).toHaveCSS('text-decoration-line', 'none')
    await page.getByRole('button', { name: 'Remove Field guide' }).click()
    await expect(notices(page)).toBeVisible()
  }
})

test('the action happens at once with the check and by itself when the time runs out', async ({ page }) => {
  await page.clock.install()
  await open(page)
  await page.getByRole('button', { name: 'Remove Field guide' }).click()
  await notices(page).getByRole('button', { name: 'Do it now' }).click()
  await pass(page, 1)
  await expect(row(page, 'Field guide')).toHaveCount(0)
  // The focus does not get lost with the button.
  await expect(page.getByRole('heading', { name: 'Attachments' })).toBeFocused()

  // The pointer still rests where the next notice comes, and that stops the time.
  await page.mouse.move(1, 1)
  await page.getByRole('button', { name: 'Remove Team briefing' }).focus()
  await page.keyboard.press('Enter')
  await pass(page, 5)
  await expect(row(page, 'Team briefing')).toBeVisible()
  await pass(page, 2)
  await expect(row(page, 'Team briefing')).toHaveCount(0)
})

test('nothing happens under the hands of somebody who reads, and a final action gives more time', async ({
  page,
}) => {
  await page.clock.install()
  await open(page)
  await page.getByRole('button', { name: 'Delete Old plan permanently' }).focus()
  await page.keyboard.press('Enter')
  await expect(notices(page)).toContainText('Nobody can return it.')
  await pass(page, 8)
  await notices(page).getByText('Old plan will be deleted permanently.').hover()
  await pass(page, 30)
  await expect(row(page, 'Old plan')).toBeVisible()
  await page.mouse.move(1, 1)
  await pass(page, 4)
  await expect(row(page, 'Old plan')).toHaveCount(0)
})

for (const [name, viewport] of Object.entries({
  desktop: { width: 1280, height: 800 },
  phone: { width: 360, height: 780 },
}))
  test(`several waiting actions are readable and accessible on a ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page)
    for (const dark of [false, true]) {
      if (dark) await page.getByRole('button', { name: 'Dark mode' }).click()
      await page.getByRole('button', { name: 'Remove Field guide' }).click()
      await page.getByRole('button', { name: 'Delete Old plan permanently' }).click()
      await expect(notices(page).getByRole('button', { name: 'Undo', exact: true })).toHaveCount(2)
      await page.waitForTimeout(300)
      expect((await new AxeBuilder({ page }).include('.ng-flow').analyze()).violations).toEqual([])
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0)
      await page.keyboard.press('Control+z')
      await page.keyboard.press('Control+z')
      await expect(notices(page)).toHaveCount(0)
    }
  })
