import { formats, stories } from './story.mjs'

// A fictional plan, deliberately separate from a real geocoder or dispatcher's screen.
function plan(cs, i) {
  return `<svg class="plan" viewBox="0 0 540 500" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${cs ? 'Přibližná poloha telefonu u sportovní haly.' : 'Approximate phone location near a sports hall.'}">
  <defs>
    <pattern id="court-${i}" height="10" width="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v10" stroke="#D3DDD8" stroke-width="4"/></pattern>
  </defs>
  <rect width="540" height="500" fill="#EBEEF1"/>
  <path d="M0 0h160L0 110Zm540 0v188l-83-33-46-101Z" fill="#CADDD0"/>
  <path d="M0 355h90l55 145H0Z" fill="url(#court-${i})"/>
  <path d="M-50 214 330 -27M33 140l131 385M-30 370l570-47M460 525 385-30M-10 435l570-39" fill="none" stroke="#fff" stroke-width="24" stroke-linejoin="round"/>
  <g fill="#D1D8DE" transform="rotate(-5 270 250)">
    <path d="M15 185h50v123H15ZM93 64h70v48H93ZM439 152h108v70H439ZM470 245h80v57h-80ZM204 426h100v61H204ZM320 426h63v61h-63ZM448 434h103v69H448Z"/>
    <rect x="136" y="126" width="240" height="169" rx="8" fill="#bcc8d0" stroke="#8193a1" stroke-width="2"/>
    <rect x="146" y="136" width="220" height="149" rx="5" fill="#fefefe"/>
    <g fill="#212529" font-family="NG-SOS Sans" font-size="24" font-weight="600" text-anchor="middle">
      <text x="256" y="196">${cs ? 'Sportovní hala' : 'Sports hall'}</text>
    </g>
  </g>
  <circle class="radius" cx="265" cy="345" r="115" fill="#E5002515" stroke="#BF0935" stroke-width="2" stroke-dasharray="6 6"/>
  <circle cx="265" cy="345" r="18" stroke="#fff" stroke-width="6" fill="#E50025"/>
  </svg>`
}

// Each composition has a real reading order and its own aspect ratio.
// Dialogue and the corresponding visual are kept together when printing or changing format.
export function artwork(format, language, { photos, white, red }) {
  const cs = language === 'cs'
  const t = (en, cz) => (cs ? cz : en)
  const story = stories(language)[format]
  const [width, height] = formats[format]
  const labels = {
    caller: t('Caller with her phone at the sports hall', 'Volající s telefonem u sportovní haly'),
    dispatcher: t('Dispatcher listening through a headset', 'Dispečer naslouchá se sluchátky na uších'),
    cyclist: t('Cyclist sitting on the ground beside his bike', 'Cyklista sedí na zemi vedle kola'),
  }
  const image = (name, decorative = false) =>
    `<img class="photo ${name}" alt="${decorative ? '' : labels[name]}" src="${photos[name]}">`
  const label = (name) => `<p class="role">${name}</p>`
  const title = (text, index) => {
    const tag = index ? 'h2' : 'h1'
    return `<${tag} class="title">${text.replaceAll('\n', '<br>')}</${tag}>`
  }
  const chat = () => `<div class="exchange">
    <div>${label(t('Dispatcher', 'Dispečer'))}<p lang="cs">Zranil se ještě někdo?</p><p lang="en">Is anyone else hurt?</p></div>
    <div>${label(t('Caller', 'Volající'))}<p lang="en">No, just the cyclist.</p><p lang="cs">Ne, jen cyklista.</p></div>
  </div>`

  const content = story
    .map((s, i) => {
      const { kind } = s
      const reverse = ['caller', 'end', 'cyclist'].includes(kind)
      const logo = reverse ? white : red
      const count = ['slides', 'posts'].includes(format)
      const mark = `<img class="logo${!i ? ' mark' : ''}" data-variant="${logo.variant}" src="${logo.svgData}" alt="NG-SOS">`
      const copy = `<div class="words">${s.role ? label(s.role) : ''}${title(s.title, i)}${s.body ? `<p class="body">${s.body}</p>` : ''}</div>`
      let design
      if (kind === 'transfer') {
        design = `${copy}<div class="handoff">
        <figure class="phone">${image('cyclist')}<figcaption>${t('Caller', 'Volající')}</figcaption></figure>
        <div class="route"></div>
        <figure class="desk">${plan(cs, i)}${image('cyclist')}<figcaption>${t('Dispatcher', 'Dispečer')}</figcaption></figure>
      </div>`
      } else if (kind === 'map') {
        design = `${copy}<div class="window">${plan(cs, i)}</div>`
      } else if (kind === 'integration') {
        design = `${copy}<div class="evidence"><figure>${plan(cs, i)}<figcaption>${t('Caller location', 'Poloha volající')}</figcaption></figure>
        <figure>${image('cyclist')}<figcaption>${t('Live video', 'Živé video')}</figcaption></figure></div>`
      } else if (kind === 'confirm') {
        design = `<div class="conversation">
        <div>${image('dispatcher', true)}<div>${label(s.role)}${title(s.title, i)}</div></div>
        <div>${image('caller', true)}<div>${label(t('Caller', 'Volající'))}<p class="title">${s.answer}</p></div></div>
        </div>`
      } else if (kind === 'chat') {
        design = `${copy}${chat()}`
      } else if (kind === 'end') {
        design = `${copy}<p class="domain">ng-sos.com</p>`
      } else {
        design = `<div class="window">${image(kind)}</div>${copy}`
      }
      const position =
        count && kind !== 'end' ? `<span class="index">0${i + 1} / 0${story.length}</span>` : ''
      return `<section class="sheet scene-${kind}${reverse ? ' reverse' : ''}" data-seconds="${s.seconds || 0}">
      ${mark}${design}${position}
      <small class="credit">${['map', 'chat', 'end'].includes(kind) ? t('Fictional example', 'Modelová situace') : t('Fictional call · AI imagery', 'Modelový hovor · Snímky AI')}</small>
    </section>`
    })
    .join('\n')
  return { content, width, height }
}
