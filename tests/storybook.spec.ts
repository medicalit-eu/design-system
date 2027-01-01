import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import press from '../src/generated/press.json' with { type: 'json' }

const story = (name: string) => 'storybook/iframe.html?viewMode=story&id=reference-' + name

test('a direct manager link loads the app action independently of the brand accent', async ({ page }) => {
  await page.goto('./')
  const [action, accent] = await page.evaluate(() => {
    const probe = document.createElement('span')
    return ['--ng-app-action', '--ng-accent'].map((role) => {
      probe.style.color = getComputedStyle(document.documentElement).getPropertyValue(role)
      return probe.style.color
    })
  })
  expect(action).toBeTruthy()
  expect(action).not.toBe(accent)
  await page.goto('storybook/?path=/story/reference-buttons--example')
  const frame = page.frameLocator('#storybook-preview-iframe')
  const button = frame.getByRole('button', { name: 'Save draft' })
  await expect(button).toBeVisible()
  await expect(button).toHaveCSS('background-color', action)
  await button.focus()
  await button.press('Space')
  await expect(frame.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-busy', 'true')
  await expect(frame.getByRole('status')).toHaveText('Draft saved.')
  await expect(button).toBeFocused()
})

test('Storybook uses the released logo and renders all three NG-SOS families', async ({ page }) => {
  await page.goto('storybook/?path=/story/reference-feedback--example')
  const primary = press.logos.find((logo) => logo.id === 'primary-on-light')
  expect(primary).toBeDefined()
  const image = page.getByRole('img', { name: 'NG-SOS Design System' })
  await expect(image).toBeVisible()
  expect(
    await image.evaluate(async (el: HTMLImageElement) => {
      await el.decode()
      return el.getAttribute('src')
    }),
  ).toBe('../' + primary!.svg)
  await expect(page.locator('[data-item-id]').first()).toHaveCSS('font-family', /^"NG-SOS Sans"/)
  const frame = page.frameLocator('#storybook-preview-iframe')
  await expect(frame.locator('main h1')).toHaveCSS('font-family', /^"NG-SOS Signal"/)
  await expect(frame.locator('.ng-button')).toHaveCSS('font-family', /^"NG-SOS Sans"/)
  await expect(frame.locator('.ng-badge')).toHaveCSS('font-family', /^"NG-SOS Sans"/)
  await expect(frame.locator('.story-kicker')).toHaveCSS('font-family', /^"NG-SOS Compact"/)
  const loadedFamilies = async () => {
    await document.fonts.ready
    return Array.from(document.fonts)
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family)
  }
  expect(await page.evaluate(loadedFamilies)).toContain('NG-SOS Sans')
  expect(await frame.locator('main').evaluate(loadedFamilies)).toEqual(
    expect.arrayContaining(['NG-SOS Sans', 'NG-SOS Signal', 'NG-SOS Compact']),
  )
})

test('each story fits a narrow screen and passes automated checks in the example', async ({
  page,
  request,
}) => {
  const index = await request.get('storybook/index.json')
  expect(index.ok()).toBe(true)
  const ids = Object.keys((await index.json()).entries)
  for (const state of ['list', 'detail', 'loading', 'empty', 'error']) {
    expect(ids).toContain('patterns-workspace--' + state)
  }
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
  const dialog = page.getByRole('dialog', { name: 'Keep working without a connection?' })
  await expect(dialog).toHaveAccessibleDescription(
    'New texts stay only on this device until the connection is back.',
  )
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Confirm' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()
  await opener.click()
  await page.getByRole('button', { name: 'Confirm' }).click()
  await expect(page.getByRole('status')).toHaveText('Working on this device.')
  await expect(opener).toBeFocused()
})

test('the open dialog keeps Tab and Shift+Tab in the embedded Storybook example', async ({ page }) => {
  await page.goto('storybook/?path=/story/reference-dialogs--example')
  const frame = page.frameLocator('#storybook-preview-iframe')
  const opener = frame.getByRole('button', { name: 'Open dialog' })
  const cancel = frame.getByRole('button', { name: 'Cancel' })
  const confirm = frame.getByRole('button', { name: 'Confirm' })
  await opener.press('Enter')
  await expect(cancel).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(confirm).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(cancel).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
})

