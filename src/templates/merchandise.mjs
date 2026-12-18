import { waves } from './art.mjs'

const graphic = `<!-- EDIT FLAT ARTWORK HERE. Coordinates are arbitrary drawing units. -->
  <symbol id="artwork" viewBox="0 0 320 360">
    <g fill="var(--ng-color-maroon)" text-anchor="middle" style="font-weight:var(--ng-weight-demi)" font-size="90" letter-spacing="-2">
      <text x="158" y="75">Listen</text>
      <text x="158" y="156">first.</text>
    </g>
    <g transform="translate(52 162) scale(.36)">${waves({ compact: true, group: true })}</g>
    <text x="160" y="352" text-anchor="middle" fill="var(--ng-color-maroon)" font-family="var(--ng-font-mono)" font-size="18" letter-spacing="2">NG-SOS WORKSHOP</text>
  </symbol>`

const mug = `
  <defs>
    <linearGradient id="glaze">
      <stop stop-color="var(--ng-color-text-muted)"/>
      <stop offset=".07" stop-color="var(--ng-color-text-light)"/>
      <stop offset=".27" stop-color="var(--ng-color-background)"/>
      <stop offset=".47" stop-color="var(--ng-color-white)"/>
      <stop offset=".77" stop-color="var(--ng-color-white)"/>
      <stop offset=".94" stop-color="var(--ng-color-text-light)"/>
      <stop offset="1" stop-color="var(--ng-color-text-muted)"/>
    </linearGradient>
    <linearGradient id="inside" x2="0" y2="1">
      <stop stop-color="var(--ng-color-text-muted)"/>
      <stop offset="1" stop-color="var(--ng-color-text-light)"/>
    </linearGradient>
    <linearGradient id="base" x2="0" y2="1">
      <stop offset=".94" stop-color="var(--ng-color-text-primary)" stop-opacity="0"/>
      <stop offset="1" stop-color="var(--ng-color-text-primary)" stop-opacity=".3"/>
    </linearGradient>
    <path id="cup" d="M170 166Q170 130 428 130T686 166L671 606Q669 674 428 674T185 606Z"/>
  </defs>
  <ellipse cx="474" cy="657" rx="283" ry="25" fill="var(--ng-color-maroon)" opacity=".18" filter="url(#shadow)"/>
  <path d="M653 257C928 165 879 530 639 531" fill="none" stroke="url(#glaze)" stroke-width="65"/>
  <use href="#cup" fill="url(#glaze)"/>
  <use href="#cup" fill="url(#base)"/>
  <ellipse cx="428" cy="166" rx="258" ry="39" fill="var(--ng-color-white)"/>
  <ellipse cx="428" cy="166" rx="243" ry="30" fill="url(#inside)"/>
  <use href="#artwork" x="290" y="260" width="276" height="310"/>`

const shirt = `
  <defs>
    <linearGradient id="cotton">
      <stop stop-color="var(--ng-color-background)"/>
      <stop offset=".12" stop-color="var(--ng-color-text-light)"/>
      <stop offset=".2" stop-color="var(--ng-color-background)"/>
      <stop offset=".54" stop-color="var(--ng-color-white)"/>
      <stop offset=".77" stop-color="var(--ng-color-background)"/>
      <stop offset=".88" stop-color="var(--ng-color-text-light)"/>
      <stop offset="1" stop-color="var(--ng-color-white)"/>
    </linearGradient>
    <path id="blank" d="M406 95Q500 123 594 95L747 145Q768 151 783 174L908 351Q852 396 775 418L733 346Q720 519 739 708Q509 735 261 708Q280 519 267 346L225 418Q148 396 92 351L217 174Q232 151 253 145Z"/>
    <g id="sleeve">
      <path d="M103 335Q155 378 235 400M251 147Q280 247 267 346" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="1.5" stroke-dasharray="4 2"/>
      <path d="M267 346L223 251Q287 344 285 459Z" fill="var(--ng-color-text-primary)" opacity=".075"/>
      <path d="M267 346L204 280L251 374Z" fill="var(--ng-color-text-primary)" opacity=".08"/>
      <path d="M264 681L304 567L274 675Z" fill="var(--ng-color-text-primary)" opacity=".055"/>
    </g>
  </defs>
  <use href="#blank" fill="var(--ng-color-maroon)" opacity=".24" transform="translate(2 10)" filter="url(#shadow)"/>
  <use href="#blank" fill="url(#cotton)"/>
  <path d="M406 95Q500 123 594 95C582 206 418 206 406 95" fill="var(--ng-color-text-light)"/>
  <path d="M395 99C405 224 595 224 605 99" stroke="var(--ng-color-text-light)" fill="none" stroke-width="18"/>
  <path d="M406 95C420 201 580 201 594 95" stroke="var(--ng-color-text-muted)" fill="none" stroke-width="4"/>
  <path d="M395 99C405 224 595 224 605 99M263 688Q509 714 737 688" fill="none" stroke="var(--ng-color-text-muted)" stroke-width="1.5" stroke-dasharray="4 2"/>
  <use href="#sleeve"/><use href="#sleeve" transform="translate(1000 0) scale(-1 1)"/>
  <use href="#artwork" x="382" y="250" width="236" height="266"/>`

export function merchandise({ id, title, status }) {
  return {
    html: `<article class="sheet product">
  <header class="row mono"><h1>NG-SOS / ${title}</h1><span>${status}</span></header>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" role="img" aria-label="Listen first. NG-SOS workshop lettering with a red wave on a white ${title.toLowerCase()}.">
    <defs>
      ${graphic}
      <filter id="shadow" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="13"/></filter>
    </defs>
    <g class="mockup">${id === 'mug' ? mug : shirt}
    </g>
    <use class="flat" href="#artwork" x="260" y="130" width="480" height="540"/>
  </svg>
</article>
<label class="controls"><input type="checkbox" id="flat"> Flat artwork</label>`,
    css: `
  .frame { max-width: min(60rem, max(24rem, calc((100dvh - 5rem) * 5 / 4))) }
  .product { position: relative; background: var(--ng-color-pink) }
  .product header { position: absolute; inset: 3cqw 4cqw auto; font-size: 1.8cqw; color: var(--ng-color-maroon) }
  .product h1 { font: inherit; letter-spacing: inherit }
  .flat, .frame:has(:checked) .mockup { display: none }
  .frame:has(:checked) .flat { display: inline }
  .frame:has(:checked) .product { background: var(--ng-surface) }
  label { display: flex; justify-content: center; align-items: center; gap: .75rem; cursor: pointer; padding: 1rem }
  input { width: 1.3rem; height: 1.3rem; accent-color: var(--ng-accent) }`,
  }
}
