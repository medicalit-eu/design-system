const lab = document.querySelector<HTMLElement>('#lab')!
const scene = document.querySelector<HTMLSelectElement>('#scene')!
const slider = document.querySelector<HTMLInputElement>('#width')!
const widthValue = document.querySelector<HTMLOutputElement>('#width-value')!
const readable = document.querySelector<HTMLInputElement>('#readable')!
const zoom = document.querySelector<HTMLButtonElement>('#zoom')!
const note = document.querySelector<HTMLInputElement>('#note')!
const address = document.querySelector<HTMLInputElement>('#address')!
const language = document.querySelector<HTMLAnchorElement>('#language')!
const cards = [...lab.querySelectorAll<HTMLElement>('article[data-family]')]
const viewports = [...lab.querySelectorAll<HTMLElement>('.viewport')]
const fonts = [...lab.querySelectorAll<HTMLButtonElement>('button[data-font]')]
const views = [...lab.querySelectorAll<HTMLButtonElement>('button[data-view]')]
const cs = document.documentElement.lang === 'cs'
const t = (en: string, cz: string) => (cs ? cz : en)
const params = new URLSearchParams(location.search)
let font = fonts.find((b) => b.dataset.font === params.get('font'))?.dataset.font ?? 'all'
let full = params.get('view') === 'full'
let actual = params.get('zoom') === '1'
if ([...scene.options].some((o) => o.value === params.get('scene'))) scene.value = params.get('scene')!
if (params.has('width')) slider.value = params.get('width')!
let preferredWidth = slider.value
// Keep the panel width stable when switching from three columns to one.
function fitWidth() {
  const style = getComputedStyle(lab)
  const columns = window.matchMedia('(max-width:920px)').matches ? 1 : 3
  const gap = parseFloat(getComputedStyle(document.getElementById('canvas')!).columnGap)
  const paper = getComputedStyle(lab.querySelector<HTMLElement>('.paper')!)
  const room =
    lab.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - (columns - 1) * gap
  const max = Math.floor(room / columns - parseFloat(paper.paddingLeft) - parseFloat(paper.paddingRight))
  slider.max = String(Math.max(Number(slider.min), Math.min(420, max)))
  slider.value = preferredWidth
  lab.style.setProperty('--panel', slider.value + 'px')
}

readable.checked = params.get('readable') === '1'

function lines(el: HTMLElement) {
  const range = document.createRange()
  range.selectNodeContents(el)
  return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size
}

function inkWidth(el: HTMLElement) {
  // Use the browser's own shaping and tabular digits, including Czech accents.
  const text = el.cloneNode(true) as HTMLElement
  text.removeAttribute('data-sample')
  text.style.cssText =
    'position:fixed;left:0;top:0;visibility:hidden;width:max-content;white-space:nowrap;max-width:none'
  text.style.fontSize = getComputedStyle(el).fontSize
  el.parentElement!.append(text)
  const width = Math.round(text.getBoundingClientRect().width)
  text.remove()
  return width
}

function measure() {
  for (const card of cards) {
    if (card.hidden) continue
    const viewport = card.querySelector<HTMLElement>('.viewport')!
    if (full) {
      viewport.style.setProperty('--scale', String(viewport.getBoundingClientRect().width / 1440))
      continue
    }
    const panel = card.querySelector<HTMLElement>('.focus')!
    widthValue.value = Math.round(panel.getBoundingClientRect().width) + ' px'
    const metrics = card.querySelector<HTMLElement>('.metrics')!
    const values: HTMLElement[] = []
    for (const [key, label] of [
      ['note', t('Note', 'Poznámka')],
      ['address', t('Address', 'Adresa')],
    ]) {
      const el = [...panel.querySelectorAll<HTMLElement>('[data-sample="' + key + '"]')].find(
        (e) => e.offsetWidth,
      )
      if (!el) continue
      const n = lines(el)
      const unit = t(n === 1 ? 'line' : 'lines', n === 1 ? 'řádek' : n >= 2 && n <= 4 ? 'řádky' : 'řádků')
      const row = document.createElement('span')
      const count = document.createElement('span')
      count.textContent = inkWidth(el) + ' px · ' + n + ' ' + unit
      row.append(label, count)
      values.push(row)
    }
    metrics.replaceChildren(...values)
    metrics.hidden = !values.length
  }
}

