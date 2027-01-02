import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { menu } from '../src/data/content.mjs'
import { templates } from '../src/templates/index.mjs'
import tokens from '../tokens/ng-sos.tokens.json' with { type: 'json' }
import manifest from '../assets/press/manifest.json' with { type: 'json' }
import press from '../src/generated/press.json' with { type: 'json' }

const routes = [
  ...menu.flatMap((section) => section.items.map(([, path]) => path)),
  ...templates.map(({ id }) => 'templates/' + id + '/'),
]

test('guide pages fit a phone and internal links stay inside the deployed base', async ({
  page,
  request,
  baseURL,
}) => {
  const base = new URL(baseURL!)
  const loaded = new Set<string>()
  const targets = new Set<string>()
  const ids = new Set<string>()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (!response.url().startsWith(base.href)) return
    if (response.status() >= 400) errors.push(response.url())
    if (response.ok()) loaded.add(response.url())
  })
  await page.setViewportSize({ width: 320, height: 720 })

  for (const route of routes) {
    await test.step(route || 'Home', async () => {
      const response = await page.goto(route || './')
      expect(response?.status()).toBe(200)
      await expect(page.locator('main h1')).toBeVisible()
      expect
        .soft(await page.evaluate(() => document.documentElement.scrollWidth), route)
        .toBeLessThanOrEqual(320)
      const audit = await new AxeBuilder({ page }).analyze()
      expect.soft(audit.violations, route).toEqual([])

      const links = await page.evaluate(() => ({
        ids: [...document.querySelectorAll('[id]')].map((e) => location.href + '#' + e.id),
        targets: [...document.querySelectorAll('a[href],link[rel="stylesheet"],[src]')].map(
          (e) => new URL(e.getAttribute('href') || e.getAttribute('src')!, document.baseURI).href,
        ),
      }))
      links.ids.forEach((id) => ids.add(id))
      links.targets.forEach((url) => {
        if (new URL(url).origin === base.origin) targets.add(url)
      })
    })
  }
  expect(errors).toEqual([])
  for (const href of targets) {
    const url = new URL(href)
    expect(href.startsWith(base.href), href).toBe(true)
    // A specimen preset changes the controls on the same static HTML page.
    url.search = ''
    if (url.hash && url.pathname.endsWith('/')) expect(ids.has(url.href), href).toBe(true)
    url.hash = ''
    if (loaded.has(url.href)) continue
    const response = await request.get(url.href)
    expect.soft(response.status(), href).toBe(200)
    loaded.add(url.href)
  }
})

test('keyboard search, focus recovery and mobile navigation', async ({ page }) => {
  await page.goto('./')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  const open = page.getByRole('button', { name: 'Search the guide' })
  await open.focus()
  await page.keyboard.press('Enter')
  const field = page.getByRole('searchbox', { name: 'Search pages' })
  await expect(field).toBeFocused()
  await field.fill('xyz-unmatched')
  await expect(page.getByRole('status')).toContainText('No matches')
  await field.clear()
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
  await page.keyboard.press('Control+k')
  await expect(field).toBeFocused()
  await field.fill('design tokens')
  await field.press('ArrowDown')
  const result = page.getByRole('dialog').getByRole('link', { name: 'Design tokens' })
  await expect(result).toBeFocused()
  await expect(result).not.toHaveCSS('outline-style', 'none')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/tokens\/$/)

  await page.setViewportSize({ width: 360, height: 740 })
  const menuButton = page.getByRole('button', { name: 'Toggle navigation' })
  await menuButton.press('Enter')
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Start here' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menuButton).toBeFocused()
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
})

