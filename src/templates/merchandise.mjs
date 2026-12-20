// The mockups, flat views and SVG downloads all reference the same two print areas.
// These coordinates describe proportions only. A supplier must confirm the dieline.
function artwork({ svgData, variant }) {
  const logo = svgData && variant === 'primary-on-light'
  return `<symbol id="artwork" viewBox="0 0 744 340">
      <!-- Keep the released file intact. Fit the complete logo inside the 100-unit margins. -->
      ${
        logo
          ? `<image class="mark" data-variant="${variant}" href="${svgData}" x="100" y="100" width="544" height="140" preserveAspectRatio="xMidYMid meet"/>`
          : '<text x="372" y="180" text-anchor="middle" fill="var(--ng-text)" font-size="31">Artwork pending</text>'
      }
    </symbol>
    <symbol id="message" viewBox="0 0 744 340">
      <linearGradient id="headline">
        <stop stop-color="var(--ng-color-maroon)"/>
        <stop offset=".5" stop-color="var(--ng-color-dark-red)"/>
        <stop offset="1" stop-color="var(--ng-color-primary-red)"/>
      </linearGradient>
      <!-- EDIT HERE. Check the line length in NG-SOS Signal before printing. -->
      <text x="372" y="207" text-anchor="middle" font-family="var(--ng-font-signal)"
        font-size="107" font-weight="var(--ng-weight-demi)" letter-spacing="-4" fill="url(#headline)">Listen first.</text>
    </symbol>`
}

// The porcelain, cotton, shadows and trim belong to the mockup only.
const studio = `<radialGradient id="studio" cx=".28" cy=".2" r=".92">
      <stop stop-color="var(--ng-color-background)"/>
      <stop offset="1" stop-color="var(--ng-color-text-light)"/>
    </radialGradient>
    <filter id="diffuse" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="19"/></filter>
    <filter id="contact" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>`

const mug = `
      <defs>
        <linearGradient id="glaze">
          <stop stop-color="var(--ng-color-text-muted)"/>
          <stop offset=".048" stop-color="var(--ng-color-text-light)"/>
          <stop offset=".16" stop-color="var(--ng-color-background)"/>
          <stop offset=".25" stop-color="var(--ng-color-white)"/>
          <stop offset=".65" stop-color="var(--ng-color-white)"/>
          <stop offset=".85" stop-color="var(--ng-color-text-light)"/>
          <stop offset=".97" stop-color="var(--ng-color-text-muted)"/>
          <stop offset="1" stop-color="var(--ng-color-text-light)"/>
        </linearGradient>
        <linearGradient id="inside" x1=".15" y1=".45" x2=".95" y2=".6">
          <stop stop-color="var(--ng-color-maroon)"/>
          <stop offset=".72" stop-color="var(--ng-color-dark-red)"/>
          <stop offset="1" stop-color="var(--ng-color-primary-red)"/>
        </linearGradient>
        <linearGradient id="handle" x1=".13" y1=".08" x2=".79" y2=".9">
          <stop stop-color="var(--ng-color-text-muted)"/>
          <stop offset=".23" stop-color="var(--ng-color-white)"/>
          <stop offset=".65" stop-color="var(--ng-color-background)"/>
          <stop offset="1" stop-color="var(--ng-color-text-muted)"/>
        </linearGradient>
        <radialGradient id="foot" cx=".5" cy="0" r="1" gradientTransform="translate(-.14 0) scale(1.28 1)">
          <stop offset=".92" stop-color="var(--ng-color-text-primary)" stop-opacity="0"/>
          <stop offset=".97" stop-color="var(--ng-color-text-primary)" stop-opacity=".06"/>
          <stop offset=".994" stop-color="var(--ng-color-text-primary)" stop-opacity=".27"/>
        </radialGradient>
        <path id="porcelain" d="M183 180H675L660 608C659 650 620 681 429 681S199 650 198 608Z"/>
        <path id="grip" d="M650 280C770 214 868 265 835 391C818 455 752 531 644 538"/>
      </defs>
      <g class="ceramic">
        <g fill="var(--ng-color-text-primary)">
          <ellipse cx="534" cy="677" rx="283" ry="38" opacity=".17" filter="url(#diffuse)"/>
          <ellipse cx="439" cy="671" rx="186" ry="22" opacity=".37" filter="url(#contact)"/>
        </g>
        <g fill="none">
          <use href="#grip" stroke="var(--ng-color-text-muted)" stroke-width="65"/>
          <use href="#grip" stroke="url(#handle)" stroke-width="64" transform="translate(1 -2)"/>
          <use href="#grip" stroke="var(--ng-color-white)" stroke-width="26" opacity=".8" transform="translate(10 -10)" filter="url(#contact)"/>
          <path d="M750 226C811 224 869 262 866 348" stroke="var(--ng-color-white)" stroke-width="4" opacity=".65" stroke-linecap="round"/>
        </g>
        <ellipse cx="429" cy="663" rx="177" ry="23" fill="url(#glaze)"/>
        <use href="#porcelain" fill="url(#glaze)"/>
        <use href="#porcelain" fill="url(#foot)"/>
        <path d="M204 193L218 585L227 592L217 199ZM237 207L246 584L262 587L253 209Z" fill="var(--ng-color-white)" opacity=".55" filter="url(#contact)"/>
        <ellipse cx="429" cy="180" rx="246" ry="51" fill="var(--ng-color-white)"/>
        <ellipse cx="429" cy="180" rx="229" ry="41" fill="url(#inside)"/>
        <path d="M221 164C295 135 575 134 641 165" fill="none" stroke="var(--ng-color-maroon)" opacity=".22" stroke-width="4"/>
        <path d="M563 154Q577 185 576 209L595 205Q591 171 578 157Z" fill="var(--ng-color-white)" opacity=".24" filter="url(#contact)"/>
      </g>
      <use class="front" href="#artwork" x="241" y="351" width="376" height="172"/>
      <use class="back" href="#message" x="383" y="351" width="376" height="172"/>`

