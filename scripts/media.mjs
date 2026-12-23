import { strToU8, zipSync } from 'fflate'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { artwork } from '../src/media/artwork.mjs'
import { formats, captions, stories, describe } from '../src/media/story.mjs'

const navigation = `
const slides = Array.from(document.querySelectorAll('.sheet'))
const nav = document.querySelector('nav')
let current = 0
function goTo(number) {
  current = (number + slides.length) % slides.length
  slides.forEach((s,i) => {s.hidden = i !== current})
  nav.querySelector('output').value = (current + 1) + ' / ' + slides.length
}
nav.hidden = slides.length < 2
nav.querySelector('#prev').onclick = () => goTo(current-1)
nav.querySelector('#next').onclick = () => goTo(current+1)
document.addEventListener('click', e => {
  if (location.hash !== '#preview' || e.target.closest('.controls')) return
  goTo(current + (e.clientX < innerWidth / 3 ? -1 : 1))
})
document.addEventListener('keydown', e => {
  if(e.ctrlKey || e.metaKey || e.altKey) return
  if(e.key === 'Escape' && location.hash === '#preview') location.hash = ''
  const to = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:slides.length-1}
  if(Object.hasOwn(to,e.key)) { e.preventDefault(); goTo(to[e.key]) }
})
goTo(0)`

// Downloadable HTML is the render source. Nothing loads from another host.
export async function writeMedia({ tokens, fonts, artwork: master }) {
  const white = await master(['white-on-dark'])
  const red = await master(['primary-on-light'])
  if (!white.svgData || !red.svgData) throw new Error('Review both NG-SOS logos before generating media')
  const css = await readFile('src/media/artwork.css', 'utf8')
  const photos = {}
  for (const name of ['caller', 'cyclist', 'dispatcher']) {
    const bytes = await readFile('assets/examples/call/' + name + '.webp')
    photos[name] = 'data:image/webp;base64,' + bytes.toString('base64')
  }
  for (const lang of ['en', 'cs']) {
    const t = (en, cs) => (lang === 'cs' ? cs : en)
    const names = {
      slides: t('Presentation', 'Prezentace'),
      video: t('Film storyboard', 'Scénář videa'),
      reel: t('Reel storyboard', 'Scénář Reelu'),
      posts: t('Social carousel', 'Série příspěvků'),
      chat: t('Chat translation', 'Překlad chatu'),
    }
    for (const format of Object.keys(formats)) {
      const { content, width, height } = artwork(format, lang, { red, white, photos })
      const head = `<!DOCTYPE html>
<html lang="${lang}"><head>
<meta charset="UTF-8">
<meta name="color-scheme" content="only light">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${names[format]} · NG-SOS</title>
${fonts}
<style>
${tokens}
:root{--aspect:${width} / ${height}}
${css}
@page {size:${width / 2}px ${height / 2}px;margin:0}
nav:not([hidden]){display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.7rem;padding:.75rem}
nav a{color:var(--ng-color-maroon)}
button{color:white;background:var(--ng-color-maroon);font:500 1rem var(--ng-font-sans);border:0;padding:.6rem 1rem;min-height:44px;cursor:pointer;border-radius:6px}
button:focus-visible,summary:focus-visible{outline:3px solid var(--ng-accent);outline-offset:3px}
.guide{max-width:45rem;padding:1rem;margin:auto}
.guide p{margin-top:.7rem}
summary{cursor:pointer;font-weight:600}
</style></head>`
      const html = `${head}
<body class="${format}" id="preview">
<main class="frame">
<!-- EDIT HERE. One section per frame. data-seconds is the hold time in the film. -->
${content}
<nav class="controls" aria-label="${names[format]}" hidden>
  <button type="button" id="prev">${t('Previous', 'Zpět')}</button>
  <output aria-live="polite"></output>
  <button type="button" id="next">${t('Next', 'Další')}</button>
  ${format === 'slides' ? '<a href="#preview">' + t('Present', 'Promítat') + '</a>' : ''}
</nav>
<div class="guide controls">
<details><summary>${t('Proposed · Edit this example', 'Návrh · Jak upravit ukázku')}</summary>
<p>${t('Open this file in a text editor. Find EDIT HERE, change the text in each section and check the line breaks. Use the arrows to step through the frames. Print with backgrounds on and headers off.', 'V textovém editoru najděte EDIT HERE, upravte text v jednotlivých sekcích a ověřte zalomení. Listujte pomocí šipek. Pro tisk zapněte pozadí a vypněte záhlaví a zápatí.')}</p>
<p>${t('This example uses generated images and a fictional map. Replace them only with cleared materials. Use the complete NG-SOS logo with one N of clear space. Keep the included font licenses.', 'Ukázka obsahuje generované snímky a smyšlený plánek. Nahrazujte je jen schválenými podklady. Používejte celé logo NG-SOS s ochrannou zónou jednoho písmene N. Zachovejte přiložené licence písem.')}</p>
</details></div>
</main><script>${navigation}</script>
</body></html>`
      await writeFile('public/templates/v1/' + format + '.' + lang + '.html', html)
      if (format === 'slides' && lang === 'en') {
        await writeFile('public/templates/v1/slides.html', html)
        const first = content.slice(0, content.indexOf('</section>') + '</section>'.length)
        await writeFile(
          'public/templates/v1/slides.preview.html',
          head + '<body class="snapshot slides"><main class="frame">' + first + '</main></body></html>',
        )
      }
    }
  }
}

