import master from '../../assets/press/ng-sos-primary-on-light.svg?raw'
import artwork from './lettering.json'

// Coordinates use the 116 × 30 master. Each side reserves one N width or height.
const base = master.slice(master.indexOf('>') + 1, master.lastIndexOf('</svg>')).trim()
const nx = 15.35572
const ny = 15.56
const gap = 6.6
const round = (n: number) => Number(n.toFixed(5))

// NG-SOS Logotype 0.200 outlines. Accented variants can share a row of pair adjustments.
const glyphs = new Map(Object.entries(artwork.glyphs))
const pairs = new Map<string, Record<string, number>>()
for (const [letters, row] of Object.entries(artwork.kerning)) {
  for (const letter of letters) pairs.set(letter, row)
}

export function productLogo(input: string, white: boolean) {
  const name = input
    .normalize('NFC')
    .trim()
    .replace(/\s+/gu, ' ')
    .replace(/[\u2010\u2011]/gu, '-')
  const letters = Array.from(name)
  const missing = [...new Set(letters.filter((c) => c !== ' ' && !glyphs.has(c)))]
  if (missing.length) return { missing }

  let pen = 0
  let left = Infinity
  let right = -Infinity
  const run = []
  for (const [i, letter] of letters.entries()) {
    if (letter === ' ') {
      pen += gap
      continue
    }
    const glyph = glyphs.get(letter)!
    left = Math.min(left, pen + glyph.left)
    right = Math.max(right, pen + glyph.right)
    run.push({ x: pen, d: glyph.d })
    pen += glyph.advance + (pairs.get(letter)?.[letters[i + 1]] ?? 0)
  }

  // Measure ink, including slanted edges and accent overhangs, not the advance width.
  const start = run.length ? 116 + gap - left : 0
  const width = round((run.length ? start + right : 116) + 2 * nx)
  const height = round(30 + 2 * ny)
  const color = white ? '#FEFEFE' : '#FC062E'
  const title = name ? 'NG-SOS ' + name : 'NG-SOS'
  const xmlTitle = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const paths = run.map(
    ({ x, d }) =>
      '<path transform="translate(' + round(start + x) + ' 0)" fill-rule="evenodd" d="' + d + '"/>',
  )
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      round(width * 8) +
      '" height="' +
      round(height * 8) +
      '" viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" role="img" aria-label="' +
      xmlTitle.replaceAll('"', '&quot;') +
      '">',
    '<title>' + xmlTitle + '</title>',
    '<g fill="' + color + '" transform="translate(' + nx + ' ' + ny + ')">',
    base,
    ...paths,
    '</g>',
    '</svg>',
  ].join('\n')
  const filename =
    title.replace(/[^\p{L}\p{N}+-]+/gu, '-').replace(/-+$/, '') + (white ? '-white.svg' : '-red.svg')
  return { svg, filename, width, marginX: nx / width, marginY: ny / height }
}
