type Look = {
  hair: 'short' | 'long' | 'bob' | 'curls' | 'beard' | 'bun'
  tint: string
  skin: string
  shirt: string
  back: string
}

const fringe =
  'M11.2 15.4c-.8-6.6 2.3-9.9 6.9-9.9s7.5 3.3 6.7 9.9c-1.9-.9-3.3-2.5-4-4.7-2.3 2.7-5.8 4.3-9.6 4.7z'
const crop =
  'M11.3 14.6c-1.1-6.1 2.1-9.3 7-9.3 4.7 0 7.5 3.2 6.4 9.3-.5-1.9-1.1-3.1-2-4-2.9.9-6.5.8-9.3-.3-1.1 1-1.8 2.4-2.1 4.3z'
const circles = (points: number[][]) =>
  points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')

// The first part lies behind the head and the second one in front of it.
const styles: Record<Look['hair'], [string, string]> = {
  short: ['', `<path d="${crop}"/>`],
  long: ['<path d="M9 28.5C8.2 16 8.5 4.5 18 4.5S27.8 16 27 28.5z"/>', `<path d="${fringe}"/>`],
  bob: ['<path d="M9.7 21.5C8.5 12.5 10.5 4.7 18 4.7s9.5 7.8 8.3 16.8z"/>', `<path d="${fringe}"/>`],
  curls: [
    circles([
      [11.2, 12, 3.6],
      [13.6, 7.8, 3.8],
      [18, 6.2, 3.9],
      [22.4, 7.8, 3.8],
      [24.8, 12, 3.6],
      [25, 16.5, 2.6],
      [11, 16.5, 2.6],
    ]),
    circles([
      [14.3, 9, 2.3],
      [18, 8.3, 2.4],
      [21.7, 9, 2.3],
    ]),
  ],
  beard: [
    '',
    `<path d="${crop}"/><path d="M11.4 15.5c-.2 6.5 2.8 9.3 6.6 9.3s6.8-2.8 6.6-9.3c-.8 2.3-2 3.3-3.8 3.3-1.2-.6-4.4-.6-5.6 0-1.8 0-3-1-3.8-3.3z"/>`,
  ],
  bun: ['<circle cx="18" cy="4.6" r="3.4"/>', `<path d="${fringe}"/>`],
}

/** Draws a simple portrait as an image, because a sample must not show a real face. */
export function portrait({ hair, tint, skin, shirt, back }: Look) {
  const [behind, front] = styles[hair]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">
<path fill="${back}" d="M0 0h36v36H0z"/><g fill="${tint}">${behind}</g>
<path fill="${shirt}" d="M4 36c.4-7.2 6-10 14-10s13.6 2.8 14 10z"/>
<path fill="${skin}" d="M14.8 20h6.4v6.2c-.6 1.7-5.8 1.7-6.4 0z"/><path d="M14.8 22.6c1.8 1.3 4.6 1.3 6.4 0v1.7c-1.8 1.3-4.6 1.3-6.4 0z" opacity=".14"/>
<ellipse fill="${skin}" cx="18" cy="15.5" rx="6.6" ry="7.9"/><g fill="${tint}">${front}</g>
<g fill="#1D1D22"><circle cx="15.4" cy="16" r=".85"/><circle cx="20.6" cy="16" r=".85"/></g>
<path d="M15.9 19.7c1.2 1 3 1 4.2 0" fill="none" stroke="#1D1D22" stroke-linecap="round" stroke-opacity=".7" stroke-width=".8"/></svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}