const shirt = `
      <defs>
        <linearGradient id="cotton">
          <stop stop-color="var(--ng-color-text-light)"/>
          <stop offset=".11" stop-color="var(--ng-color-white)"/>
          <stop offset=".2" stop-color="var(--ng-color-background)"/>
          <stop offset=".22" stop-color="var(--ng-color-text-light)"/>
          <stop offset=".29" stop-color="var(--ng-color-white)"/>
          <stop offset=".7" stop-color="var(--ng-color-white)"/>
          <stop offset=".77" stop-color="var(--ng-color-background)"/>
          <stop offset=".79" stop-color="var(--ng-color-text-light)"/>
          <stop offset=".85" stop-color="var(--ng-color-white)"/>
          <stop offset="1" stop-color="var(--ng-color-text-light)"/>
        </linearGradient>
        <linearGradient id="collar" x2="0" y2="1">
          <stop stop-color="var(--ng-color-text-muted)"/>
          <stop offset="1" stop-color="var(--ng-color-text-light)"/>
        </linearGradient>
        <linearGradient id="crease" x1="0" y1=".45" x2=".8" y2=".5">
          <stop stop-color="var(--ng-color-text-primary)" stop-opacity=".23"/>
          <stop offset="1" stop-color="var(--ng-color-text-muted)" stop-opacity="0"/>
        </linearGradient>
        <filter id="jersey">
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <path id="blank" d="M415 93Q498 119 585 93L732 146Q754 153 771 177L904 354Q844 403 771 424L733 356C727 503 739 560 736 633L742 713Q655 721 589 717T443 719Q337 725 258 713L263 602C257 504 271 454 267 356L229 424Q156 403 96 354L229 177Q246 153 268 146Z"/>
        <clipPath id="body"><use href="#blank"/></clipPath>
        <g id="arm">
          <path d="M238 170C260 224 279 274 267 356" fill="none" stroke="var(--ng-color-text-muted)" stroke-opacity=".38" stroke-width="2"/>
          <path d="M108 337Q170 384 240 404M111 333Q173 380 243 400" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="1.5" stroke-dasharray="2 2"/>
          <g fill="url(#crease)" filter="url(#contact)">
            <path d="M263 354Q258 318 222 247Q260 278 266 301Q266 268 248 217L286 274L269 401Z"/>
            <path d="M267 362Q271 464 348 529Q302 461 268 344Z"/>
            <path d="M263 478L354 601Q279 535 260 500Z"/>
            <path d="M219 439Q226 370 184 305Q221 337 242 423Z"/>
          </g>
        </g>
      </defs>
      <g fill="var(--ng-color-text-primary)">
        <use href="#blank" opacity=".22" transform="translate(4 14)" filter="url(#diffuse)"/>
        <use href="#blank" opacity=".16" transform="translate(1 5)" filter="url(#contact)"/>
      </g>
      <use href="#blank" fill="url(#cotton)"/>
      <g clip-path="url(#body)">
        <use href="#arm"/><use href="#arm" transform="translate(1000 0) scale(-1 1)"/>
        <g fill="url(#crease)" filter="url(#contact)" opacity=".65">
          <path d="M285 731Q293 641 360 578Q311 644 304 728Z"/>
          <path d="M691 704Q686 612 636 591Q676 599 714 725Z"/>
          <path d="M274 155Q370 128 446 145L417 92Z"/>
          <path d="M735 156Q646 147 570 182L596 95Z" opacity=".4"/>
        </g>
        <path d="M260 695Q337 708 443 701T589 699Q655 703 741 695M260 690Q337 703 443 696T589 694Q655 698 741 690" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="1.5" stroke-dasharray="2 2"/>
        <g class="front">
          <path d="M415 92Q500 118 585 92C575 177 425 177 415 92" fill="url(#collar)"/>
          <path d="M415 96Q500 124 585 96" fill="none" stroke="var(--ng-color-primary-red)" stroke-width="7"/>
          <path d="M405 94C415 192 585 192 595 94" fill="none" stroke="var(--ng-color-background)" stroke-width="19"/>
          <path d="M415 93C425 179 575 179 585 93" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="2.5"/>
          <path d="M392 100C410 215 590 215 608 100" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="1.5" stroke-dasharray="2 2"/>
        </g>
        <path class="back" d="M394 94Q500 153 606 94" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="2" stroke-dasharray="2 2"/>
        <rect width="1000" height="800" filter="url(#jersey)" opacity=".07"/>
      </g>
      <use class="front" href="#artwork" x="303" y="223" width="394" height="180"/>
      <use class="back" href="#message" x="295" y="195" width="410" height="187"/>`

