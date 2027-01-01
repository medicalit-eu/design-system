import { contrast } from '../src/data/contrast.mjs'
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import app from '../src/generated/app.json' with { type: 'json' }

const rgb = (hex: string) =>
  'rgb(' +
  hex
    .slice(1)
    .match(/../g)!
    .map((n) => parseInt(n, 16))
    .join(', ') +
  ')'

test('the same app roles style cards, rows, primary actions and deferred actions in both themes', async ({
  page,
}) => {
  await page.goto('core-and-apps/#appearance')
  const sample = page.locator('.ng-appearance')
  const add = sample.getByRole('button', { name: 'New draft' })
  const field = sample.getByRole('searchbox')
  const item = sample.getByRole('listitem').first()
  await expect(add).toBeEnabled()
  await expect(add).toHaveCSS('background-color', rgb(app.action))
  await expect(add).toHaveCSS('border-radius', '7px')
  await expect(add).toHaveCSS('font-family', /^"NG-SOS Sans"/)
  await expect(field).toHaveCSS('border-color', rgb(app.control))
  await expect(item).toHaveCSS('border-radius', '10px')
  await expect(item.locator('.ng-badge')).toHaveCSS('border-radius', '4px')
  await expect(sample.locator('.ng-segments [aria-pressed=true]')).toHaveCSS('border-radius', '5px')
  await expect(sample.locator('.ng-identity')).toHaveCSS('background-color', rgb(app.header))
  await add.hover()
  await expect(add).toHaveCSS('background-color', rgb(app['action-hover']))
  await page.mouse.down()
  await expect(add).toHaveCSS('background-color', rgb(app['action-pressed']))
  await page.mouse.up()
  const modal = page.getByRole('dialog')
  await expect(modal).toHaveCSS('border-radius', '14px')
  const title = modal.getByLabel('Draft name')
  await expect(title).toBeFocused()
  await title.fill('Příprava školení pro dispečery')
  await title.press('Enter')
  await expect(item).toContainText('Příprava školení')
  await expect(add).toBeFocused()
  await sample.getByRole('button', { name: 'List', exact: true }).click()
  await expect(sample.getByRole('button', { name: 'List', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  for (const mode of ['Dark mode', 'Light mode']) {
    await sample.getByRole('button', { name: mode }).click()
    await expect(sample.locator('.ng-identity')).toHaveCSS('background-color', rgb(app.header))
    await expect(add).toHaveCSS('background-color', rgb(app.action))
    await expect(add).toHaveCSS('color', rgb(app['on-action']))
    if (mode === 'Dark mode') await expect(add).not.toHaveCSS('border-color', rgb(app.action))
    else await expect(add).toHaveCSS('border-color', rgb(app['action-border']))
    const name = item.locator('strong')
    await item.getByRole('button', { name: /^Delete/ }).press('Enter')
    await expect(name).toHaveCSS('text-decoration-line', 'line-through')
    const notice = sample.getByRole('region', { name: 'Waiting actions' })
    await expect(notice).toContainText('Příprava školení pro dispečery will be deleted.')
    if (mode === 'Dark mode') {
      await notice.getByRole('button', { name: 'Undo', exact: true }).click()
      await expect(name).toHaveCSS('text-decoration-line', 'none')
    } else await notice.getByRole('button', { name: 'Do it now' }).click()
  }
  await expect(field).toBeFocused()
  await expect(item).not.toContainText('Příprava školení')
  await field.fill('xyz')
  await expect(sample.getByRole('status')).toContainText('No matching drafts')
})

test('app samples fit narrow screens, support text zoom and respect appearance choices', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 780 })
  await page.goto('core-and-apps/#appearance')
  const sample = page.locator('.ng-appearance')
  for (const mode of ['Dark mode', 'Light mode']) {
    await sample.getByRole('button', { name: mode }).click()
    for (const size of ['100%', '200%']) {
      await page.evaluate((value) => (document.documentElement.style.fontSize = value), size)
      expect(await sample.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy()
    }
    const result = await new AxeBuilder({ page }).include('.ng-appearance').analyze()
    expect(result.violations).toEqual([])
  }
  await page.goto('templates/v1/app.html')
  await expect(page.locator('.work-shell')).not.toHaveCSS('background-color', rgb(app.surface))
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('.work-shell')).toHaveCSS('background-color', rgb(app.surface))
})

