import { waves } from './art.mjs'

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
  <header class="row${lightSurface ? ' light' : ''}">${image ?? '<strong>NG-SOS / Learning lab</strong>'}<span class="mono">${status}</span></header>
  <div class="title">
    <div><p class="mono">Workshop 01 / Brief</p><h1 class="gradient">Listen first.</h1></div>
    ${waves()}
  </div>
  <p class="lead">What do two people picture when they hear the same words? This exercise makes the differences visible.</p>
  <h2>Before you start</h2>
  <p>Find a partner. You each need a pen and two sheets of paper. Sit back to back so neither of you can see the other person’s drawing.</p>
  <h2>Plan for 30 minutes</h2>
  <dl>
    <dt class="mono">10:00</dt>
    <dd><strong>Draw what you hear.</strong> One person draws a simple shape and describes it. The listener draws from the description alone.</dd>
    <dt class="mono">10:15</dt>
    <dd><strong>Compare your drawings.</strong> Put the two pages side by side. Find a difference and name the word that led to it.</dd>
    <dt class="mono">10:25</dt>
    <dd><strong>Swap roles.</strong> Pick a new shape. This time the listener can ask one question.</dd>
  </dl>
  <aside>After the exercise, write down one phrase you would change next time.</aside>
  <footer class="row mono"><span>NG-SOS / Workshop notes</span><span>01 / 01</span></footer>
</article>`,
    css: page('210mm 297mm', '52.5rem') + `
  .brief { display: flex; flex-direction: column; padding: 5cqw 9cqw; font-size: 2.1cqw; line-height: 1.48 }
  .brief .mono { font-size: .85em }
  .brief header { padding: .8em 1.1em; background: var(--ng-accent); color: var(--ng-on-accent); border-radius: .45em }
  .brief header:has(.mark) { --logo-width: 13cqw; padding: 0 2.4cqw 0 0 }
  .brief header.light { background: var(--ng-surface); color: var(--ng-text); border-bottom: 1px solid var(--ng-border); border-radius: 0 }
  .brief .title { display: flex; align-items: center; justify-content: space-between; margin: 6cqw 0 3cqw }
  .brief .title svg { width: 25cqw }
  .brief h1 { font-size: 9.5cqw; margin-top: .13em; letter-spacing: -.035em }
  .brief .lead { font-size: 1.35em; line-height: 1.36; letter-spacing: -.015em }
  .brief h2 { font-size: 1.45em; margin: 4.8cqw 0 1.5cqw }
  .brief dl { display: grid; grid-template-columns: 15% 1fr; margin: .25em 0 0 }
  .brief dl > * { margin: 0; border-top: 1px solid var(--ng-border); padding: 1.7cqw 0 }
  .brief dt { color: var(--ng-color-maroon) }
  .brief aside { margin-top: 3cqw; background: var(--ng-color-pink-light); border-left: .5cqw solid var(--ng-accent); padding: 2cqw 3cqw }
  .brief footer { margin-top: auto; padding-top: 1.6cqw; border-top: 1px solid var(--ng-accent) }`,
  }
}

export function rollUp({ status }, { image, lightSurface }) {
  return {
    html: `<article class="sheet stand">
  <header>
    <div class="row mono${lightSurface ? ' light' : ''}">${image ?? '<span>NG-SOS / Learning lab</span>'}<span>${status}</span></div>
    <h1>Listen<br>first.</h1>
    <p>A drawing workshop<br>for two people.</p>
    <!-- EDIT EVENT HERE. The conference, time and room are fictional. -->
    <p class="mono event">14 May 2027 · 10:00 · Studio B</p>
  </header>
  ${waves()}
  <ol>
    <li><div><h2>Describe a shape</h2><p>Keep the drawing hidden.</p></div></li>
    <li><div><h2>Draw what you hear</h2><p>Let the words guide your pen.</p></div></li>
    <li><div><h2>Compare notes</h2><p>Which words helped the most?</p></div></li>
  </ol>
  <footer class="mono">Learning Forum · Workshop 01</footer>
