import { readFile } from 'node:fs/promises'
import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { templates } from '../src/templates/index.mjs'

test('standalone templates fit narrow screens and gallery frames', async ({ page }) => {
  for (const { title, file, width, height, status } of templates) {
    await test.step(title, async () => {
      await page.setViewportSize({ width: 320, height: 700 })
      await page.goto(file)
      await expect(page.getByRole('main')).toContainText(status, { ignoreCase: true })
      const audit = await new AxeBuilder({ page }).analyze()
      expect(audit.violations).toEqual([])

      await page.locator('.guide summary').click()
      for (const size of ['100%', '200%']) {
        await page.evaluate((value) => {
          document.documentElement.style.fontSize = value
        }, size)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
      }

      // The gallery uses an inert, proportional iframe for each example.
      const frameHeight = Math.round((320 * height) / width)
      await page.setViewportSize({ width: 320, height: frameHeight })
      await page.goto(file.replace('.html', '.preview.html'))
      await page.evaluate(() => {
        document.documentElement.style.fontSize = ''
      })
      await expect(page.locator('.guide')).toBeHidden()
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
        frameHeight + 1,
      )
    })
  }
})

test('offline examples and gallery frames use the packaged brand fonts', async ({ page }) => {
  const fonts = [
    ['sans', 'regular', 'NG-SOS Sans', 400],
    ['sans', 'semibold', 'NG-SOS Sans', 600],
    ['signal', 'semibold', 'NG-SOS Signal', 600],
    ['compact', 'regular', 'NG-SOS Compact', 400],
  ] as const
  const files = await Promise.all(
    fonts.map(async ([family, cut]) => {
      const file = await readFile(`assets/type-lab/${family}/${cut}.woff2`)
      return 'data:font/woff2;base64,' + file.toString('base64')
    }),
  )
  for (const { id, file } of templates) {
    for (const path of [file, file.replace('.html', '.preview.html')]) {
      await test.step(path, async () => {
        await page.goto(path)
        if (id === 'app') {
          await expect(page.locator('body')).toHaveCSS('font-family', /^"Open Sans"/)
          return
        }
        const css = await page.locator('style[id$="-font"]').allTextContents()
        expect(css).toHaveLength(3)
        for (const source of css) expect(source).toContain('SIL OPEN FONT LICENSE Version 1.1')
        for (const url of files) expect(css.some((text) => text.includes(url))).toBe(true)
        const loaded = await page.evaluate(
          async (faces) =>
            Promise.all(
              faces.map(async ([, , family, weight]) => {
                const matches = await document.fonts.load(`${weight} 32px "${family}"`, 'Příjezd 10:21')
                return matches.length === 1 && matches[0].status === 'loaded'
              }),
            ),
          fonts,
        )
        expect(loaded.every(Boolean)).toBe(true)
        await expect(page.locator('body')).toHaveCSS('font-family', /^"NG-SOS Sans"/)
        const headline = id === 'mug' || id === 't-shirt' ? '#message text' : 'h1'
        await expect(page.locator(headline)).toHaveCSS('font-family', /^"NG-SOS Signal"/)
      })
    }
  }
})

test('each embedded logo is the unchanged released variant', async ({ page, request }) => {
  const { logos }: { logos: { id: string; svg: string }[] } = JSON.parse(
    await readFile('src/generated/press.json', 'utf8'),
  )
  for (const { id, file, masters } of templates) {
    await page.goto(file)
    const release =
      id === 'app'
        ? { id: 'portal', svg: 'favicon.svg' }
        : masters.map((id) => logos.find((logo) => logo.id === id)).find(Boolean)
    const merchandise = id === 'mug' || id === 't-shirt'
    const image = page.locator(id === 'app' ? '.portal-head img' : merchandise ? 'image.mark' : 'img.mark')
    await expect(image).toHaveCount(release ? 1 : 0)
    if (!release) continue
    const response = await request.get(release.svg)
    expect(response.ok()).toBe(true)
    await expect(image).toHaveAttribute(
      merchandise ? 'href' : 'src',
      'data:image/svg+xml;base64,' + (await response.body()).toString('base64'),
    )
    if (id === 'app') {
      await expect(image).toHaveAttribute('alt', '')
      await expect(page.locator('.portal-home')).toHaveAccessibleName('NG-SOS Portal')
      await expect(image).toBeVisible()
      continue
    }
    await expect(image).toHaveAttribute('data-variant', release.id)
    if (merchandise) {
      // Fit the whole master without distortion inside the original print area.
      await expect(image).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet')
      await expect(page.locator('#artwork')).toHaveAttribute('viewBox', '0 0 744 340')
      for (const [name, value] of Object.entries({ x: '100', y: '100', width: '544', height: '140' })) {
        await expect(image).toHaveAttribute(name, value)
      }
      continue
    }
    const padding = await image.evaluate((element) => {
      const css = getComputedStyle(element)
      return [css.paddingTop, css.paddingBottom, css.paddingLeft, css.paddingRight].map(
        (p) => parseFloat(p) / parseFloat(css.width),
      )
    })
    // Regression check for these layouts. The N still needs a visual check after master changes.
    expect(Math.min(...padding)).toBeCloseTo(0.18)
  }
})

