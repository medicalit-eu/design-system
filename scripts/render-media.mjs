// Local export only. Run after generating the offline HTML, outside the site build.
// node scripts/render-media.mjs [--lang cs|en|all] [--format video,reel]
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { parseArgs, promisify } from 'node:util'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { formats as sizes } from '../src/media/story.mjs'

const fps = 25
const reveal = 0.8
const ffmpeg = promisify(execFile)

async function encode(directory, format, timeline, frames) {
  // A repeated endpoint gives the last still a duration. Cap the output at the exact cut.
  timeline.push(timeline.at(-2))
  await writeFile(`${directory}/frames.txt`, timeline.join('\n') + '\n')
  await ffmpeg(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-nostdin',
      '-f',
      'concat',
      '-i',
      'frames.txt',
      '-an',
      '-vf',
      `fps=${fps},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,` +
        'setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv',
      '-frames:v',
      String(frames),
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '17',
      '-movflags',
      '+faststart',
      `${format}.mp4`,
    ],
    { cwd: directory },
  )
}

async function render(browser, lang, format, directory) {
  const [width, height] = sizes[format]
  const source = `public/templates/v1/${format}.${lang}.html`
  const html = await readFile(source, 'utf8')
  const page = await browser.newPage({ viewport: { width, height }, offline: true, javaScriptEnabled: false })
  const movie = format === 'video' || format === 'reel'
  const timeline = []
  const exports = []
  let total = 0
  try {
    // Include the export styles up front. With scripts disabled, addStyleTag's load event cannot fire.
    await page.setContent(
      html +
        `<style>
      html,body { margin:0!important; padding:0!important; overflow:hidden!important }
      .controls { display:none!important }
      .frame { width:100%!important; max-width:none!important; margin:0!important }
      .sheet { display:none!important }
      .sheet.active { display:block!important }
      *,*::before,*::after { animation:none!important; transition:none!important }
    </style>`,
    )
    const sheets = await page.locator('.sheet').all()
    if (!sheets.length || (format === 'chat' && sheets.length !== 1))
      throw new Error(`${source}: unexpected sheet count ${sheets.length}`)
    for (const [index, sheet] of sheets.entries()) {
      // Hold the question before its reply and show consent before the video reaches dispatch.
      const delay = await sheet.evaluate((el) =>
        el.classList.contains('scene-confirm') ? 1.8 : el.classList.contains('scene-transfer') ? 1.4 : 0,
      )
      const duration = await sheet.evaluate(async (el, end) => {
        document.querySelectorAll('.sheet.active').forEach((item) => item.classList.remove('active'))
        el.classList.add('active')
        el.style.setProperty('--time', String(end))
        const bounds = el.getBoundingClientRect()
        if (
          Math.abs(bounds.x) > 1 ||
          Math.abs(bounds.y) > 1 ||
          Math.abs(bounds.width - innerWidth) > 1 ||
          Math.abs(bounds.height - innerHeight) > 1
        )
          throw new Error(
            `Expected ${innerWidth}×${innerHeight} at 0,0. Got ${bounds.width}×${bounds.height} at ${bounds.x},${bounds.y}.`,
          )
        await Promise.all([
          document.fonts.ready,
          ...Array.from(el.querySelectorAll('img'), (img) => img.decode()),
        ])
        if ([...document.fonts].some((font) => font.status === 'error'))
          throw new Error('Font failed to load')
        return Number(el.dataset.seconds)
      }, reveal)
      if (!movie || index === 0) {
        const file = movie
          ? `${format}.webp`
          : format === 'chat'
            ? 'chat.png'
            : format === 'slides'
              ? `slide-${index + 1}.webp`
              : `post-${index + 1}.png`
        const image = sharp(await page.screenshot())
        if (file.endsWith('.webp')) image.webp({ quality: 88 })
        else image.png({ compressionLevel: 9 })
        await image.toFile(`${directory}/${file}`)
        exports.push(file)
      }
      if (!movie) continue
      if (!Number.isSafeInteger(duration) || duration < 1)
        throw new Error(`${source}: missing or invalid data-seconds on scene ${index + 1}`)
      // Capture only the moving part. ffmpeg holds the last PNG until the next cut.
      for (let frame = 0; frame <= reveal * fps; frame++) {
        const time = frame / fps
        await sheet.evaluate((el, t) => el.style.setProperty('--time', String(t)), time)
        const name = `${index}-${frame}.png`
        await page.screenshot({ path: `${directory}/${name}` })
        timeline.push(
          `file ${name}`,
          `duration ${time === reveal ? duration - reveal - delay : 1 / fps + (frame === 0 ? delay : 0)}`,
        )
      }
      total += duration * fps
    }
  } finally {
    await page.close()
  }
  if (movie) {
    await encode(directory, format, timeline, total)
    exports.push(`${format}.mp4`)
  }
  const output = `public/media/v1/${lang}`
  await mkdir(output, { recursive: true })
  for (const file of exports) await rename(`${directory}/${file}`, `${output}/${file}`)
  console.log(`${source} → ${output}/ (${exports.join(', ')})`)
}

const { values } = parseArgs({
  options: {
    lang: { type: 'string', default: 'all' },
    format: { type: 'string', default: 'all' },
    all: { type: 'boolean' },
  },
})
const languages = values.all || values.lang === 'all' ? ['cs', 'en'] : [values.lang]
const formats = values.all || values.format === 'all' ? Object.keys(sizes) : values.format.split(',')
if (languages.some((lang) => !['cs', 'en'].includes(lang)) || formats.some((id) => !Object.hasOwn(sizes, id)))
  throw new Error('Choose --lang cs|en|all and --format slides,video,reel,posts,chat or all')

await mkdir('tmp', { recursive: true })
const browser = await chromium.launch()
try {
  for (const lang of languages) {
    for (const format of formats) {
      const directory = await mkdtemp(resolve('tmp/render-media-'))
      try {
        await render(browser, lang, format, directory)
      } finally {
        await rm(directory, { force: true, recursive: true })
      }
    }
  }
} finally {
  await browser.close()
}
