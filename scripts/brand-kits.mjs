import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { zipSync, strToU8 } from 'fflate'
import { productKit, standKit } from '../src/data/content.mjs'

async function save(path, files) {
  const zip = zipSync(
    Object.fromEntries(Object.entries(files).map(([name, value]) => [name, strToU8(value)])),
    { mtime: new Date(2000, 0, 1) },
  )
  await writeFile('public/' + path, zip)
}

export async function writeKits(item, sources, tokens) {
  await mkdir('public/downloads/brand/v1', { recursive: true })
  const marks = {
    'README.txt': `NG-SOS product artwork · AI, Portal and Admin
Use red on white or white on a dark brand surface. Each SVG includes one N of clear space.
Keep the artwork intact. Both internal gaps are 6.60 units on a base mark of 116.
Use these marks only to identify the corresponding NG-SOS product in NG-SOS materials.
For an article or a general reference use the complete NG-SOS logo from the press kit.
No transfer of trademark rights. Contact info@ng-sos.com.`,
  }
  for (const name of ['AI', 'Portal', 'Admin'])
    for (const ink of ['red', 'white']) {
      const file = 'NG-SOS-' + name + '-' + ink + '.svg'
      marks[file] = await readFile('public/type-examples/lettering/' + file, 'utf8')
    }
  await save(productKit, marks)
  const geometry = {
    units: 'mm',
    visible: [850, 2000],
    rail: 15,
    cassette: 150,
    bleed: 5,
    safeInset: { horizontal: 15, vertical: 50 },
    sideMargin: 60,
    pdfBoxesXYWHFromBottomLeft: {
      MediaBox: [0, 0, 880, 2195],
      CropBox: [0, 0, 880, 2195],
      TrimBox: [15, 15, 850, 2165],
      BleedBox: [10, 10, 860, 2175],
    },
  }
  const guide = `# NG-SOS roll-ups for Codex
1. Read the brief and confirm the audience, language, stand hardware and printer specifications. These measurements describe the Benešov stand. Recalculate for other hardware.
2. Open one self-contained HTML offline. Choose roll-up-platform for five features and two figures (CZ/EN), roll-up-location for a comparison or roll-up-tanr for a process (CZ). Keep the original file and work in a copy. For a new topic replace all sample material, both languages if present. Search for EDIT HERE, stand-lead, stand-channels, stand-stats, sources, matrix, operator, stand-features and footer. Keep only the requested content. Recheck all figures, product availability and technical claims for this event with NG-SOS. Do not invent a slogan.
3. ${item.logo} The ZIP contains no partner artwork. Keep logos, embedded font files and their notices intact. Verify the QR points to https://www.ng-sos.com/ or replace both QR and label with the supplied destination. Test a scan on paper.
4. ${item.typography} Use the CSS gradient as supplied. ${item.spacing}
5. Use Chromium offline at 850 × 2000 to inspect .paper after document.fonts.ready. Confirm no clipped text, overlapping blocks or extra wraps. Check both radio buttons if present. Use Print layout to inspect the guides. Print the unfragmented HTML with background graphics, CSS page size, 100% scale, no headers or footers. ${item.exportGuide}
6. See stand.json for the PDF boxes in mm. Convert to points using 72 / 25.4. Draw crop marks aligned to the trim outside the bleed only. Verify one page, embedded fonts, boxes and margins. Return editable HTML, a visible-panel preview, an RGB review PDF and a list of any unresolved facts and supplier settings. Never call it print-ready until checked.
`
  await writeFile('public/templates/v1/roll-up.md', guide)
  await save(standKit, {
    ...sources,
    'tokens.css': tokens,
    'stand.json': JSON.stringify(geometry, null, 2),
    'README.md': guide,
  })
}
