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
    <h1 class="gradient">Live demo</h1>
  </div>
  <p class="lead">${brand.campaign}</p>
  <h2>One call, two perspectives</h2>
  <p>Follow a simulated call from a conference venue. On one screen you’ll see what the caller shares. On the other, you’ll see how the dispatcher receives it.</p>
  <h2>What we’ll show</h2>
  <dl>
    <dt class="mono">10:00</dt>
    <dd><strong>Locate the caller.</strong> Watch the caller’s position appear on the map and confirm the location with the caller.</dd>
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