test('both densities keep 7:1 labels on distinct status backgrounds with different icon shapes', async ({
  page,
}) => {
  await page.goto('core-and-apps/#appearance')
  const sample = page.locator('.ng-appearance')
  const density = sample.getByRole('switch', { name: 'Compact view' })
  const add = sample.getByRole('button', { name: 'New draft' })
  const cards = sample.locator('.ng-tiles')
  await expect(add).toBeEnabled()
  await expect(density).toBeChecked()
  await expect(add).toHaveCSS('min-height', '34px')
  await expect(cards.locator('.ng-badge')).toHaveText(['In review', 'Due today', 'Approved', 'Overdue'])
  const compactHeight = await cards.evaluate((el) => el.clientHeight)
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await sample.getByRole('button', { name: 'Dark mode' }).click()
    for (const compact of [false, true]) {
      if ((await density.isChecked()) !== compact) await density.press('Space')
      await expect(density).toHaveAttribute('aria-checked', String(compact))
      await expect(add).toHaveCSS('transition-duration', '0s')
      await expect(add).toHaveCSS('min-height', compact ? '34px' : '42px')
      await expect(add).toHaveCSS('font-size', '14px')
      const metrics = await cards.locator('.ng-badge').evaluateAll((badges) =>
        badges.map((badge) => {
          const { color, backgroundColor, fontSize } = getComputedStyle(badge)
          const rgb = (css: string) => ({ rgb: css.match(/\d+/g)!.map(Number) })
          const icon = badge.querySelector('svg')!
          return {
            fg: rgb(color),
            bg: rgb(backgroundColor),
            fontSize,
            icon: rgb(getComputedStyle(icon).color),
            shape: icon.innerHTML,
          }
        }),
      )
      expect(metrics).toHaveLength(4)
      expect(new Set(metrics.map(({ bg }) => bg.rgb.join())).size).toBe(4)
      expect(new Set(metrics.map(({ shape }) => shape)).size).toBe(4)
      for (const { fg, bg, fontSize, icon } of metrics) {
        expect(fg).toEqual(metrics[0].fg)
        expect(contrast(icon, bg)).toBeGreaterThanOrEqual(3)
        expect(fontSize).toBe('14px')
        expect(contrast(fg, bg)).toBeGreaterThanOrEqual(7)
      }
      if (!compact) expect(await cards.evaluate((el) => el.clientHeight)).toBeGreaterThan(compactHeight)
    }
  }
})