</article>`,
    css: page('850mm 2000mm', '36rem') + `
  .stand { display: flex; flex-direction: column; font-size: 4cqw }
  .stand header { background: var(--ng-color-maroon); color: var(--ng-on-accent); padding: 9cqw 7cqw }
  .stand header:has(.mark) { padding-top: 0 }
  .stand .row:has(.mark) { --logo-width: 26cqw; margin-inline: -7cqw; padding: 2.4cqw 7cqw 0 2.4cqw }
  .stand .row.light { background: var(--ng-surface); color: var(--ng-text) }
  .stand .row:has(.mark) + h1 { margin-top: 5cqw }
  .stand .mono { font-size: .76em }
  .stand h1 { margin: 8cqw 0 5cqw; font-size: 23cqw; line-height: .87; letter-spacing: -.035em }
  .stand header p { font-size: 6.4cqw; line-height: 1.1; color: var(--ng-color-pink); letter-spacing: -.025em }
  .stand header .event { margin-top: 5cqw; font-size: 3.6cqw; color: var(--ng-on-accent); letter-spacing: .04em }
  .stand svg { width: 62%; margin: 3cqw auto 0 }
  .stand ol { list-style: none; padding: 0 7cqw; counter-reset: steps }
  .stand li { display: flex; align-items: center; gap: 4cqw; border-bottom: .15cqw solid var(--ng-border); padding: 3.25cqw 0 }
  .stand li::before { display: grid; place-items: center; width: 10cqw; height: 10cqw; color: var(--ng-on-accent); border-radius: 50%; background: var(--ng-accent); counter-increment: steps; content: counter(steps,decimal-leading-zero); font-family: var(--ng-font-mono) }
  .stand h2 { font-size: 1.42em; margin-bottom: .25em }
  .stand footer { margin-top: auto; text-align: center; padding: 6.5cqw; background: var(--ng-color-pink-light); color: var(--ng-color-maroon) }`,
  }
}

export function slides({ status }, { image, lightSurface }) {
  return {
    html: `<div class="deck">
  <section class="sheet cover${lightSurface ? ' light' : ''}">
    ${image ?? '<p class="mono">NG-SOS / Learning lab</p>'}
    <h1>Listen first.</h1>
    <p>What gets lost between words and a drawing?</p>
    ${waves({ inverse: !lightSurface })}
    <footer class="row mono"><span>${status} · Workshop 01</span><span>01 / 03</span></footer>
  </section>
  <section class="sheet exercise">
    <p class="mono">NG-SOS / Learning lab</p>
    <h2 class="gradient">Back to back, pens ready.</h2>
    <div class="pair">
      <div>
        <h3>Speaker</h3>
        <p>Draw a shape in secret. Tell your partner exactly how to draw it.</p>
      </div>
      <div>
        <h3>Listener</h3>
        <p>Draw from the description alone. When you finish, compare the two drawings.</p>
      </div>
    </div>
    <footer class="row mono"><span>${status} · Workshop 01</span><span>02 / 03</span></footer>
  </section>
  <section class="sheet closing">
    <p class="mono">NG-SOS / Learning lab</p>
    <h2>Which words<br>made a difference?</h2>
    <p>Swap roles and try it again.</p>
    <footer class="row mono"><span>${status} · Workshop 01</span><span>03 / 03</span></footer>
  </section>
</div>
<nav class="controls" aria-label="Slides" hidden>
  <button type="button" id="prev">Previous</button>
  <output></output>
  <button type="button" id="next">Next</button>
</nav>`,
    css: page('960px 540px', '90rem') + `
  .sheet { position: relative; display: flex; flex-direction: column; padding: 4cqw 5cqw; font-size: 2.6cqw }
  .sheet .mono { font-size: 1.55cqw }
  .cover, .closing { align-items: center; color: var(--ng-on-accent); background: var(--ng-color-maroon); text-align: center }
  .cover:has(.mark) { --logo-width: 12cqw; padding-top: 1.5cqw }
  .cover.light { background: var(--ng-surface); color: var(--ng-text) }
  .cover .mark + h1 { margin-top: 2cqw }
  .cover h1 { margin: 4.5cqw 0 1cqw; font-size: 11cqw; letter-spacing: -.035em }
  .cover svg { position: absolute; width: 31cqw; bottom: 1.5cqw }
  .sheet footer { margin-top: auto; width: 100% }
  .exercise h2 { font-size: 6cqw; margin: 5cqw 0 4cqw }
  .pair { display: grid; gap: 3cqw; grid-template-columns: 1fr 1fr }
  .pair div { padding: 3cqw; border-radius: 1.7cqw; background: var(--ng-color-pink-light) }
  .pair h3 { margin-bottom: 1.5cqw; font-size: 3.6cqw }
  .pair p { line-height: 1.35 }
  .closing { background: var(--ng-accent) }
  .closing h2 { margin: 8cqw 0 2cqw; font-size: 8.5cqw }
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