test('logo guidance uses the released artwork and the N in the current master', async ({ page }) => {
  const logo = press.logos.find((item) => item.id === 'primary-on-light')
  if (!logo) return
  await page.goto('foundations/logo/')
  const figure = page.locator('#protective-space figure').first()
  await expect(figure.locator('.lockup img')).toHaveAttribute('src', new RegExp(logo.svg + '$'))
  await expect(page.locator('main')).toContainText('Version ' + manifest.manual.version + ', April 2026')
  await expect(page.locator('main')).toContainText('press kit v' + press.version)
  const copies = figure.locator('.zone .unit svg')
  await expect(copies).toHaveCount(4)
  for (const copy of await copies.all()) {
    await expect(copy).toHaveAttribute('viewBox', '39.24 6.22 15.35572 15.56')
    await expect(copy.locator('image')).toHaveAttribute('href', new RegExp(logo.svg + '$'))
  }
  for (const width of [320, 360, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(figure.getByText('N width', { exact: true })).toBeVisible()
    await expect(figure.getByText('N height', { exact: true })).toBeVisible()
    const { zone, mark, units } = await figure.locator('.zone').evaluate((element) => ({
      zone: element.getBoundingClientRect().toJSON(),
      mark: element.querySelector('.lockup img')!.getBoundingClientRect().toJSON(),
      units: [...element.querySelectorAll('.unit svg')].map((unit) => unit.getBoundingClientRect().toJSON()),
    }))
    const scale = mark.width / 116
    expect(Math.abs(mark.height - scale * 30)).toBeLessThan(1)
    for (const n of units) {
      expect(Math.abs(n.width - scale * 15.35572)).toBeLessThan(0.1)
      expect(Math.abs(n.height - scale * 15.56)).toBeLessThan(0.1)
    }
    for (const margin of [mark.x - zone.x, zone.x + zone.width - mark.x - mark.width]) {
      expect(Math.abs(margin - scale * 15.35572)).toBeLessThan(1)
    }
    for (const margin of [mark.y - zone.y, zone.y + zone.height - mark.y - mark.height]) {
      expect(Math.abs(margin - scale * 15.56)).toBeLessThan(1)
    }
  }
})

test('press and token links serve the released files directly', async ({ page, request, baseURL }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('./')
  await page
    .getByRole('main')
    .getByRole('link', { name: /Press kit/ })
    .click()
  await expect(page).toHaveURL(/\/press\/$/)
  const logos = press.logos as { id: string; svg: string; png: string }[]
  const assets = [press.readme, press.manual, press.zip, ...logos.flatMap((logo) => [logo.svg, logo.png])]
  const paths = assets.filter((path): path is string => !!path)
  const downloads = page.locator('main a[download]')
  await expect(downloads).toHaveCount(paths.length)
  const contents = new Map<string, Buffer>()
  for (const path of paths) {
    const href = new URL(path, baseURL)
    const link = downloads.and(page.locator(`[href="${href.pathname}"]`))
    await expect(link).toBeVisible()
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
    expect(download.suggestedFilename()).toBe(path.split('/').at(-1))
    const bytes = await readFile(await download.path())
    expect(bytes.length).toBeGreaterThan(0)
    const logo = logos.find((item) => item.svg === path)
    const digest =
      path === press.manual
        ? manifest.manual.sha256
        : manifest.logos.find((item) => item.id === logo?.id)?.sha256
    if (digest) expect(createHash('sha256').update(bytes).digest('hex')).toBe(digest)
    if (path.endsWith('.png')) {
      const { format, width, hasAlpha } = await sharp(bytes).metadata()
      expect({ format, width, hasAlpha }).toEqual({ format: 'png', width: 1600, hasAlpha: true })
      const { min, max } = (await sharp(bytes).stats()).channels[3]
      expect([min, max]).toEqual([0, 255])
    }
    if (path !== press.manual) contents.set(download.suggestedFilename(), bytes)
  }
  if (press.zip) {
    const name = String(press.zip).split('/').at(-1)!
    const archive = unzipSync(contents.get(name)!)
    contents.delete(name)
    expect(Object.keys(archive).sort()).toEqual([...contents.keys()].sort())
    for (const [file, bytes] of contents) expect(Buffer.from(archive[file]).equals(bytes), file).toBe(true)
  }
  await page.goto('tokens/')
  const version = tokens.$extensions['dev.ng-sos'].version
  for (const name of ['tokens.css', 'ng-sos.tokens.json']) {
    const url = new URL(`tokens/v${version}/${name}`, baseURL)
    await expect(page.locator(`a[download][href="${url.pathname}"]`)).toBeVisible()
    const file = await request.get(url.href)
    expect(file.status()).toBe(200)
    if (name.endsWith('.json')) expect(await file.json()).toEqual(tokens)
    else expect(await file.text()).toBe(await readFile('src/generated/tokens.css', 'utf8'))
  }
})

test('the ten manual swatches resolve through roles to their advertised colors', async ({ page }) => {
  await page.goto('foundations/color/')
  const samples = page.locator('.swatches article')
  await expect(samples).toHaveCount(10)
  for (const sample of await samples.all()) {
    const hex = await sample.locator('button').getAttribute('data-copy')
    const rgb = hex!
      .slice(1)
      .match(/../g)!
      .map((channel) => parseInt(channel, 16))
    const color = sample.locator('div')
    await expect(color).toHaveCSS('background-color', 'rgb(' + rgb.join(', ') + ')')
    await expect(color).not.toHaveAttribute('style', /--ng-color-/)
  }
})

test('sharing, sitemap and fallback page use the configured public origin', async ({ page, request }) => {
  await page.goto('./')
  const base = (await page.locator('[rel="canonical"]').getAttribute('href'))!
  const image = new URL('share.png', base).href
  await expect(page.locator('[property="og:image"]')).toHaveAttribute('content', image)
  await expect(page.locator('[name="twitter:image"]')).toHaveAttribute('content', image)
  expect(await sharp(await (await request.get('share.png')).body()).metadata()).toMatchObject({
    width: 1200,
    height: 630,
    format: 'png',
  })
  const icon = await (await request.get('favicon.ico')).body()
  expect(icon.readUInt16LE(2)).toBe(1)
  expect(icon.readUInt32LE(18)).toBe(22)
  expect(await (await request.get('robots.txt')).text()).toContain('Sitemap: ' + base + 'sitemap.xml')
  const sitemap = await (await request.get('sitemap.xml')).text()
  for (const path of [...routes, 'portal/typography/']) {
    expect(sitemap).toContain('<loc>' + new URL(path, base).href + '</loc>')
  }
  expect(sitemap).not.toContain('404.html')
  expect(sitemap).not.toMatch(/\/cs\//)
  await page.goto('404.html')
  await expect(page.locator('main h1')).toHaveText('Page not found')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
  await page.locator('main').getByRole('link', { name: 'Logo files' }).click()
  await expect(page).toHaveURL(/\/press\/$/)
})

test('links preserve word boundaries and search matches Czech without accents', async ({ page }) => {
  await page.goto('agents/')
  await expect(page.locator('main')).toContainText('Give Codex or Claude the design URL')
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog')
  for (const [term, target] of [
    ['word sablona', 'Word template'],
    ['email', 'Media enquiries'],
    ['error', 'Errors and feedback'],
  ]) {
    await dialog.getByRole('searchbox').fill(term)
    await expect(dialog.getByRole('link', { name: target, exact: true })).toBeVisible()
  }
})

test('app patterns and their standalone HTML contain NG-SOS Sans for Czech text', async ({ page }) => {
  for (const route of ['portal/', 'templates/v1/app.html']) {
    await page.goto(route)
    for (const weight of [400, 600]) {
      const loaded = await page.evaluate(
        async (w) => (await document.fonts.load(w + ' 16px "NG-SOS Sans"', 'Příliš žluťoučký kůň')).length,
        weight,
      )
      expect(loaded).toBeGreaterThanOrEqual(1)
    }
  }
})