test('handover retains edits, focuses errors and supports a keyboard save and revert', async ({ page }) => {
  await page.goto('core-and-apps/#appearance')
  const sample = page.locator('.ng-appearance')
  const handover = sample.getByRole('button', { name: 'Shift handover' })
  await handover.click()
  const form = sample.getByRole('form')
  const incoming = form.getByLabel('Taking over')
  const note = form.getByLabel('Note', { exact: true })
  const submit = form.getByRole('button', { name: 'Save handover' })
  const finalCheck = form.getByRole('checkbox').last()
  await incoming.selectOption('Jana Malá')
  await note.fill('  ')
  // The page scrolls to the focused field, so measure inside of the form.
  const place = () =>
    submit.evaluate(
      (node) => node.getBoundingClientRect().y - node.closest('form')!.getBoundingClientRect().y,
    )
  const before = await place()
  await submit.press('Enter')
  await expect(incoming).toBeFocused()
  await expect(incoming).toHaveAccessibleDescription('Pick another.')
  expect(await place(), 'an error has its place in advance').toBe(before)
  await incoming.selectOption('Marek Černý')
  await submit.press('Enter')
  await expect(note).toBeFocused()
  await expect(note).toHaveAccessibleDescription('Add the next step.')
  expect(await place()).toBe(before)
  await note.fill('Převzít sluchátka ze stanoviště A2.')
  await expect(incoming).toHaveCSS('min-height', '34px')
  await sample.getByRole('switch').press('Space')
  await sample.getByRole('button', { name: 'Dark mode' }).click()
  await sample.getByRole('button', { name: 'List', exact: true }).click()
  await handover.click()
  await expect(note).toHaveValue('Převzít sluchátka ze stanoviště A2.')
  await expect(note).toHaveCSS('font-size', '15px')
  await expect(incoming).toHaveCSS('min-height', '42px')
  expect((await incoming.boundingBox())?.height).toBe((await submit.boundingBox())?.height)
  await submit.press('Enter')
  await expect(finalCheck).toBeFocused()
  await expect(finalCheck).toHaveCSS('outline-width', '3px')
  await finalCheck.press('Space')
  await expect(form.locator('.ng-progress')).toContainText('Complete')
  await submit.press('Enter')
  await expect(form.locator('.ng-actions [role=status]')).toHaveText('Saved in this example.')
  await note.fill('test')
  await form.getByRole('button', { name: 'Revert changes' }).click()
  await expect(note).toHaveValue('Převzít sluchátka ze stanoviště A2.')
})

test('handover supports touch size, zoom, forced colors and accessible validation', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    viewport: { width: 320, height: 780 },
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  await page.goto('core-and-apps/#appearance')
  const sample = page.locator('.ng-appearance')
  await sample.getByRole('button', { name: 'Shift handover' }).tap()
  await expect(sample.getByRole('switch')).toBeChecked()
  const submit = sample.getByRole('button', { name: 'Save handover' })
  await expect(submit).toHaveCSS('min-height', '44px')
  await expect(sample.getByLabel('Taking over')).toHaveCSS('min-height', '44px')
  await sample.getByLabel('Note', { exact: true }).fill('')
  await sample.getByLabel('Taking over').selectOption('Jana Malá')
  const height = await sample.evaluate((node) => node.scrollHeight)
  await submit.tap()
  await expect(sample.getByRole('alert')).toHaveCount(2)
  await expect(sample.locator('.ng-progress')).toContainText('Confirm all checks')
  expect(await sample.evaluate((node) => node.scrollHeight)).toBe(height)
  for (const alert of await sample.getByRole('alert').locator('span').all())
    expect(await alert.evaluate((node) => node.scrollWidth <= node.clientWidth), 'readable').toBe(true)
  for (const mode of ['Dark mode', 'Light mode']) {
    await sample.getByRole('button', { name: mode }).tap()
    for (const size of ['100%', '200%']) {
      await page.evaluate((value) => (document.documentElement.style.fontSize = value), size)
      expect(await sample.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy()
    }
    const result = await new AxeBuilder({ page }).include('.ng-appearance').analyze()
    expect(result.violations).toEqual([])
  }
  await page.emulateMedia({ forcedColors: 'active' })
  await expect(sample.locator('.ng-segments [aria-pressed=true]')).toHaveCSS('outline-style', 'solid')
  await context.close()
})

test('a chosen view moves no other view', async ({ page }) => {
  await page.goto('core-and-apps/#appearance')
  const views = page.locator('.ng-appearance .ng-segments').getByRole('button')
  await expect(views.first()).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  const places = () =>
    views.evaluateAll((all) =>
      all.map((view) => {
        const { x, width } = view.getBoundingClientRect()
        return [x, width].map((value) => value.toFixed(1)).join(' ')
      }),
    )
  const before = await places()
  expect(before.length).toBeGreaterThan(2)
  for (const [index] of before.entries()) {
    await views.nth(index).click()
    await expect(views.nth(index)).toHaveAttribute('aria-pressed', 'true')
    // Longer than a transition of a button.
    await page.waitForTimeout(300)
    expect(await places(), `view ${index + 1}`).toEqual(before)
  }
})