// Export the selected symbol directly from the edited document, keeping the
// artwork scalable, the headline editable and the original embedded SVG intact.
const saveArtwork = `
const save = document.querySelector('#save')
const reverse = document.querySelector('#reverse')
const preview = document.querySelector('.product svg')
const label = preview.getAttribute('aria-label')
const slogan = document.querySelector('#message text').textContent
reverse.addEventListener('change', () => {
  preview.setAttribute('aria-label', reverse.checked ? 'Reverse artwork in a maroon to red gradient. ' + slogan : label)
})
if (save) {
  save.hidden = false
  save.addEventListener('click', () => {
    const source = document.querySelector(reverse.checked ? '#message' : '#artwork')
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', source.getAttribute('viewBox'))
    const note = document.createElementNS(svg.namespaceURI, 'desc')
    note.textContent = document.querySelector('#terms').textContent
    svg.append(note)
    if (reverse.checked) {
      const face = document.createElementNS(svg.namespaceURI, 'style')
      face.textContent = document.querySelector('#signal-font').textContent
      svg.append(face)
    }
    for (const child of source.children) svg.append(child.cloneNode(true))
    const tokens = getComputedStyle(document.documentElement)
    for (const node of svg.querySelectorAll('*')) {
      for (const attribute of node.attributes) {
        attribute.value = attribute.value.replace(/var\\((--ng-[a-z-]+)\\)/g, (_, name) => tokens.getPropertyValue(name).trim())
      }
    }
    const xml = new XMLSerializer().serializeToString(svg)
    const link = document.createElement('a')
    link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
    link.download = 'ng-sos-' + save.dataset.item + (reverse.checked ? '-reverse' : '-front') + '-proof.svg'
    link.click()
  })
}
`

export function merchandise({ id, title, status }, master = {}) {
  const logo = master.svgData && master.variant === 'primary-on-light'
  const frontLabel = logo
    ? 'Front artwork. Complete red NG-SOS logo centered on white.'
    : 'Front artwork awaiting an approved logo.'
  return {
    html: `<article class="sheet product">
  <header class="row mono"><h1>NG-SOS / ${title}</h1><span>${status}</span></header>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" role="img" aria-label="${frontLabel}">
    <defs>
      ${artwork(master)}
      ${studio}
    </defs>
    <g class="mockup">
      <rect width="1000" height="800" fill="url(#studio)"/>
      ${id === 'mug' ? mug : shirt}
    </g>
    <g class="flat">
      <use class="front" href="#artwork" x="85" y="210" width="830" height="380"/>
      <use class="back" href="#message" x="85" y="210" width="830" height="380"/>
    </g>
  </svg>
</article>
<div class="controls options">
  <label><input type="checkbox" id="flat"> Flat artwork</label>
  <label><input type="checkbox" id="reverse"> Show reverse</label>
  ${
    logo
      ? `<button hidden type="button" id="save" data-item="${id}">Save SVG</button>
  <span hidden id="terms">Proposed NG-SOS ${title} proof. No physical dimensions implied. Confirm supplier specifications before production. ${master.terms}</span>`
      : ''
  }
</div>`,
    css: `
  .frame { max-width: min(60rem, max(24rem, calc((100dvh - 5rem) * 5 / 4))) }
  .product { position: relative; background: var(--ng-surface) }
  .product header { position: absolute; inset: 3cqw 4cqw auto; font-size: clamp(1.8cqw, .75rem, 3.2cqw); color: var(--ng-text) }
  .product h1 { font: inherit; letter-spacing: inherit }
  .flat, .back, .frame:has(#flat:checked) .mockup, .frame:has(#reverse:checked) .front { display: none }
  .frame:has(#flat:checked) .flat, .frame:has(#reverse:checked) .back { display: inline }
  .frame:has(#reverse:checked) .ceramic { transform: translateX(100%) scaleX(-1) }
  .options, .options label { display: flex; justify-content: center; align-items: center; gap: .6rem }
  .options { flex-wrap: wrap; column-gap: 1.5rem; padding: 1rem .5rem }
  .options label { min-height: 2.75rem; cursor: pointer }
  input { margin: 0; width: 1.25rem; height: 1.25rem; accent-color: var(--ng-accent) }
  #save { background: var(--ng-accent); color: var(--ng-on-accent); border-radius: var(--ng-radius-sm); border: 0; padding: .65rem 1.1rem; font-weight: var(--ng-weight-demi) }
  #save:hover { background: var(--ng-accent-hover) }
  @media print { .frame { max-width: none } }`,
    script: saveArtwork,
  }
}