// Keep the editable examples and their rendered counterparts together for the team.
export async function mediaKits() {
  const target = 'public/downloads/media/v1'
  await mkdir(target, { recursive: true })
  const bytes = async (path) => new Uint8Array(await readFile(path))
  for (const lang of ['en', 'cs']) {
    const files = {}
    const story = stories(lang)
    const cs = lang === 'cs'
    const text = captions(lang)
    // A portable NG-SOS Slides storyboard. Each slide uses the deck's blank layout with no extra marks.
    const deck = story.slides
      .map((slide, i) => {
        const title = slide.title.replaceAll('\n', ' ')
        const head =
          i === 0 ? ['theme: ../../theme', 'lang: ' + lang, 'aspectRatio: 16/9', 'zachranka: false'] : []
        const alt = describe(slide, lang).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
        return [
          '---',
          ...head,
          'title: ' + JSON.stringify(title),
          'layout: blank',
          'logos: false',
          '---',
          '',
          '<img src="./frames/slide-' +
            (i + 1) +
            '.webp" alt="' +
            alt +
            '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;margin:0" />',
          '',
          '<!--',
          slide.note,
          '-->',
          '',
        ].join('\n')
      })
      .join('\n')
    files['slides.md'] = strToU8(deck)
    for (const i of story.slides.keys()) {
      const file = 'slide-' + (i + 1) + '.webp'
      files['frames/' + file] = [await bytes('public/media/v1/' + lang + '/' + file), { level: 0 }]
    }
    const readme = [
      '# NG-SOS · ' + (cs ? 'Pád cyklisty' : 'A cyclist fell'),
      cs
        ? 'Návrh pro tým. Snímky lidí a místa vznikly pomocí AI. Modelový hovor a schémata neobsahují soukromé záznamy.'
        : 'Design proposal for the team. The people and scene are AI-generated. The sample call and diagrams contain no private records.',
      cs
        ? 'Pro NG-SOS Slides patří slides.md a složka frames do jedné nové složky v decks/. Snímky jsou obrázky s poznámkami řečníka. Upravujte zdroj v slides.html a exportujte změněné snímky v rozměru 1920 × 1080. Pro náhled otevřete slides.html a vyberte Promítat. Listujte šipkami nebo klepnutím na pravou či levou stranu snímku. Klávesou Esc se vraťte k ovládání. Při tisku zapněte pozadí a vypněte záhlaví. Pro úpravy najděte v HTML souborech EDIT HERE. Neměňte logo ani licenční poznámky.'
        : 'For NG-SOS Slides put slides.md and frames together in a new folder under decks/. This is an image-based storyboard with speaker notes. Edit slides.html and re-export the affected frames at 1920 × 1080. For a preview, open slides.html and select Present. Navigate with the arrow keys or tap the right or left side. Press Esc to return to the controls. Print with backgrounds enabled and headers off. To edit, find EDIT HERE in the HTML files. Keep the logo intact and preserve license notices.',
      cs ? '## Poznámky k prezentaci' : '## Presentation notes',
      ...story.slides.map((s, i) => i + 1 + '. ' + s.note),
    ]
    const headings = cs
      ? { video: 'Produktové video', reel: 'Reel', posts: 'Série příspěvků', chat: 'Překlad chatu' }
      : { video: 'Product video', reel: 'Reel', posts: 'Carousel', chat: 'Chat translation' }
    for (const format of Object.keys(formats)) {
      files[format + '.html'] = await bytes('public/templates/v1/' + format + '.' + lang + '.html')
      if (format === 'slides') continue
      readme.push('## ' + headings[format] + ' · ' + formats[format].join(' × '))
      if (text[format]) readme.push(text[format])
      readme.push(cs ? '### Popis obsahu' : '### Descriptions')
      let start = 0
      for (const [i, scene] of story[format].entries()) {
        const time =
          format === 'video' || format === 'reel' ? '0:' + String(start).padStart(2, '0') + ' · ' : ''
        readme.push(i + 1 + '. ' + time + describe(scene, lang))
        start += scene.seconds ?? 0
      }
    }
    const names = [
      'video.mp4',
      'reel.mp4',
      'chat.png',
      ...story.posts.map((_, i) => 'post-' + (i + 1) + '.png'),
    ]
    for (const file of names)
      files[file] = [await bytes('public/media/v1/' + lang + '/' + file), { level: 0 }]
    files['README.md'] = strToU8(readme.join('\n\n') + '\n')
    await writeFile(
      target + '/ng-sos-' + lang + '.zip',
      zipSync(files, { level: 6, mtime: new Date(2026, 11, 20) }),
    )
  }
}
