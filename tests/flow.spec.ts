import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import app from '../src/generated/app.json' with { type: 'json' }

// Real scroll bars take room on Windows. Hidden ones would hide a shift of the layout.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })

const stories = ['side-menu', 'top-menu'] as const
const open = async (page: Page, story: (typeof stories)[number] = 'side-menu') => {
  await page.goto('storybook/iframe.html?viewMode=story&globals=a11y.manual:!true&id=patterns-flow--' + story)
  await expect(page.getByRole('switch', { name: 'Compact view' })).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
}
const rgb = (hex: string) =>
  'rgb(' +
  hex
    .slice(1)
    .match(/../g)!
    .map((n) => parseInt(n, 16))
    .join(', ') +
  ')'

/** The position and size of everything that has to stay where it is while people filter. */
const layout = (page: Page) =>
  page.evaluate(() =>
    [
      '.flow-menu',
      '.flow-menu > *',
      '.flow-work > h2',
      '.flow-toolbar',
      '.flow-toolbar > *',
      '.flow-line',
      '.flow-line > *',
      '.flow-column',
      '.flow-column h3',
      '.flow-add',
    ].flatMap((selector) =>
      [...document.querySelectorAll(selector)]
        .filter((node) => node.getClientRects().length && !node.matches('[popover], dialog'))
        .map((node) => {
          const { x, y, width, height } = node.getBoundingClientRect()
          return [selector, x + scrollX, y + scrollY, width, height].join(' ')
        }),
    ),
  )

/** Sizes in px of all visible text and form values inside of the sample. */
const textSizes = (page: Page) =>
  page.evaluate(() => {
    const visible = (node: Element) => {
      const box = node.getBoundingClientRect()
      return box.width > 1 && box.height > 1 && getComputedStyle(node).visibility === 'visible'
    }
    return [...document.querySelectorAll('.ng-flow *')]
      .filter(
        (node) =>
          visible(node) &&
          (node.matches('input:not([type=checkbox]), select') ||
            [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent!.trim())),
      )
      .map((node) => ({
        text: node.textContent!.trim() || node.tagName,
        size: parseFloat(getComputedStyle(node).fontSize),
      }))
  })

const phone = { hasTouch: true, isMobile: true, viewport: { width: 360, height: 780 } }

