import { waves } from './art.mjs'

export function web({ status }, { image }) {
  const sessions = [
    ['10:00', 'Draw what you hear', 'One person describes a simple shape. The other draws it without looking.'],
    ['10:15', 'Compare the drawings', 'Put both drawings side by side. Which words helped the listener?'],
    ['10:25', 'Swap roles', 'Use a new shape. This time the listener can ask one question.'],
  ]
  return {
    html: `<article class="web sheet">
  <header class="row">
    ${image ?? '<strong>NG-SOS / Learning lab</strong>'}
    <span class="mono">${status}</span>
  </header>
  <div class="hero">
    <div>
      <p class="mono">Workshop 01 · 30 minutes</p>
      <h1 class="gradient">Listen first.</h1>
      <p>A drawing exercise for two people. Bring a pen, a sheet of paper and a partner.</p>
    </div>
    ${waves()}
  </div>
  <section>
    <h2>Workshop agenda</h2>
    <div>
      ${sessions.map(([time, title, description]) => `<details>
        <summary><span class="mono">${time}</span>${title}</summary>
        <p>${description}</p>
      </details>`).join('\n      ')}
    </div>
  </section>
</article>`,
    css: `
  .frame { max-width: 90rem }
  .web { display: flex; flex-direction: column; font-size: 1rem; background: var(--ng-surface) }
  #preview:target .web { font-size: 1.3333cqw }
  .web header { flex-wrap: wrap; padding: 1.4em 6%; border-bottom: 1px solid var(--ng-border) }
  .web header:has(.mark) { --logo-width: min(7.25em, 32cqw); padding: 0 6% 0 max(0px, calc(6% - var(--logo-width) * .18)) }
  .web header strong { font-size: 1.15em; letter-spacing: -.025em }
  .web .mono { font-size: .82em; color: var(--ng-color-maroon) }
  .web .hero { display: grid; align-items: center; grid-template-columns: 1fr 1fr; padding: 1em 4% 1em 6%; min-height: 25em }
  .web svg { width: 89%; margin: auto }
  .web h1 { font-size: 6.45em; margin: .13em 0 .19em; letter-spacing: -.033em; text-wrap: balance }
  .web h1 + p { max-width: 23em; font-size: 1.35em }
  .web section { flex: 1; align-items: start; display: grid; grid-template-columns: 40% 1fr; padding: 2em 6% 2.5em; background: var(--ng-color-pink-light); gap: 1em }
  .web h2 { font-size: 2.2em; margin-top: .32em }
  .web details { border-bottom: 1px solid var(--ng-color-pink) }
  .web summary { display: flex; align-items: center; gap: 1.5em; padding: .8em 0; font-size: 1.16em; font-weight: var(--ng-weight-demi) }
  .web summary::-webkit-details-marker { display:none }
  .web summary::after { margin-left: auto; content: '+'; color: var(--ng-accent); font: var(--ng-weight-regular) 1.3em/1 var(--ng-font-mono) }
  .web [open] summary::after { content: '−' }
  .web details p { padding-bottom: 1.25em }
  @container (max-width: 65rem) {
    body:not(:target) .web h1 { font-size: clamp(3.2em, 9.5cqw, 6em) }
  }
  @container (max-width: 48rem) {
    body:not(:target) .web :is(.hero,section) { grid-template-columns: 1fr }
    body:not(:target) .web .hero { padding: 2.5em 6% 1.5em }
    body:not(:target) .web h1 { font-size: clamp(3.2em, 16cqw, 6em) }
    body:not(:target) .web svg { width: min(94%, 23em); margin: 1em auto 0 }
    body:not(:target) .web h2 { font-size: 1.85em }
    body:not(:target) .web summary { gap: .75em; font-size: 1em }
  }
  @container (max-width: 18rem) {
    body:not(:target) .web { overflow-wrap: anywhere }
    body:not(:target) .web summary { display: grid; grid-template-columns: 1fr auto }
    body:not(:target) .web summary .mono { grid-column: span 2 }
  }`,
  }
}

export function app({ status }) {
  const steps = [
    ['Choose a partner', 'Decide who draws first.'],
    ['Describe a shape', 'Keep your drawing hidden.'],
    ['Compare the drawings', 'Look for one difference.'],
    ['Trade places', 'Pick a different shape.'],
  ]
  return {
    html: `<article class="app sheet">
  <header class="row">
    <strong>NG-SOS / Practice</strong>
    <span class="mono">${status}</span>
  </header>
  <section class="progress">
    <div class="row"><span class="mono">Workshop 01</span>${waves({ inverse: true, compact: true })}</div>
    <h1>Listen first.</h1>
    <output for="step1 step2 step3 step4" hidden></output>
    <progress max="4" value="0" aria-label="Completed exercises" hidden></progress>
  </section>
  <h2>Your checklist</h2>
  ${steps.map(([title, detail], i) => `<label>
    <input id="step${i + 1}" type="checkbox" autocomplete="off"${i < 2 ? ' checked' : ''}>
    <span><strong>${title}</strong>${detail}</span>
  </label>`).join('\n  ')}
  <p>Practice only. Reload to reset your checklist.</p>
</article>`,
    css: `
  .frame { max-width: 30rem }
  .app { padding: 1.25em 6%; font-size: 1rem; overflow-wrap: anywhere }
  #preview:target .app { font-size: 3.8095cqw }
  .app .mono { font-size: .77em }
  .app header { flex-wrap: wrap; margin-bottom: 1.5em }
  .progress { background: var(--ng-color-maroon); color: var(--ng-on-accent); padding: 1.25em 1.5em 1.6em; border-radius: 1.25em }
  .progress svg { width: 5em }
  .app h1 { font-size: 2.75em; margin: .1em 0 .33em }
  .app output { font: var(--ng-weight-regular) .88em/1.5 var(--ng-font-mono) }
  .app progress { width: 100%; height: .55em; border: 0; background: var(--ng-accent); border-radius: 1em; overflow: hidden }
  .app progress::-webkit-progress-bar { background: var(--ng-accent) }
  .app progress::-webkit-progress-value { background: var(--ng-color-pink) }
  .app progress::-moz-progress-bar { background: var(--ng-color-pink) }
  .app h2 { font-size: 1.55em; margin: 1.2em 0 .35em }
  .app label { display: flex; align-items: center; gap: 1em; padding: 1em .3em; border-bottom: 1px solid var(--ng-border); cursor: pointer }
  .app label strong { display: block; font-size: 1.14em }
  .app input { flex: 0 0 1.4em; height: 1.4em; margin: 0; accent-color: var(--ng-accent) }
  .app p { font-size: .88em; margin-top: 1.3em }`,
    script: `const steps = [...document.querySelectorAll('input[type="checkbox"]')]
const note = document.querySelector('output')
const bar = document.querySelector('progress')
function update() {
  const count = steps.filter(step => step.checked).length
  note.value = count + ' of ' + steps.length + ' steps complete'
  bar.value = count
  bar.max = steps.length
  note.hidden = bar.hidden = false
}
for (const step of steps) {
  step.checked = step.defaultChecked
  step.addEventListener('change', update)
}
update()`,
  }
}