test('busy controls stay reachable and disabled controls are skipped with forced colors', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto(story('buttons--states'))
  const progress = page.getByRole('button', { name: 'Saving…' })
  await page.getByRole('button', { name: 'Save', exact: true }).focus()
  await page.keyboard.press('Tab')
  await expect(progress).toBeFocused()
  await expect(progress).toHaveAttribute('aria-busy', 'true')
  await expect(progress).toHaveAttribute('aria-disabled', 'true')
  await expect(progress).toHaveCSS('outline-style', 'solid')
  await expect(progress).toHaveCSS('outline-width', '3px')
  await expect(progress.locator('.ng-spinner')).toHaveCSS('animation-name', 'none')
  const exportButton = page.getByRole('button', { name: 'Export' })
  await expect(exportButton).toBeDisabled()
  await expect(exportButton).toHaveAccessibleDescription('Export becomes available after review.')
  await page.keyboard.press('Tab')
  await expect(page.locator('.story-code summary')).toBeFocused()
  await page.goto(story('inputs--states'))
  const author = page.getByLabel('Author')
  await expect(author).toHaveAccessibleDescription('Use a public display name.')
  await author.focus()
  await page.keyboard.press('Tab')
  const title = page.getByLabel('Title', { exact: true })
  await expect(title).toBeFocused()
  await expect(title).toHaveAccessibleDescription('Enter a title.')
  await expect(page.getByLabel('Format', { exact: true })).toBeDisabled()
  await page.keyboard.press('Tab')
  await expect(page.locator('.story-code summary')).toBeFocused()
})

test('an error stands beside the label without moving the form and retry changes alert to polite status', async ({
  page,
}) => {
  await page.goto(story('inputs--example'))
  const name = page.getByRole('textbox', { name: 'Document name' })
  const place = await name.boundingBox()
  await page.getByRole('button', { name: 'Check name' }).press('Enter')
  await expect(name).toBeFocused()
  expect(await name.boundingBox()).toEqual(place)
  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(name).toHaveAccessibleDescription('Enter a name. Use up to 60 characters.')
  await name.fill('Conference brief')
  await expect(name).not.toHaveAttribute('aria-invalid', 'true')
  await expect(name).toHaveAccessibleDescription('Use up to 60 characters.')
  await name.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Name accepted.')
  await page.goto(story('feedback--example'))
  const feedback = page.getByRole('region', { name: 'Interactive example' })
  await expect(feedback.getByRole('alert')).toHaveText('Preview failed. Check the file and try again.')
  await feedback.getByRole('button', { name: 'Retry preview' }).press('Space')
  await expect(feedback.getByRole('alert')).toHaveCount(0)
  await expect(feedback.getByRole('status')).toHaveText('Your draft is ready to preview.')
  await expect(feedback.getByRole('button', { name: 'Simulate error' })).toBeFocused()
})

test('cards toggle from the keyboard and tables preserve headers in all three states', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto(story('cards--example'))
  const summary = page.getByText('Field guide', { exact: true })
  const detail = page.getByText('Two pages for print review.', { exact: true })
  await expect(detail).toBeHidden()
  await summary.press('Enter')
  await expect(detail).toBeVisible()
  await summary.press('Space')
  await expect(detail).toBeHidden()
  await expect(summary).toBeFocused()
  await page.goto(story('tables--states'))
  for (const [caption, role, message] of [
    ['Loading', 'status', 'Loading…'],
    ['Empty results', 'status', 'No matches. Try a shorter search.'],
    ['Error', 'alert', 'Files could not be loaded. Refresh to try again.'],
  ] as const) {
    const region = page.getByRole('region', { name: caption })
    const table = region.getByRole('table', { name: caption })
    await expect(table.getByRole('columnheader')).toHaveText(['Document', 'Format', 'Status'])
    await expect(table.getByRole(role)).toHaveText(message)
    await region.focus()
    await expect(region).toBeFocused()
  }
})

test('filter, validate a rename and return to the changed row', async ({ page }) => {
  await page.goto(story('patterns--example'))
  const search = page.getByRole('searchbox', { name: 'Search drafts' })
  await search.fill('zz')
  await expect(page.getByText('No matching drafts.', { exact: false })).toBeVisible()
  await search.fill('field')
  await page.getByRole('button', { name: 'Rename Field guide' }).click()
  const field = page.getByLabel('Document name')
  await expect(field).toBeFocused()
  const mark = await field.evaluate(
    (node: HTMLInputElement) => getComputedStyle(node.labels![0], '::after').content,
  )
  expect(mark, 'a required field is marked before anybody types').toContain('*')
  const [cancel, save] = await Promise.all(
    ['Cancel', 'Save changes'].map((name) => page.getByRole('button', { name }).boundingBox()),
  )
  expect(save!.x, 'the main action is the last one on the right').toBeGreaterThan(cancel!.x)
  await field.fill('  ')
  await field.press('Enter')
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toHaveAccessibleDescription('Enter a document name. Use up to 60 characters.')
  await field.fill('Annual report')
  await field.press('Enter')
  await expect(page.getByRole('button', { name: 'Rename Annual report' })).toBeFocused()
})

test('a loss that cannot wait has an explicit red confirmation and a safe default', async ({ page }) => {
  await page.goto(story('dialogs--loss'))
  const opener = page.getByRole('button', { name: 'Sign out' })
  await expect(opener).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await opener.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Sign out without your note?' })
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await expect(dialog.getByRole('button', { name: 'Sign out and lose it' })).toHaveCSS(
    'background-color',
    'rgb(198, 27, 53)',
  )
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
})