test('the demo page and slides respond to keyboard input', async ({ page }) => {
  await page.goto('templates/v1/web.html')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('main details[open]')).toHaveCount(1)
  await expect(page.locator('main details[open] summary')).toContainText('Caller location')

  await page.goto('templates/v1/slides.html')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('heading', { name: /One building.*Two entrances/ })).toBeVisible()
  await expect(page.getByRole('img', { name: /Diagram of two doors/ })).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('status')).toHaveText('3 / 7')
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('status')).toHaveText('2 / 7')
})

test('standalone Portal reads edited records and deep-links to the archived note', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  // Simulate editing only the JSON in a downloaded copy, leaving the static preview unchanged.
  await page.route('**/templates/v1/app.html*', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(/(id="sample-exercises">)([^<]+)/, (_, start, json) => {
      const records = JSON.parse(json)
      records[1].id = 'EX-9999'
      records[1].note = 'Reviewed at the north gate.'
      return start + JSON.stringify(records)
    })
    await route.fulfill({ response, body })
  })
  await page.goto('templates/v1/app.html')
  const links = page.getByRole('region', { name: 'Incident results' }).getByRole('link')
  const edited = links.nth(1)
  await expect(edited).toHaveAttribute('href', /incident=EX-9999/)
  await links.first().press('ArrowDown')
  await expect(edited).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('link', { name: 'Back to archive' })).toBeFocused()
  await expect(page).toHaveURL(/incident=EX-9999/)
  await page.reload()
  await expect(page.getByRole('region', { name: 'Caller details' })).toContainText(
    'Reviewed at the north gate.',
  )
  await page.keyboard.press('Escape')
  await expect(edited).toBeFocused()
})

test('mug and T-shirt show and export each side independently', async ({ page }) => {
  for (const id of ['mug', 't-shirt']) {
    await page.goto(`templates/v1/${id}.html`)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await expect(page.getByLabel('Flat artwork')).toBeChecked()
    await expect(page.locator('.flat')).toBeVisible()
    await expect(page.locator('.mockup')).toBeHidden()
    const save = page.locator('#save')
    const image = page.locator('#artwork image.mark')
    if (!(await image.count())) {
      await expect(save).toHaveCount(0)
      continue
    }
    const master = await image.getAttribute('href')
    expect(master).toBeTruthy()
    const proof = async (side: string) => {
      const [download] = await Promise.all([page.waitForEvent('download'), save.press('Enter')])
      expect(download.suggestedFilename()).toBe(`ng-sos-${id}-${side}-proof.svg`)
      const xml = await readFile(await download.path(), 'utf8')
      expect(xml).not.toContain('var(--')
      return xml
    }
    await expect(page.locator('.flat .front')).toBeVisible()
    expect(await proof('front')).toContain(master)
    await page.getByLabel('Show reverse').press('Space')
    await expect(page.locator('#reverse')).toBeChecked()
    await expect(page.locator('.flat .front')).toBeHidden()
    await expect(page.locator('.flat .back')).toBeVisible()
    const reverse = await proof('reverse')
    expect(reverse).toContain('Listen first.')
    expect(reverse).toContain('linearGradient')
    expect(reverse).toContain('NG-SOS Signal')
    expect(reverse).toContain('SIL OPEN FONT LICENSE Version 1.1')
    expect(
      reverse.includes((await readFile('assets/type-lab/signal/semibold.woff2')).toString('base64')),
    ).toBe(true)
    expect(reverse).not.toContain(master)
  }
})

test('print layouts keep the intended page count and size', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'PDF export requires Chromium')
  // Chromium writes a MediaBox in points per page. Allow 1 point for rounding.
  for (const [id, count, width, height] of [
    ['a4', 1, 595.28, 841.89],
    ['roll-up', 1, 2494.49, 6222.05],
    ['slides', 7, 720, 405],
  ] as const) {
    await page.goto(`templates/v1/${id}.html`)
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true })
    const output = pdf.toString('latin1')
    for (const face of ['NGSOSSignal-SemiBold', 'NGSOSSans-Regular', 'NGSOSSans-SemiBold']) {
      expect(output.includes(face), id + ' embeds ' + face).toBe(true)
    }
    const pages = [...output.matchAll(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/g)]
    expect(pages, id).toHaveLength(count)
    for (const [, w, h] of pages) {
      expect(Math.abs(Number(w) - width)).toBeLessThan(1)
      expect(Math.abs(Number(h) - height)).toBeLessThan(1)
    }
  }
})
