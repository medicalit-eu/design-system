import { style } from './series.mjs'
import { readFileSync } from 'node:fs'

// Cleared for this Platform example only. Keep both partners outside the downloadable press kit.
function art(id, alt) {
  const svg = readFileSync('assets/examples/platform/' + id + '.svg').toString('base64')
  return `<img class="${id}" src="data:image/svg+xml;base64,${svg}" alt="${alt}">`
}

// The five line drawings follow the original 68 mm tiles from Benešov.
const features = [
  [
    'location',
    'Precise location',
    'Location data from Apple EED, Google ELS<br>and mobile apps in a single dataset.',
    'Přesná lokalizace',
    'Apple EED, Google ELS a mobilní aplikace<br>v jednom datovém podkladu.',
  ],
  [
    'video',
    'Video and media from multiple sources',
    'Apple EED, Google ELS, the web and mobile apps.',
    'Video a média z více zdrojů',
    'Apple EED, Google ELS, web a mobilní aplikace.',
  ],
  [
    'cooperation',
    'Cooperation between control rooms',
    'Real-time incident sharing between control rooms<br>and across borders.',
    'Spolupráce mezi operačními středisky',
    'Sdílení incidentů v reálném čase<br>mezi operačními středisky a státy.',
  ],
  [
    'call-taker',
    'AI support for call takers',
    'Transcription, translation and detection of key moments.',
    'AI podpora call takera',
    'Přepis, překlad a rozpoznání důležitých okamžiků.',
  ],
  [
    'emergency-app',
    'Comprehensive emergency app',
    'Emergency calls, alerts, AEDs, prevention and education.',
    'Komplexní tísňová mobilní aplikace',
    'Tísňová komunikace, varování, AED, prevence a edukace.',
  ],
]
const copy = (en, cs) => `<span lang="en">${en}</span><span lang="cs">${cs}</span>`

