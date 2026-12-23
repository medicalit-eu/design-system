import { brand } from '../data/content.mjs'

export function web({ status }, { image }) {
  const chapters = [
    ['Caller location', 'The dispatcher can see the caller’s position on the map while they talk.'],
    [
      'Live video',
      'A caller can share a live view of the scene. The dispatcher can see details that are hard to describe over the phone.',
    ],
    [
      'Shared information',
      'Location, messages and images can travel with the incident into the dispatch system.',
    ],
  ]
  return {
    html: `<article class="web sheet">
  <header class="row">
    ${image ?? '<strong>NG-SOS</strong>'}
    <span class="mono">${status} · Demo</span>
  </header>
  <div class="hero">
    <h1>Live video</h1>
    <p>See the scene with the caller’s permission.</p>
  </div>
  <section>
    <div>
      <h2>Inside the control room</h2>
      <p>${brand.campaign}</p>
    </div>
    <div>
      ${chapters
        .map(
          ([title, description], i) => `<details>
        <summary><span class="mono">0${i + 1}</span>${title}</summary>
        <p>${description}</p>
      </details>`,
        )
        .join('\n      ')}
    </div>
  </section>
  <footer class="row"><span class="mono">Live demo · Studio B</span><span>14 May 2027 · 10:00</span></footer>
</article>`,
    css: `
  .frame { max-width: 90rem }
  .web { display: flex; flex-direction: column; font-size: 1rem; background: var(--ng-surface); overflow-wrap: anywhere }
  #preview:target .web { font-size: 1.33333cqw }
  .web header { flex-wrap: wrap; padding: 1.4em 6% }
  .web header:has(.mark) { --logo-width: min(7.5em, 32cqw); padding: 0 6% 0 max(0px, calc(6% - var(--logo-width) * .18)) }
  .web .mono { font-size: .79em; color: var(--ng-color-maroon) }
  .web .hero { padding: 5.35em 6% 5.75em; background: var(--ng-gradient); color: var(--ng-on-accent) }
  .web h1 { font-size: 7em; line-height: 1; letter-spacing: -.035em }
  .web h1 + p { font-size: 2em; letter-spacing: -.025em; margin-top: .45em; line-height: 1.15 }
  .web section { flex: 1; display: grid; align-items: start; grid-template-columns: 1fr 1fr; gap: 7%; padding: 3.25em 6% }
  .web h2 { font-size: 2.08em; margin: .25em 0 .6em }
  .web section p { font-size: 1.1em; max-width: 38em }
  .web details { border-bottom: 1px solid var(--ng-border) }
  .web summary { display: flex; align-items: center; gap: 1em; padding: .8em 0; font-size: 1.16em; font-weight: var(--ng-weight-demi) }
  .web summary::-webkit-details-marker { display:none }
  .web summary::after { margin-left: auto; content: '+'; color: var(--ng-accent); font: var(--ng-weight-regular) 1.3em/1 var(--ng-font-sans) }
  .web [open] summary::after { content: '−' }
  .web details p { padding-bottom: 1.25em }
  .web footer { flex-wrap: wrap; padding: 1.15em 6%; background: var(--ng-color-pink-light); font-weight: var(--ng-weight-demi) }
  @container (max-width: 65rem) {
    body:not(:target) .web h1 { font-size: clamp(2.6em, 12cqw, 6em) }
  }
  @container (max-width: 48rem) {
    body:not(:target) .web section { grid-template-columns: minmax(0,1fr); gap: 1em; padding-block: 2em }
    body:not(:target) .web .hero { padding: 3.2em 6% }
    body:not(:target) .web h1 + p { font-size: 1.55em; font-weight: 600 }
    body:not(:target) .web h2 { font-size: 1.65em }
    body:not(:target) .web summary { gap: .75em; font-size: 1em }
  }
  @container (max-width: 18rem) {
    body:not(:target) .web summary { display: grid; grid-template-columns: minmax(0,1fr) auto }
    body:not(:target) .web summary .mono { grid-column: span 2 }
  }`,
  }
}