function updateText() {
  for (const field of [note, address]) {
    for (const target of lab.querySelectorAll(
      '.incident [data-sample="' + field.id + '"],.viewport .property [data-sample="' + field.id + '"]',
    )) {
      target.textContent = field.value.trim() || field.defaultValue
    }
  }
  measure()
}

function update() {
  lab.dataset.scene = scene.value
  lab.dataset.layout = full ? 'full' : 'focus'
  lab.dataset.familyChoice = font
  lab.toggleAttribute('data-adjusted', readable.checked)
  lab.toggleAttribute('data-zoom', full && actual)
  fitWidth()
  for (const b of fonts) b.setAttribute('aria-pressed', String(b.dataset.font === font))
  for (const b of views) b.setAttribute('aria-pressed', String(b.dataset.view === lab.dataset.layout))
  zoom.setAttribute('aria-pressed', String(actual))
  for (const card of cards) card.hidden = font !== 'all' && card.dataset.family !== font
  for (const viewport of viewports) {
    if (full && actual) viewport.tabIndex = 0
    else {
      viewport.removeAttribute('tabindex')
      viewport.scrollTo(0, 0)
    }
  }
  document.getElementById('custom')!.hidden = !scene.value.startsWith('detail')
  document.getElementById('address-field')!.hidden = scene.value.endsWith('missing')
  const unchanged = ['list', 'archive'].includes(scene.value)
  document.getElementById('status')!.textContent =
    readable.checked && unchanged
      ? t(
          'No readability changes in this scene. Try Incoming calls or Open incident.',
          'Tento scénář neobsahuje upravené prvky. Zkuste příchozí hovory nebo otevřený incident.',
        )
      : ''
  // Only test settings belong in shareable links. User-entered text stays in memory.
  const link = new URL(location.href)
  link.search = ''
  if (scene.value !== 'detailactive') link.searchParams.set('scene', scene.value)
  if (font !== 'all') link.searchParams.set('font', font)
  if (full) link.searchParams.set('view', 'full')
  if (readable.checked) link.searchParams.set('readable', '1')
  if (actual && full) link.searchParams.set('zoom', '1')
  if (preferredWidth !== slider.defaultValue) link.searchParams.set('width', preferredWidth)
  history.replaceState(null, '', link)
  language.search = link.search
  measure()
}

for (const b of fonts)
  b.addEventListener('click', () => {
    font = b.dataset.font!
    update()
  })
for (const b of views)
  b.addEventListener('click', () => {
    const next = b.dataset.view === 'full'
    if (next !== full && next && font === 'all') font = 'open'
    full = next
    update()
  })
for (const el of [scene, readable]) el.addEventListener('change', update)
slider.addEventListener('input', () => {
  preferredWidth = slider.value
  lab.style.setProperty('--panel', slider.value + 'px')
  measure()
})
slider.addEventListener('change', update)
for (const field of [note, address]) field.addEventListener('input', updateText)
zoom.addEventListener('click', () => {
  actual = !actual
  update()
})
document.getElementById('reset')!.addEventListener('click', () => {
  scene.selectedIndex = 0
  font = 'all'
  full = actual = readable.checked = false
  preferredWidth = slider.defaultValue
  for (const input of [slider, note, address]) input.value = input.defaultValue
  updateText()
  update()
})
for (const viewport of viewports) {
  viewport.addEventListener('scroll', () => {
    if (!actual || !full || font !== 'all') return
    for (const other of viewports)
      if (other !== viewport) other.scrollTo(viewport.scrollLeft, viewport.scrollTop)
  })
}
update()
window.addEventListener('resize', () => {
  fitWidth()
  measure()
})
const resize = new ResizeObserver(measure)
for (const el of lab.querySelectorAll('.focus,.viewport')) resize.observe(el)
document.fonts.addEventListener('loadingdone', measure)
document.fonts.ready.then(measure)