for (const story of stories)
  test(`filters, open lists and zero results move nothing with the ${story}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await open(page, story)
    const sample = page.locator('.ng-flow')
    const button = (name: string) => sample.getByRole('button', { name, exact: true })
    const chips = sample.getByRole('button', { name: /^Remove / })
    const pick = async (field: string, values: string[]) => {
      await sample.getByRole('button', { name: new RegExp('^' + field) }).click()
      const list = sample.getByRole('dialog', { name: field })
      await expect(list).toBeVisible()
      for (const value of values) {
        await list.getByRole('checkbox', { name: value }).check()
        await expect(list).toBeVisible()
      }
      expect(await layout(page), field).toEqual(before)
      await page.keyboard.press('Escape')
      await expect(list).toBeHidden()
    }
    let before: string[] = []
    for (const compact of [true, false]) {
      if (!compact) await sample.getByRole('switch').click()
      before = await layout(page)
      expect(before.length).toBeGreaterThan(20)
      await expect(button('Clear filters')).toBeVisible()
      await expect(button('Clear filters')).toBeDisabled()

      await pick('Project', ['Field guide'])
      await expect(chips).toHaveCount(1)
      expect(await layout(page), 'one filter').toEqual(before)

      await pick('Project', ['Summer workshop', 'Venue signs'])
      await pick('Customer', ['City library', 'Harbour museum', 'Oak school'])
      await expect(chips).toHaveCount(6)
      expect(await layout(page), 'six filters').toEqual(before)
      const scroller = sample.locator('.flow-chips')
      expect(await scroller.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(true)

      await sample.getByRole('searchbox', { name: 'Search tasks' }).fill('zzz')
      await expect(sample.getByRole('status')).toHaveText('0 tasks')
      await expect(sample.getByText('No matching tasks')).toHaveCount(3)
      expect(await layout(page), 'zero results').toEqual(before)

      await button('Clear filters').click()
      await expect(chips).toHaveCount(0)
      await expect(sample.getByRole('searchbox', { name: 'Search tasks' })).toHaveValue('zzz')
      await sample.getByRole('searchbox', { name: 'Search tasks' }).fill('')
      expect(await layout(page), 'cleared').toEqual(before)
    }
  })

test('a filter takes several values, keeps its list open and offers its own search from eight values', async ({
  page,
}) => {
  await open(page)
  const sample = page.locator('.ng-flow')
  const cards = sample.locator('.flow-card')
  const all = await cards.count()
  const project = sample.getByRole('button', { name: /^Project/ })
  await project.press('Enter')
  const projects = sample.getByRole('dialog', { name: 'Project' })
  await expect(projects.getByRole('searchbox')).toHaveCount(0)
  await expect(projects.getByRole('checkbox').first()).toBeFocused()
  await page.keyboard.press('Space')
  const one = await cards.count()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(projects).toBeVisible()
  await expect(projects.getByRole('checkbox', { checked: true })).toHaveCount(2)
  expect(one).toBeLessThan(await cards.count())
  expect(await cards.count()).toBeLessThan(all)
  await expect(project).toHaveAccessibleName('Project, 2 selected')
  const clear = projects.getByRole('button', { name: 'Clear selection' })
  await clear.click()
  await expect(projects.getByRole('checkbox', { checked: true })).toHaveCount(0)
  await expect(clear).toBeDisabled()
  await expect(projects.getByRole('checkbox').first()).toBeFocused()
  await expect(cards).toHaveCount(all)
  await page.keyboard.press('Escape')
  await expect(projects).toBeHidden()
  await expect(project).toBeFocused()

  await sample.getByRole('button', { name: /^Customer/ }).click()
  const customers = sample.getByRole('dialog', { name: 'Customer' })
  const search = customers.getByRole('searchbox', { name: 'Find a customer' })
  await expect(search).toBeFocused()
  const size = await customers.boundingBox()
  await search.fill('harb')
  await expect(customers.getByRole('checkbox')).toHaveCount(1)
  expect(await customers.boundingBox()).toEqual(size)
  await customers.getByRole('checkbox', { name: 'Harbour museum' }).check()
  await page.mouse.click(5, 5)
  await expect(customers).toBeHidden()

  // Each chip names its field and value. Removing one moves the focus to its neighbour.
  await project.click()
  await projects.getByRole('checkbox', { name: 'Field guide' }).check()
  await page.keyboard.press('Escape')
  const customer = sample.getByRole('button', { name: 'Remove Customer: Harbour museum' })
  const guide = sample.getByRole('button', { name: 'Remove Project: Field guide' })
  await expect(customer).toHaveText('Customer · Harbour museum')
  await customer.press('Enter')
  await expect(guide).toBeFocused()
  await guide.press('Enter')
  await expect(project).toBeFocused()
  await expect(cards).toHaveCount(all)
})

test('photos switch people on and off and the rest opens behind the last circle', async ({ page }) => {
  await open(page)
  const sample = page.locator('.ng-flow')
  const people = sample.getByRole('group', { name: 'People' })
  const first = people.getByRole('button').first()
  const name = (await first.getAttribute('aria-label'))!
  await expect(first).toHaveAttribute('aria-pressed', 'false')
  await expect(first).toHaveAttribute('title', name)
  await first.press('Space')
  await expect(first).toHaveAttribute('aria-pressed', 'true')
  const ring = (index: number) =>
    people
      .getByRole('button')
      .nth(index)
      .locator('.flow-face')
      .evaluate((node) => getComputedStyle(node.parentElement!, '::after').boxShadow)
  expect(await ring(0)).not.toBe(await ring(1))
  await expect(sample.getByRole('button', { name: 'Remove Person: ' + name })).toBeVisible()
  const cards = sample.locator('.flow-card')
  for (const card of await cards.all()) {
    await expect(card.locator('.flow-face')).toHaveAttribute('title', name)
    await expect(card.locator('.flow-face')).toHaveCSS('width', '28px')
  }
  const more = people.getByRole('button', { name: /^3 more people/ })
  await expect(more).toHaveText('+3')
  await more.click()
  const rest = sample.getByRole('dialog', { name: 'More people' })
  await expect(rest.getByRole('checkbox')).toHaveCount(3)
  const before = await cards.count()
  await rest.getByRole('checkbox').first().check()
  expect(await cards.count()).toBeGreaterThan(before)
  await expect(more).toHaveAccessibleName('3 more people, 1 selected')
  await page.keyboard.press('Escape')
  await expect(more).toBeFocused()

  // The person without a photo keeps one color everywhere.
  const initials = sample.locator('.flow-face[data-initials]')
  expect(await initials.count()).toBeGreaterThan(1)
  const colors = await initials.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-initials') + getComputedStyle(node).backgroundColor),
  )
  expect(new Set(colors).size).toBe(1)
})

test('search covers the title, the description and the number and the order can change', async ({ page }) => {
  await open(page)
  const sample = page.locator('.ng-flow')
  const search = sample.getByRole('searchbox', { name: 'Search tasks' })
  await expect(search).toHaveAttribute('placeholder', 'Title, description or number')
  for (const [term, title] of [
    ['pocket', 'Print the pocket guide'],
    ['T-214', 'Print the pocket guide'],
    ['registration desk', 'Print the pocket guide'],
  ]) {
    await search.fill(term)
    await expect(sample.locator('.flow-card')).toHaveCount(1)
    await expect(sample.locator('.flow-card')).toContainText(title)
  }
  await expect(sample.getByRole('status')).toHaveText('1 task')
  await search.fill('')
  await sample.getByRole('combobox', { name: 'Sort by' }).selectOption('Title')
  const titles = await sample.locator('.flow-column').first().locator('.flow-card strong').allTextContents()
  expect(titles).toEqual([...titles].sort())
})

test('a task is added at the end of its column and the next one follows', async ({ page }) => {
  await open(page)
  const sample = page.locator('.ng-flow')
  const column = sample.getByRole('region', { name: 'In progress' })
  await sample.getByRole('button', { name: /^Project/ }).click()
  await sample.getByRole('dialog', { name: 'Project' }).getByRole('checkbox', { name: 'Venue signs' }).check()
  await page.keyboard.press('Escape')
  const before = await sample.locator('.flow-column').evaluateAll((nodes) => nodes.map((n) => n.clientHeight))
  const count = await column.locator('.flow-card').count()
  const add = column.getByRole('button', { name: 'Add task to In progress' })
  await add.press('Enter')
  const title = column.getByRole('textbox', { name: 'Title' })
  await expect(title).toBeFocused()
  const place = await title.boundingBox()
  await title.press('Enter')
  await expect(title).toHaveAttribute('aria-invalid', 'true')
  await expect(title).toHaveAccessibleDescription('Enter a title.')
  expect(await title.boundingBox()).toEqual(place)

  // The deadline is one button of a constant size.
  const deadline = column.getByRole('button', { name: /^Deadline/ })
  const size = await deadline.boundingBox()
  await title.fill('Order arrows for the studio')
  await deadline.press('Enter')
  const choices = column.getByRole('dialog', { name: 'Deadline' })
  await choices
    .getByRole('gridcell')
    .getByRole('button', { name: /10 June/ })
    .click()
  await expect(choices).toBeHidden()
  await expect(deadline).toBeFocused()
  await expect(deadline).toHaveAccessibleName('Deadline, 10 Jun')
  expect((await deadline.boundingBox())!.width).toBe(size!.width)
  await deadline.press('Enter')
  await page.keyboard.press('Escape')
  await expect(choices).toBeHidden()
  await expect(title).toBeVisible()
  await expect(deadline).toHaveAccessibleName('Deadline, 10 Jun')

  await title.press('Enter')
  await expect(title).toBeFocused()
  await expect(title).toHaveValue('')
  const card = column.locator('.flow-card').filter({ hasText: 'Order arrows for the studio' })
  // It takes over the filtered project, so it stays in sight.
  await expect(card).toContainText('Venue signs')
  await expect(card).toContainText('10 Jun')
  await expect(card).toBeInViewport()
  const { width } = (await card.boundingBox())!
  await title.fill('Collect the old signs')
  await title.press('Enter')
  await expect(column.locator('.flow-card')).toHaveCount(count + 2)
  // A scroll bar that appears in the column takes nothing from the cards.
  for (const next of ['Fix the frames', 'Paint the posts', 'Return the ladder', 'Thank the printer']) {
    await title.fill(next)
    await title.press('Enter')
  }
  await expect(column.locator('.flow-card')).toHaveCount(count + 6)
  expect(await column.locator('.flow-cards').evaluate((n) => n.scrollHeight > n.clientHeight)).toBe(true)
  expect((await column.locator('.flow-card').first().boundingBox())!.width).toBe(width)
  expect(
    await sample.locator('.flow-column').evaluateAll((nodes) => nodes.map((n) => n.clientHeight)),
  ).toEqual(before)
  await page.keyboard.press('Escape')
  await expect(title).toHaveCount(0)
  await expect(add).toBeFocused()
})

test('both menus keep red behind the mark, name the current area and create from anywhere', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  for (const story of stories) {
    await open(page, story)
    const sample = page.locator('.ng-flow')
    const nav = sample.getByRole('navigation', { name: 'Areas' })
    await expect(sample.locator('.flow-mark')).toHaveCSS('background-color', rgb(app.header))
    await expect(sample.locator('.flow-menu')).toHaveCSS(
      'background-color',
      rgb(story === 'side-menu' ? app.navigation : app.header),
    )
    const current = nav.locator('[aria-current=page]')
    await expect(current).toHaveText('Board')
    await expect(current).toHaveCSS('background-color', rgb(app.selected))
    await expect(current).toHaveCSS('font-weight', '600')
    const places = () =>
      nav.getByRole('button').evaluateAll((nodes) =>
        nodes.map((node) => {
          const { x, y, width } = node.getBoundingClientRect()
          return [x, y, width]
        }),
      )
    const before = await places()
    await nav.getByRole('button', { name: 'Documents' }).click()
    await expect(current).toHaveText('Documents')
    await expect(sample.getByRole('heading', { name: 'Documents' })).toBeVisible()
    expect(await places()).toEqual(before)
    await sample.getByRole('button', { name: 'New task', exact: true }).click()
    await expect(current).toHaveText('Board')
    await expect(sample.getByRole('textbox', { name: 'Title' })).toBeFocused()
    await expect(sample.locator('.flow-menu')).toContainText('Alex Rivera')
  }
  await open(page)
  await page.getByRole('button', { name: 'New document', exact: true }).click()
  const title = page.getByRole('textbox', { name: 'Title' })
  await expect(title).toBeFocused()
  await title.fill('Map of the studio')
  await title.press('Enter')
  await expect(page.locator('.flow-rows')).toContainText('Map of the studio')
})

for (const story of stories)
  test(`a phone opens the filters and the menu in a sheet with the ${story}`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ ...phone, baseURL })
    const page = await context.newPage()
    await open(page, story)
    const sample = page.locator('.ng-flow')
    const bar = sample.locator('.flow-menu')
    await expect(bar).toHaveCSS('background-color', rgb(app.header))
    await expect(bar.getByRole('button')).toHaveCount(2)
    await expect(sample.getByRole('button', { name: /^Project/ })).toHaveCount(0)
    const before = await layout(page)
    await expect(sample.locator('.flow-card .flow-face').first()).toHaveCSS('width', '32px')

    const opener = sample.getByRole('button', { name: 'Filters', exact: true })
    await opener.tap()
    const sheet = sample.getByRole('dialog', { name: 'Filters' })
    await expect(sheet).toBeVisible()
    await expect(sheet.locator('.flow-face').first()).toHaveCSS('width', '32px')
    const box = (await sheet.boundingBox())!
    expect(Math.round(box.y + box.height)).toBe(780)
    expect(Math.round(box.width)).toBe(360)
    await sheet.getByRole('checkbox', { name: 'Alex Rivera' }).check()
    await sheet.getByRole('checkbox', { name: 'Sam Lee' }).check()
    await sheet.getByRole('checkbox', { name: 'Field guide' }).check()
    await expect(sheet).toBeVisible()
    await expect(sheet.getByRole('combobox', { name: 'Sort by' })).toBeVisible()
    for (const { text, size } of await textSizes(page)) expect(size, text).toBeGreaterThanOrEqual(16)
    await sheet.getByRole('button', { name: /^Show \d+ tasks?$/ }).tap()
    await expect(sheet).toBeHidden()
    await expect(opener).toBeFocused()
    await expect(sample.getByRole('button', { name: /^Remove / })).toHaveCount(3)
    expect(await layout(page)).toEqual(before)
    await expect(sample.getByRole('button', { name: 'Clear filters' })).toBeInViewport()

    await bar.getByRole('button', { name: 'Menu' }).tap()
    const menu = sample.getByRole('dialog', { name: 'Menu' })
    await expect(menu.getByRole('button', { name: 'New document' })).toBeVisible()
    await expect(menu).toContainText('Alex Rivera')
    await menu.getByRole('button', { name: 'People' }).tap()
    await expect(menu).toBeHidden()
    await expect(sample.getByRole('heading', { name: 'People' })).toBeVisible()
    await bar.getByRole('button', { name: 'New task' }).tap()
    await expect(sample.getByRole('textbox', { name: 'Title' })).toBeFocused()
    await context.close()
  })

test('text and targets keep their smallest size on a display and on a phone', async ({
  browser,
  baseURL,
}) => {
  for (const [options, text, target] of [
    [{ viewport: { width: 1280, height: 900 } }, 14, 34],
    [phone, 16, 44],
  ] as const) {
    const context = await browser.newContext({ ...options, baseURL })
    const page = await context.newPage()
    for (const story of stories) {
      await open(page, story)
      const sample = page.locator('.ng-flow')
      for (const compact of [true, false]) {
        if (!compact) await sample.getByRole('switch').click()
        const first = sample.getByRole('button', { name: /^Add task/ }).first()
        if (await first.isVisible()) await first.click()
        const sizes = await textSizes(page)
        expect(sizes.length).toBeGreaterThan(40)
        for (const entry of sizes) expect(entry.size, entry.text).toBeGreaterThanOrEqual(text)
        const targets = ':is(button, select, input:not([type=checkbox]), label:has([type=checkbox]))'
        const small = await sample.locator('.flow-app ' + targets).evaluateAll(
          (nodes, least) =>
            nodes
              .filter((node) => node.getClientRects().length)
              .map((node) => ({ name: node.outerHTML.slice(0, 120), box: node.getBoundingClientRect() }))
              .filter(({ box }) => Math.min(box.height, box.width) < least - 0.1)
              .map(({ name }) => name),
          target,
        )
        expect(small).toEqual([])
      }
    }
    await context.close()
  }
})

for (const story of stories)
  test(`the ${story} fits narrow screens and passes the automated checks in both modes`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const width of [320, 820, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await open(page, story)
      const sample = page.locator('.ng-flow')
      for (const mode of ['Dark mode', 'Light mode']) {
        await sample.getByRole('button', { name: mode }).click()
        for (const size of ['200%', '100%']) {
          await page.evaluate((value) => (document.documentElement.style.fontSize = value), size)
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
            `${width} ${size}`,
          ).toBeLessThanOrEqual(width)
        }
        const filters = sample.getByRole('button', { name: 'Filters', exact: true })
        const sheet = await filters.isVisible()
        await (sheet ? filters : sample.getByRole('button', { name: /^Customer/ })).click()
        const list = sample.getByRole('dialog', { name: sheet ? 'Filters' : 'Customer' })
        const choice = list.getByRole('checkbox', { name: 'Oak school' })
        if (!(await choice.isChecked())) await choice.check()
        const opened = await new AxeBuilder({ page }).include('.ng-flow').analyze()
        expect(opened.violations, `${width} ${mode} open`).toEqual([])
        await page.keyboard.press('Escape')
        const closed = await new AxeBuilder({ page }).include('.ng-flow').analyze()
        expect(closed.violations, `${width} ${mode}`).toEqual([])
      }
    }
  })

test('new tasks stay below the others until somebody searches, filters or sorts', async ({ page }) => {
  await open(page)
  const column = page.getByRole('region', { name: 'To do' })
  const titles = () => column.locator('.flow-card strong').allTextContents()
  const before = await titles()
  await column.getByRole('button', { name: 'Add task to To do' }).click()
  const title = column.getByRole('textbox', { name: 'Title' })
  for (const [name, date] of [
    ['Order arrows', '15 7'],
    ['Paint the posts', '10 6'],
  ]) {
    await title.fill(name)
    await column.getByRole('button', { name: /^Deadline/ }).click()
    await column.getByRole('textbox', { name: 'Type a date' }).fill(date)
    await page.keyboard.press('Enter')
    await title.press('Enter')
  }
  await expect(column.locator('.flow-card')).toHaveCount(before.length + 2)
  expect(await titles()).toEqual([...before, 'Order arrows', 'Paint the posts'])
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('Number')
  await page.getByRole('combobox', { name: 'Sort by' }).selectOption('Deadline')
  expect((await titles()).indexOf('Paint the posts')).toBe(2)
})

test('one field holds the whole deadline: a day, a release or as soon as possible', async ({ page }) => {
  await open(page)
  const column = page.getByRole('region', { name: 'To do' })
  await column.getByRole('button', { name: 'Add task to To do' }).click()
  const deadline = column.getByRole('button', { name: /^Deadline/ })
  const panel = column.getByRole('dialog', { name: 'Deadline' })
  const place = () => deadline.boundingBox()
  const before = await place()
  const size = async () => {
    const { width, height } = (await panel.boundingBox())!
    return { width, height }
  }

  // The marks have a name, so color is never alone.
  await deadline.press('Enter')
  await expect(panel.getByRole('button', { name: /Wednesday, 9 June 2027, today/ })).toBeFocused()
  await expect(panel.getByRole('button', { name: /28 June 2027, release Summer programme/ })).toBeVisible()
  await expect(panel.getByRole('button', { name: /18 June 2027, Harbour festival/ })).toBeVisible()
  await expect(panel.getByText('17–20 Jun Harbour festival')).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).include('.flow-popover:popover-open').analyze()
  expect(violations).toEqual([])

  // The panel keeps its size in every month.
  const open_ = await size()
  await panel.getByRole('button', { name: 'Next month' }).click()
  await expect(panel.getByText('July 2027')).toBeVisible()
  expect(await size()).toEqual(open_)
  await panel.getByRole('button', { name: 'Previous month' }).click()

  // A day of a release stays a fixed day. The release itself moves with its date.
  await panel.getByRole('button', { name: /28 June 2027/ }).click()
  await expect(deadline).toHaveAccessibleName('Deadline, 28 Jun')
  await deadline.press('Enter')
  await panel.getByRole('button', { name: 'Summer programme 28 Jun' }).click()
  await expect(deadline).toHaveAccessibleName('Deadline, Summer programme, 28 Jun')
  await deadline.press('Enter')
  await panel.getByRole('button', { name: 'As soon as possible' }).click()
  await expect(deadline).toHaveAccessibleName('Deadline, as soon as possible')
  expect(await place()).toEqual(before)

  // Arrows move by a day and a week.
  await deadline.press('Enter')
  for (const [day, key] of [
    [/ 9 June 2027/, 'ArrowRight'],
    [/ 10 June 2027/, 'ArrowDown'],
    [/ 17 June 2027/, 'Enter'],
  ] as const) {
    await expect(panel.getByRole('button', { name: day })).toBeFocused()
    await page.keyboard.press(key)
  }
  await expect(deadline).toHaveAccessibleName('Deadline, 17 Jun')
  await expect(deadline).toBeFocused()

  // Typing is the fastest way for a known day.
  await deadline.press('Enter')
  const typed = panel.getByRole('textbox', { name: 'Type a date' })
  await typed.fill('31 2')
  await typed.press('Enter')
  await expect(panel.getByRole('alert')).toHaveText('No such day. Write it as 15 Jul.')
  expect(await size()).toEqual(open_)
  await typed.fill('15. 7. 2028')
  await typed.press('Enter')
  await expect(deadline).toHaveAccessibleName('Deadline, 15 Jul 2028')
  await deadline.press('Enter')
  await typed.fill('15/7')
  await typed.press('Enter')
  await expect(deadline).toHaveAccessibleName('Deadline, 15 Jul')

  // A written day counts when people go on elsewhere. A text that is no day changes nothing, and Escape takes the day back.
  await deadline.press('Enter')
  await typed.fill('16/7')
  await column.getByRole('textbox', { name: 'Title' }).click()
  await expect(panel).toBeHidden()
  await expect(deadline).toHaveAccessibleName('Deadline, 16 Jul')
  await deadline.press('Enter')
  await typed.fill('31 2')
  await column.getByRole('textbox', { name: 'Title' }).click()
  await deadline.press('Enter')
  await typed.fill('17/7')
  await typed.press('Escape')
  await expect(panel).toBeHidden()
  await expect(deadline).toHaveAccessibleName('Deadline, 16 Jul')
  // Also when a click beside the days took the focus from the text.
  await deadline.press('Enter')
  await typed.fill('17/7')
  await panel.locator('.flow-legend').click()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(deadline).toHaveAccessibleName('Deadline, 16 Jul')
  // The last choice wins over what was written before it.
  await deadline.press('Enter')
  await typed.fill('17/7')
  await panel.getByRole('button', { name: / 19 July 2027/ }).click()
  await expect(deadline).toHaveAccessibleName('Deadline, 19 Jul')
  expect(await place()).toEqual(before)
})

test('the keyboard saves a task with the written day', async ({ page }) => {
  await open(page)
  const column = page.getByRole('region', { name: 'To do' })
  await column.getByRole('button', { name: 'Add task to To do' }).click()
  await column.getByRole('textbox', { name: 'Title' }).fill('Print the map')
  await column.getByRole('button', { name: /^Deadline/ }).press('Enter')
  await column.getByRole('textbox', { name: 'Type a date' }).fill('16/7')
  const add = column.getByRole('button', { name: 'Add', exact: true })
  for (let i = 0; i < 20 && !(await add.evaluate((one) => one === document.activeElement)); i++) {
    await page.keyboard.press('Tab')
  }
  await expect(add).toBeFocused()
  await expect(column.getByRole('dialog', { name: 'Deadline' })).toBeHidden()
  await page.keyboard.press('Enter')
  await expect(column.getByRole('listitem').filter({ hasText: 'Print the map' })).toContainText('16 Jul')

  // Back to the title, over the button that has opened the panel. Escape on that button still discards the day.
  const deadline = column.getByRole('button', { name: /^Deadline/ })
  const title = column.getByRole('textbox', { name: 'Title' })
  await title.fill('Check the map')
  await deadline.press('Enter')
  await column.getByRole('textbox', { name: 'Type a date' }).fill('17/7')
  await page.keyboard.press('Shift+Tab')
  await expect(deadline).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(deadline).toHaveAccessibleName('Deadline')
  await deadline.press('Enter')
  await column.getByRole('textbox', { name: 'Type a date' }).fill('18/7')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(title).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(column.getByRole('listitem').filter({ hasText: 'Check the map' })).toContainText('18 Jul')
})

test('the calendar fits a phone with targets of 44 px', async ({ browser }) => {
  const context = await browser.newContext(phone)
  const page = await context.newPage()
  await open(page)
  const column = page.getByRole('region', { name: 'To do' })
  await column.getByRole('button', { name: 'Add task to To do' }).tap()
  await column.getByRole('button', { name: /^Deadline/ }).tap()
  const panel = column.getByRole('dialog', { name: 'Deadline' })
  const box = (await panel.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(360)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(780)
  const day = (await panel.getByRole('button', { name: /15 June 2027/ }).boundingBox())!
  expect(Math.min(day.width, day.height)).toBeGreaterThanOrEqual(44)
  await expect(panel.getByRole('textbox')).not.toBeFocused()
  await context.close()
})
