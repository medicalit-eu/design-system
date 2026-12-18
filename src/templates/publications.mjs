import { brand } from '../data/content.mjs'

const page = (size, width) => `
  .frame { max-width: ${width} }
  @page { size: ${size}; margin: 0 }
  @media print {
    .frame { max-width: none }
    .sheet { break-inside: avoid }
  }`

export function a4({ status }, { image, lightSurface }) {
  return {
    html: `<article class="sheet brief">
  <header class="row${lightSurface ? ' light' : ''}">${image ?? '<strong>NG-SOS</strong>'}<span class="mono">${status} · Demo brief</span></header>
  <div class="title">
    <p class="mono">14 May 2027 · 10:00–10:30 · Studio B</p>
    <h1 class="gradient">Listen first.</h1>
  </div>
  <p class="lead">${brand.campaign}</p>
  <h2>One call, two perspectives</h2>
  <p>Follow a simulated call from a conference venue. On one screen you’ll see what the caller shares. On the other, you’ll see how the dispatcher receives it.</p>
  <h2>What we’ll show</h2>
  <dl>
    <dt class="mono">10:00</dt>
    <dd><strong>Locate the caller.</strong> Watch the caller’s position appear on the map and see which entrance is closest.</dd>
    <dt class="mono">10:10</dt>
    <dd><strong>See the scene.</strong> Compare what the dispatcher hears with what the caller can show on live video.</dd>
    <dt class="mono">10:20</dt>
    <dd><strong>Share the details.</strong> Follow the location and a message into the dispatch system. Bring your integration questions.</dd>
  </dl>
  <aside>We’ll use a fictional incident and sample data throughout the session.</aside>
  <footer class="row"><strong>ng-sos.com</strong><span>info@ng-sos.com</span><span class="mono">01 / 01</span></footer>
</article>`,
    css:
      page('210mm 297mm', '52.5rem') +
      `
  .brief { display: flex; flex-direction: column; padding: 5cqw 9cqw; font-size: 2.05cqw; line-height: 1.48 }
  .brief .mono { font-size: .85em }
  .brief header { padding: .8em 1.1em; background: var(--ng-accent); color: var(--ng-on-accent); border-radius: .45em }
  .brief header:has(.mark) { --logo-width: 13cqw; padding: 0 2.4cqw 0 0 }
  .brief header.light { background: var(--ng-surface); color: var(--ng-text); border-bottom: 1px solid var(--ng-border); border-radius: 0 }
  .brief .title { margin: 8cqw 0 3cqw }
  .brief h1 { width: fit-content; font-size: 10cqw; margin-top: .18em; letter-spacing: -.045em }
  .brief .lead { font-size: 1.38em; line-height: 1.33; letter-spacing: -.018em }
  .brief h2 { font-size: 1.45em; margin: 5cqw 0 1.5cqw }
  .brief dl { display: grid; grid-template-columns: 15% 1fr; margin: .25em 0 0 }
  .brief dl > * { margin: 0; border-top: 1px solid var(--ng-border); padding: 1.7cqw 0 }
  .brief dt { color: var(--ng-color-maroon) }
  .brief aside { margin-top: 3cqw; background: var(--ng-color-pink-light); border-left: .5cqw solid var(--ng-accent); padding: 2cqw 3cqw }
  .brief footer { margin-top: auto; padding-top: 1.6cqw; border-top: 1px solid var(--ng-accent); font-size: .9em }
  .brief footer strong { color: var(--ng-accent) }`,
  }
}

export function rollUp({ status }, { image, lightSurface }) {
  return {
    html: `<article class="sheet stand">
  <header>
    <div class="row mono${lightSurface ? ' light' : ''}">${image ?? '<span>NG-SOS</span>'}<span>${status}</span></div>
    <h1>Listen<br>first.</h1>
    <p>See what the<br>caller sees.</p>
  </header>
  <section>
    <h2>From the scene to<br>the control room.</h2>
    <p>${brand.campaign}</p>
  </section>
  <!-- EDIT EVENT HERE. The date, time and room are fictional. -->
  <footer>
    <h2>Join the live demo</h2>
    <p class="mono">14 May 2027 · 10:00 · Studio B</p>
    <strong>ng-sos.com</strong>
  </footer>
</article>`,
    css:
      page('850mm 2000mm', '36rem') +
      `
  .stand { display: flex; flex-direction: column; font-size: 4cqw; line-height: 1.25 }
  .stand header { background: var(--ng-color-maroon) var(--ng-gradient) right / 60% 100% no-repeat; color: var(--ng-on-accent); padding: 0 7cqw 11cqw }
  .stand .row { --logo-width: 29cqw; margin-inline: -7cqw; padding: 2.4cqw 7cqw 0 1.8cqw }
  .stand .row.light { background: var(--ng-surface); color: var(--ng-text) }
  .stand .mono { font-size: .76em }
  .stand h1 { margin: 13cqw 0 8cqw; font-size: 26cqw; line-height: .89; letter-spacing: -.038em }
  .stand header p { font-size: 8.6cqw; line-height: 1.05; letter-spacing: -.035em }
  .stand section { padding: 11cqw 7cqw 7cqw }
  .stand h2 { font-size: 7.3cqw; line-height: 1.07; letter-spacing: -.035em }
  .stand section p { font-size: 4.65cqw; margin-top: 4cqw; line-height: 1.3; letter-spacing: -.013em }
  .stand footer { margin-top:auto; padding: 8cqw 7cqw; background: var(--ng-color-pink-light); color: var(--ng-color-maroon) }
  .stand footer .mono { margin: 2cqw 0 8cqw; font-size: 3.8cqw; letter-spacing: .03em }
  .stand footer strong { font-size: 5.2cqw; letter-spacing: -.035em }`,
  }
}

