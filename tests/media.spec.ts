import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { formats, stories, captions } from '../src/media/story.mjs'
import { unzipSync, strFromU8 } from 'fflate'

async function download(page: Page, url: URL) {
  const response = await page.request.get(url.href)
  expect(response.status(), url.pathname).toBe(200)
  return response.body()
}

for (const language of ['cs', 'en'] as const) {
  const story = stories(language)

  test(`${language} kit contains offline originals, exports, speaker notes and captions`, async ({
    page,
    baseURL,
  }) => {
    const url = new URL('downloads/media/v1/ng-sos-' + language + '.zip', baseURL)
    const zip = unzipSync(await download(page, url))
    const readme = strFromU8(zip['README.md'])
    const deck = strFromU8(zip['slides.md'])
    expect(deck).toContain('theme: ../../theme')
    for (const [i, slide] of story.slides.entries()) {
      expect(readme).toContain(slide.note)
      expect(deck).toContain(slide.note)
      expect(deck).toContain('./frames/slide-' + (i + 1) + '.webp')
      expect(zip['frames/slide-' + (i + 1) + '.webp'].length).toBeGreaterThan(1000)
    }
    for (const caption of Object.values(captions(language))) expect(readme).toContain(caption)
    for (const format of Object.keys(formats)) {
      const source = strFromU8(zip[format + '.html'])
      expect(source.includes('<html lang="' + language + '">')).toBe(true)
      expect(source.includes('EDIT HERE')).toBe(true)
      expect(source.includes('SIL OPEN FONT LICENSE')).toBe(true)
    }
    for (const file of ['video.mp4', 'reel.mp4', 'post-1.png', 'post-2.png', 'post-3.png', 'chat.png']) {
      expect(
        Buffer.from(zip[file]).equals(
          await download(page, new URL('media/v1/' + language + '/' + file, baseURL)),
        ),
        file,
      ).toBe(true)
    }
  })

  test(`${language} media sources are readable offline at export size without scripts`, async ({
    browser,
    page,
    baseURL,
  }) => {
    const offline = await browser.newPage({ offline: true, javaScriptEnabled: false })
    for (const [format, [width, height]] of Object.entries(formats)) {
      await test.step(format, async () => {
        const scenes = story[format as keyof typeof story]
        const url = new URL(`templates/v1/${format}.${language}.html`, baseURL)
        const html = await download(page, url)
        await offline.setViewportSize({ width, height })
        // Keep every scene in reading order. Render at full width, just like the offline exporter.
        await offline.setContent(
          html.toString('utf8') +
            `<style>
          .controls { display:none!important }
          .frame { width:100%!important; max-width:none!important; margin:0!important }
          .sheet { --time:.8 }
        </style>`,
        )
        await expect(offline.locator('html')).toHaveAttribute('lang', language)
        await expect(offline.locator('.sheet:visible')).toHaveCount(scenes.length)
        await expect(offline.locator('.sheet img.logo[alt="NG-SOS"]:visible')).toHaveCount(scenes.length)
        const result = await offline.evaluate(async () => {
          await Promise.all([document.fonts.ready, ...Array.from(document.images, (img) => img.decode())])
          const fonts = [...document.fonts]
            .filter((font) => font.status === 'loaded')
            .map((font) => font.family)
          const problems: string[] = []
          const titles = Array.from(document.querySelectorAll('.sheet'), (sheet, i) => {
            const bounds = sheet.getBoundingClientRect()
            const logo = sheet.querySelector('img.logo[alt="NG-SOS"]')!.getBoundingClientRect()
            if (Math.abs(bounds.width - innerWidth) > 1 || Math.abs(bounds.height - innerHeight) > 1)
              problems.push(`Scene ${i + 1} has the wrong format`)
            const text = '.title,.body,.role,.domain,.index,.credit,.exchange p,figcaption'
            for (const el of sheet.querySelectorAll(text + ',.words,.logo,.window,.photo,.plan,.evidence')) {
              const rect = el.getBoundingClientRect()
              const name = `Scene ${i + 1} · ${el.getAttribute('class') || el.tagName}`
              if (
                rect.left < bounds.left - 1 ||
                rect.top < bounds.top - 1 ||
                rect.right > bounds.right + 1 ||
                rect.bottom > bounds.bottom + 1 ||
                el.scrollWidth > el.clientWidth + 1 ||
                (el.matches(text) &&
                  getComputedStyle(el).overflowY !== 'visible' &&
                  el.scrollHeight > el.clientHeight + 1)
              )
                problems.push(name + ' overflows')
              if (
                el.matches(text) &&
                rect.right > logo.left &&
                rect.left < logo.right &&
                rect.bottom > logo.top &&
                rect.top < logo.bottom
              )
                problems.push(name + ' overlaps the logo')
            }
            return sheet.querySelector('.title')!.textContent
          })
          return { titles, fonts, problems }
        })
        expect(result.problems).toEqual([])
        expect(result.fonts).toEqual(
          expect.arrayContaining(['NG-SOS Sans', 'NG-SOS Signal', 'NG-SOS Compact']),
        )
        expect(result.titles).toEqual(scenes.map((scene) => scene.title.replaceAll('\n', '')))
      })
    }
    await offline.close()
  })

  test(`${language} downloads match the scene counts, dimensions and film durations`, async ({
    page,
    baseURL,
  }) => {
    const file = (name: string) => download(page, new URL(`media/v1/${language}/${name}`, baseURL))
    const image = async (name: string, [width, height]: number[]) => {
      const meta = await sharp(await file(name)).metadata()
      expect(meta, name).toMatchObject({ width, height, format: name.split('.').pop() })
    }
    for (const i of story.slides.keys()) await image(`slide-${i + 1}.webp`, formats.slides)
    for (const i of story.posts.keys()) await image(`post-${i + 1}.png`, formats.posts)
    await image('chat.png', formats.chat)
    for (const format of ['video', 'reel'] as const) {
      await image(`${format}.webp`, formats[format])
      // These short, single-track faststart MP4s put movie and track headers before media data.
      // Read the headers directly so CI does not need ffmpeg or a browser H.264 decoder.
      const mp4 = await file(`${format}.mp4`)
      expect(mp4.toString('ascii', 4, 8)).toBe('ftyp')
      const movie = mp4.indexOf('mvhd')
      const track = mp4.indexOf('tkhd')
      expect(movie).toBeGreaterThan(0)
      expect(track).toBeGreaterThan(movie)
      expect(mp4.indexOf('mdat')).toBeGreaterThan(track)
      const end = track - 4 + mp4.readUInt32BE(track - 4)
      expect([mp4.readUInt16BE(end - 8), mp4.readUInt16BE(end - 4)]).toEqual(formats[format])
      const seconds = story[format].reduce((sum, scene) => sum + scene.seconds, 0)
      expect(mp4[movie + 4]).toBe(0) // Version 0 uses a 32-bit timescale and duration.
      expect(mp4.readUInt32BE(movie + 20) / mp4.readUInt32BE(movie + 16)).toBe(seconds)
    }
  })
}