export function rollUp({ status }, { image, lightSurface }, { partners = true, panel } = {}) {
  // Millimetres in this layout refer to the October Platform job. The visible panel is the coordinate origin.
  return {
    html: `<div class="stand-options controls">
      <strong>${status} · Benešov</strong>
      ${
        panel
          ? ''
          : `<div role="group" aria-label="Artwork language">
        <label lang="cs"><input id="stand-cs" name="language" type="radio" checked> Čeština</label>
        <label><input id="stand-en" name="language" type="radio"> English</label>
      </div>`
      }
      <label><input id="stand-print" type="checkbox"> Print layout</label>
    </div>
    <div class="stand-key controls">
      <strong>Visible panel · 850 × 2000 mm</strong>
      <span>Top rail 15 mm · Cassette 150 mm · Bleed 5 mm on all sides.</span>
      <span>Solid line marks the trim. Dashed lines bound the visible panel. The dotted inset protects text and logos. Guides do not print.</span>
    </div>
    <div class="paper">
      <article class="sheet stand"${panel ? ' lang="cs"' : ''}>
        <header>
          <div class="stand-brands${lightSurface ? ' light' : ''}">
            ${image ?? '<strong>NG-SOS</strong>'}
            ${partners ? art('zachranka', 'Záchranka') : ''}
          </div>
          <!-- EDIT THE MESSAGE. Keep the two languages separate. -->
          ${
            panel
              ? `<h1>${panel.title}</h1>
          <p class="stand-lead">${panel.lead}</p>
          <p class="stand-channels">${panel.channels}</p>
          ${panel.highlight}`
              : `<h1>${copy('Platform for enhanced<br>emergency communications', 'Platforma pro rozšířenou<br>tísňovou komunikaci')}</h1>
          <p class="stand-lead">${copy('A one-of-a-kind solution<br>for emergency control rooms.', 'Světově unikátní řešení<br>pro operační střediska.')}</p>
          <p class="stand-channels">${copy('Apple EED, Google ELS,<br>mobile apps and WebRTC.', 'Apple EED, Google ELS,<br>mobilní aplikace a WebRTC.')}</p>
          <!-- Reconfirm both figures at https://www.ng-sos.com/ before every run. -->
          <div class="stand-stats">
            <div><strong>185+</strong>${copy('control rooms', 'dispečinků')}</div>
            <div><strong>8</strong>${copy('countries', 'zapojených zemí')}</div>
          </div>`
          }
          <svg class="stand-edge" viewBox="-5 820 860 160" aria-hidden="true">
            <path fill="var(--ng-surface)" d="M-5 967.54L0 965C270 828 565 857 850 930L855 931.28V980H-5Z"/>
          </svg>
        </header>
        ${
          panel?.body ??
          `<ul class="stand-features">
          ${features
            .map(
              ([icon, title, description, csTitle, csDescription]) => `<li>
            <div class="stand-icon">${art(icon, '')}</div>
            <div><h2>${copy(title, csTitle)}</h2><p>${copy(description, csDescription)}</p></div>
          </li>`,
            )
            .join('\n          ')}
        </ul>`
        }
        <footer>
          ${partners ? art('vodafone-foundation', 'Powered by Vodafone Foundation') : '<strong>' + (panel?.footer ?? 'info@ng-sos.com') + '</strong>'}
          <a href="https://www.ng-sos.com/">${art('ng-sos-qr', '')}ng-sos.com</a>
        </footer>
      </article>
      <svg class="stand-guides" aria-hidden="true" viewBox="0 0 880 2195">
        <path d="M15 8V3M8 15H3M865 8V3M872 15H877M15 2187V2192M8 2180H3M865 2187V2192M872 2180H877" stroke="currentColor"/>
        <rect x="15" y="15" width="850" height="2165" fill="none" stroke="currentColor"/>
        <path d="M15 15h850v15H15zM15 2030h850v150H15z" fill="var(--ng-surface)" opacity=".7"/>
        <path d="M15 30H865M15 2030H865" stroke="var(--ng-on-accent)" stroke-width="2.4" stroke-dasharray="14 8"/>
        <rect x="30" y="80" width="820" height="1900" fill="none" stroke="var(--ng-text)" stroke-width="2.8" stroke-dasharray="3 7"/>
        <rect x="30" y="80" width="820" height="1900" fill="none" stroke="var(--ng-surface)" stroke-width="1.5" stroke-dasharray="3 7"/>
        <text x="440" y="2118" fill="var(--ng-text)" font-size="27" text-anchor="middle">150 mm · inside the cassette</text>
      </svg>
    </div>`,
    script: panel
      ? ''
      : `if (new URLSearchParams(location.search).get("lang") === "en") document.getElementById("stand-en").checked = true`,
    css: `
    .frame {max-width:37rem}
    .stand-options,.stand-options div,.stand-options label {display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
    .stand-options {padding:.75rem;justify-content:space-between;font-size:.94rem}
    .stand-options label {cursor:pointer;min-height:44px}
    .stand-options input {margin:0;width:1em;height:1em;accent-color:var(--ng-accent)}
    .stand-options div {gap:1rem}
    .stand-key {padding:0 .75rem 1rem;display:none;gap:.25rem;font-size:.9rem}
    .paper {position:relative;overflow:hidden;aspect-ratio:850/2000;background:white;box-shadow:0 6px 24px #21252916}
    .stand {position:absolute;inset:0 auto auto 0;width:100%;isolation:isolate;container-type:inline-size;text-rendering:geometricPrecision}
    .stand-guides {position:absolute;inset:0;pointer-events:none;display:none}
    .stand [lang="cs"],.frame:has(#stand-cs:checked) .stand [lang="en"] {display:none}
    .frame:has(#stand-cs:checked) .stand [lang="cs"] {display:inline}
    .frame:has(#stand-print:checked) .stand-key {display:grid}
    .frame:has(#stand-print:checked) .stand-guides {display:block}
    .frame:has(#stand-print:checked) .paper {aspect-ratio:880/2195}
    .frame:has(#stand-print:checked) .stand {--bleed:5;width:calc(850 / 880 * 100%);left:calc(15 / 880 * 100%);top:calc(30 / 2195 * 100%)}
    /* Every position below uses 1 unit = 1 mm on the 850 mm visible panel. */
    .stand > *, .stand::before, .stand::after {--u:calc(100cqw / 850)}
    .stand::before,.stand::after,.stand header::before {content:"";position:absolute;z-index:-1;inset-inline:calc(-1 * var(--bleed, 0) * var(--u))}
    .stand::before {inset-block:0;background:var(--ng-surface)}
    .stand::after {bottom:calc(-155 * var(--u));height:calc(225 * var(--u));background:var(--ng-color-maroon)}
    .stand header {height:calc(983 * var(--u));padding-inline:calc(60 * var(--u));color:var(--ng-on-accent)}
    /* The website gradient spans the panel and continues through the print bleed. */
    .stand header::before {top:calc(-20 * var(--u));height:calc(993 * var(--u));background:var(--ng-gradient)}
    .stand-edge {position:absolute;top:calc(820 * var(--u));left:calc(-5 * var(--u));width:calc(860 * var(--u))}
    .stand-brands {--logo-width:calc(248 * var(--u)); display:flex;align-items:center;justify-content:space-between;height:calc(167 * var(--u));padding-top:calc(7 * var(--u))}
    .stand-brands .mark {margin-left:calc(-.18 * var(--logo-width))}
    .stand-brands.light .mark {background:var(--ng-surface)}
    .stand .zachranka {width:calc(247 * var(--u))}
    /* Preserve the two authored lines even on platforms that round glyph advances to pixels. */
    .stand h1 {white-space:nowrap;margin-inline-end:calc(-15 * var(--u));font-size:calc(50.5 * var(--u));font-weight:600;line-height:calc(87 * var(--u));letter-spacing:-.026em}
    .frame:has(#stand-cs:checked) .stand h1 {font-size:calc(58.2 * var(--u))}
    .stand-lead {margin-top:calc(28 * var(--u));font-size:calc(38 * var(--u));font-weight:500;line-height:calc(46 * var(--u));letter-spacing:-.01em}
    .stand-channels {margin-top:calc(8 * var(--u));font-size:calc(23 * var(--u));line-height:calc(30 * var(--u))}
    .stand-stats {display:grid;grid-template-columns:1fr 1fr;gap:calc(30 * var(--u));position:absolute;inset:calc(572 * var(--u)) calc(60 * var(--u)) auto}
    .stand-stats > div {height:calc(230 * var(--u));display:flex;flex-direction:column;justify-content:center;align-items:center;background:color-mix(in srgb,var(--ng-color-maroon) 52%,transparent);border:.15cqw solid color-mix(in srgb,var(--ng-surface) 56%,transparent);border-radius:calc(23 * var(--u));font-size:calc(27 * var(--u));line-height:1.2}
    .stand-stats strong {font-size:calc(112 * var(--u));line-height:1.06;letter-spacing:-.018em;margin-bottom:calc(16 * var(--u))}
    .stand-features {margin:0 calc(60 * var(--u));padding:0;list-style:none;display:grid;gap:calc(42 * var(--u))}
    .stand-features li {display:grid;grid-template-columns:calc(68 * var(--u)) auto;gap:calc(27 * var(--u));align-items:start}
    .stand-icon {display:grid;place-items:center;aspect-ratio:1;border-radius:25%;background:var(--ng-color-pink)}
    .stand-icon img {width:100%;height:auto}
    .stand h2 {font-size:calc(29 * var(--u));line-height:calc(33 * var(--u));color:var(--ng-color-maroon);margin-bottom:calc(8 * var(--u));letter-spacing:-.012em}
    .stand-features p {font-size:calc(23 * var(--u));line-height:calc(29 * var(--u))}
    .stand footer {position:absolute;inset:auto calc(60 * var(--u)) calc(70 * var(--u));height:calc(204 * var(--u));border-top:.16cqw solid var(--ng-border);display:flex;align-items:center;justify-content:space-between}
    .stand .vodafone-foundation {width:calc(356 * var(--u));margin-bottom:calc(12 * var(--u))}
    .stand footer a {position:relative;top:calc(10 * var(--u));display:grid;text-align:center;justify-items:center;gap:calc(10 * var(--u));text-decoration:none;color:var(--ng-color-maroon);font-size:calc(16 * var(--u));line-height:1.2}
    .stand .ng-sos-qr {display:block;width:calc(104 * var(--u));background:white}
    ${panel ? style : ''}
    @page {size:880mm 2195mm;margin:0}
    @media print {
      body:not(.snapshot) .frame:has(#stand-print:checked) .stand-guides {display:none}
      body:not(.snapshot) .frame {margin:0;max-width:none;width:880mm}
      body:not(.snapshot) .frame .paper {width:880mm;height:2195mm;box-shadow:none}
      body:not(.snapshot) .frame .paper .stand {--bleed:5;width:850mm;left:15mm;top:30mm}
      body:not(.snapshot) {background:white}
    }`,
  }
}