export function slides({ status }, { image, lightSurface }) {
  const footer = (n) =>
    `<footer class="row mono"><span>${status} · Live demo</span><span>0${n} / 03</span></footer>`
  return {
    html: `<div class="deck">
  <section class="sheet cover${lightSurface ? ' light' : ''}">
    ${image ?? '<p class="mono">NG-SOS</p>'}
    <h1>Listen first.</h1>
    <p>See what the caller sees.</p>
    ${footer(1)}
  </section>
  <section class="sheet content">
    <p class="mono">NG-SOS / Inside the control room</p>
    <h2 class="gradient">What’s happening at the scene?</h2>
    <div class="pair">
      <div>
        <h3>Caller location</h3>
        <p>The dispatcher sees the caller’s position on a map while they talk.</p>
      </div>
      <div>
        <h3>Live video</h3>
        <p>The caller can show the dispatcher what’s happening, even when it’s hard to put into words.</p>
      </div>
    </div>
    ${footer(2)}
  </section>
  <section class="sheet closing">
    <p class="mono">NG-SOS / Live demo</p>
    <h2>Follow a call from<br>both sides.</h2>
    <p>14 May 2027 · 10:00 · Studio B</p>
    <p class="contact">ng-sos.com</p>
    ${footer(3)}
  </section>
</div>
<nav class="controls" aria-label="Slides" hidden>
  <button type="button" id="prev">Previous</button>
  <output></output>
  <button type="button" id="next">Next</button>
</nav>`,
    css:
      page('960px 540px', '90rem') +
      `
  .sheet { position: relative; display: flex; flex-direction: column; padding: 4cqw 6cqw; font-size: 2.55cqw }
  .sheet .mono { font-size: 1.5cqw }
  .cover { color: var(--ng-on-accent); background: var(--ng-color-maroon) var(--ng-gradient) right / 72% 100% no-repeat }
  .cover:has(.mark) { --logo-width: 15cqw; padding-top: 1.5cqw }
  .cover.light { background: var(--ng-surface); color: var(--ng-text) }
  .cover .mark { margin-left: -2.7cqw }
  .cover h1 { margin: 5.2cqw 0 1.1cqw; font-size: 12.2cqw; letter-spacing: -.035em }
  .cover h1 + p { font-size: 3.7cqw; line-height:1.08; letter-spacing: -.025em }
  .sheet footer { margin-top: auto; width: 100% }
  .cover footer span:last-child { background: var(--ng-color-maroon); color: var(--ng-on-accent); padding: .25em .6em; border-radius: .25em }
  .content h2 { font-size: 5.45cqw; margin: 6cqw 0 5cqw; letter-spacing: -.032em }
  .pair { display: grid; gap: 5cqw; grid-template-columns: 1fr 1fr }
  .pair div { border-top: .16cqw solid var(--ng-accent); padding-top: 2.4cqw }
  .pair h3 { margin-bottom: 1cqw; font-size: 3.6cqw }
  .pair p { line-height: 1.35; font-size: 2.32cqw }
  .closing { background: var(--ng-color-maroon); color: var(--ng-on-accent) }
  .closing h2 { margin: 5cqw 0 2cqw; font-size: 8cqw; line-height: .98; letter-spacing: -.04em }
  .closing .contact { margin-top: 2cqw; font-weight: var(--ng-weight-demi) }
  nav:not([hidden]) { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 1rem; padding: 1rem 0 }
  button { padding: .6rem 1rem; border: 0; background: var(--ng-color-maroon); color: var(--ng-on-accent); border-radius: var(--ng-radius-sm) }
  @media screen {
    .sheet[hidden], #preview:target .sheet:not(:first-child) { display: none }
    .frame { max-width: min(90rem, max(30rem, calc((100dvh - 5rem) * 16 / 9))) }
  }
  @media print {
    .sheet { display: flex !important }
    .sheet + .sheet { break-before: page }
  }`,
    script: `const slides = [...document.querySelectorAll('.sheet')]
const nav = document.querySelector('nav')
let current = 0
function goTo(index) {
  current = (index + slides.length) % slides.length
  slides.forEach((slide, i) => { slide.hidden = i !== current })
  nav.querySelector('output').value = (current + 1) + ' / ' + slides.length
}
nav.hidden = false
nav.querySelector('#prev').onclick = () => goTo(current - 1)
nav.querySelector('#next').onclick = () => goTo(current + 1)
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowRight') goTo(current + 1)
  if (event.key === 'ArrowLeft') goTo(current - 1)
})
goTo(0)`,
  }
}