test('presenting, playing on a loop and changing language preserve the chosen format', async ({ page }) => {
  await page.goto('media/cs/#slides')
  const slides = page.locator('#slides')
  await slides.getByRole('button', { name: 'Další' }).click()
  await expect(slides.locator('output')).toHaveText('2 / 7')
  await slides.getByRole('button', { name: 'Snímek 5' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(slides.getByRole('button', { name: 'Snímek 6' })).toBeFocused()
  await expect(slides.locator('figure:visible figcaption')).toContainText('integraci')
  await page.locator('#social .next').click()
  await expect(page.locator('#social output')).toHaveText('2 / 3')
  await expect(slides.locator('output')).toHaveText('6 / 7')
  await page.locator('#video input').check()
  await expect(page.locator('#video video')).toHaveJSProperty('loop', true)
  await page.locator('#reel input').check()
  await expect(page.locator('#reel .inset')).toBeVisible()
  await page.locator('#reel summary').click()
  await expect(page.locator('#reel ol li:visible')).toHaveCount(5)
  await page.locator('.jump [href="#reel"]').click()
  await page.locator('#media-language').click()
  await expect(page).toHaveURL(/media\/#reel$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await slides.getByRole('link', { name: 'Present', exact: true }).click()
  // The self-contained HTML can paint its first photo before parsing the remaining slides.
  await expect(page.locator('nav output')).toHaveText('1 / 7')
  await expect(page.locator('.sheet:visible')).toHaveCount(1)
  await expect(page.locator('nav')).toBeHidden()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.scene-map')).toBeVisible()
  await page.locator('.sheet:visible').click()
  await expect(page.locator('.scene-dispatcher')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('nav')).toBeVisible()
})

test('media remains readable without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('media/cs/')
  await expect(page.locator('#slides figure:visible')).toHaveCount(7)
  await expect(page.locator('#social figure:visible')).toHaveCount(3)
  await expect(page.locator('.media-guide button:visible')).toHaveCount(0)
  await expect(page.locator('video[controls]')).toHaveCount(2)
  await page.close()
})
