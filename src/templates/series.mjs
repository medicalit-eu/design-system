import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Headset, AudioLines, Timer, RadioTower, Activity, ClipboardCheck } from 'lucide-react'

// Benešov conference copy and comparisons describe that event's examples only.
const sources = [
  ['AML', 'Automatické předání polohy při tísňovém volání.'],
  ['Google ELS', 'Android, implementace AML a další podporovaná data.'],
  ['Apple EED', 'Poloha a další tísňová data z iPhonu a Apple Watch.'],
  ['Záchranka', 'Tísňová komunikace, profil uživatele a údaje o události.'],
]
const comparison = [
  ['Hlas, text a poloha přes SMS', 1, 1, 1],
  ['Rychlé aktualizace<br>polohy přes data', 0, 1, 1],
  ['Důvod tísňového volání', 'Z hlasu<br>hovoru', 'V datech', 'V datech'],
  ['Profil volajícího<br>a údaje z hodinek', 0, 1, 1],
  ['Chat, překlad,<br>fotografie a video', 0, 1, 1],
  ['Přeshraniční použití', 0, 1, 1],
  ['Profil ověřený státní autoritou<br>a video od dalšího svědka', 0, 0, 1],
  ['Výběr linky a předběžné<br>zařazení události', 0, 0, 1],
  ['Prevence a edukace', 0, 0, 1],
]
const icon = (shape) => renderToStaticMarkup(createElement(shape, { strokeWidth: 1.65, 'aria-hidden': true }))
const benefits = [
  [AudioLines, 'Přirozené ovládání hlasem', 'Systém reaguje na váš hlas během hovoru.'],
  [Timer, 'Méně počítání', 'Metronom KPR pomůže držet tempo a počítá za vás.'],
  [RadioTower, 'Jednotný systém napříč ZZS', 'Stejné nástroje pro vedení a vyhodnocení TANR.'],
  [Activity, 'Automatické měření KPR', 'AI analyzuje rychlost a hloubku stlačení a sleduje únavu.'],
  [ClipboardCheck, 'Hodnocení tísňového volání', 'Vyhodnocení v reálném čase i zpětně.'],
]
const cells = (row) =>
  row
    .map(
      (v) =>
        '<td>' +
        (v === 1
          ? '<b role="img" aria-label="ano"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-11" stroke="currentColor" stroke-width="2.6" fill="none"/></svg></b>'
          : v || '–') +
        '</td>',
    )
    .join('')
export const series = [
  {
    id: 'location',
    title: 'Od polohy volajícího<br>k přehledu o situaci',
    lead: 'Kde je. Kdo volá.<br>Co se děje.',
    channels: 'AML, Google ELS, Apple EED<br>a aplikace Záchranka v praxi.',
    highlight:
      '<div class="sources">' +
      sources.map(([name, detail]) => '<div><strong>' + name + '</strong>' + detail + '</div>').join('') +
      '</div>',
    body:
      '<div class="matrix"><h2>Co máte při tísňovém volání k dispozici?</h2>' +
      '<table><thead><tr><th>Informace<br>a možnosti</th><th>155<br>+ AML<small>přes SMS</small></th><th>155<br>+ ELS/EED<small>v portálu</small></th><th>Záchranka<br>+ portál<small>Volání z aplikace</small></th></tr></thead><tbody>' +
      comparison
        .map(([label, ...row]) => '<tr><th scope="row">' + label + '</th>' + cells(row) + '</tr>')
        .join('') +
      '</tbody></table></div>',
    footer: 'Více informací<br>pro vaše rozhodování',
  },
  {
    id: 'tanr',
    title: 'AI podpora<br>pro vedení TANR',
    lead: 'Technologie je tu pro vás.<br>Vy pro volajícího.',
    channels: 'Méně počítání a měření.<br>Více pozornosti pro volajícího.',
    highlight:
      '<div class="operator">' +
      icon(Headset) +
      '<ol>' +
      ['Přesné instrukce', 'Rytmus a počítání', 'Hlídání ventilace', 'Časová osa']
        .map((step, i) => '<li><span>0' + (i + 1) + '</span>' + step + '</li>')
        .join('') +
      '</ol></div>',
    body:
      '<ul class="stand-features aid">' +
      benefits
        .map(
          ([symbol, title, line]) =>
            '<li><div class="stand-icon">' +
            icon(symbol) +
            '</div><div><h2>' +
            title +
            '</h2><p>' +
            line +
            '</p></div></li>',
        )
        .join('') +
      '</ul>',
    footer: 'Automatizovaný Utstein report<small>Méně přepisování. Snazší vyhodnocení.</small>',
  },
]
export const style = `
.stand[lang="cs"] h1 {font-size:calc(58.2 * var(--u))}
.stand .sources, .stand .operator {display:grid;grid-template-columns:1fr 1fr;gap:2cqw;position:absolute;inset:calc(555 * var(--u)) calc(60 * var(--u)) auto;font-size:2.1cqw;line-height:1.16}
.stand .sources div,.operator li {padding:1.65cqw 2.2cqw;background:color-mix(in srgb,var(--ng-color-maroon) 55%,transparent);border:.12cqw solid #ffffff88;border-radius:1.75cqw}
.stand .sources strong {display:block;font-size:3.1cqw;margin-bottom:.6cqw}
.stand .operator {align-items:center;grid-template-columns:33% auto}
.stand .operator svg {width:64%;margin:auto}
.stand .operator ol {display:grid;list-style:none;padding:0;gap:1cqw}
.stand .operator li {font-size:2.65cqw;font-weight:500;display:flex;align-items:center;gap:3cqw}
.stand .operator span {font-size:2.2cqw;font-variant-numeric:tabular-nums}
.matrix {margin-inline:calc(60 * var(--u));color:var(--ng-color-maroon)}
.matrix table {border-collapse:collapse;table-layout:fixed;width:100%;margin-top:3.2cqw;font-size:2.18cqw;line-height:1.15;text-align:center}
.matrix th {font-weight:500}
.matrix th:first-child {text-align:left;width:45%;padding-inline-start:1.5cqw}
.matrix thead {background:var(--ng-color-pink-light);height:11cqw}
.matrix td,.matrix th {padding:0 .4cqw;border-bottom:.12cqw solid var(--ng-border)}
.matrix tbody tr {height:6.64cqw}
.matrix tbody tr:nth-child(odd) {background:var(--ng-surface-subtle)}
.matrix small, .stand footer small {display:block;margin-top:.5em;font-size:.78em;font-weight:400}
.matrix b {background:var(--ng-color-pink);border-radius:50%;display:inline-block;width:3.5cqw;vertical-align:middle}
.stand .aid {gap:6.2cqw}
.stand .aid svg {color:var(--ng-color-maroon);width:59%}
.stand .aid p {font-size:2.39cqw}
.stand footer strong {font-size:3.3cqw;color:var(--ng-color-maroon);line-height:1.17}
`
