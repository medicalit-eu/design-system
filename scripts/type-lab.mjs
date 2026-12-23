import { createHash } from 'node:crypto'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { zipSync } from 'fflate'
import { compactVersion, textVersion, fontRevision } from '../src/data/type-versions.mjs'

const weights = { regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 }
const brandFamily = { brand: true, version: textVersion, weights: Object.keys(weights), italics: true }

const families = [
  {
    ...brandFamily,
    name: 'Sans',
    use: 'Use the double-storey a and oval dots in headings, presentations and short paragraphs. Test the actual language and size before choosing a weight. Use tabular numerals for changing values.',
  },
  {
    ...brandFamily,
    name: 'Signal',
    use: 'Use the wider proportions and single-storey a in short, large headlines on posters and roll-ups. Check line breaks at the intended print width. Use tabular numerals for changing values.',
  },
  {
    ...brandFamily,
    name: 'Compact',
    version: compactVersion,
    use: 'Use Compact for labels and times. The round O and o share their curves with the plain oval zero. The one has a clean stem and no foot. All ten digits keep the same advance width.',
  },
  {
    name: 'Dispatch',
    version: '0.100',
    weights: ['regular', 'semibold'],
    italics: false,
    use: 'Test identifiers alongside Open Sans in a training environment. The CSS limits Dispatch to digits, uppercase I and lowercase l. Keep Open Sans loaded for the remaining characters and for all running text. The standalone fonts have limited Latin coverage. Check recognition, transcription errors and fatigue with operators before adoption.',
  },
  {
    name: 'Office',
    version: '0.920',
    weights: ['regular', 'bold'],
    italics: true,
    use: 'Archived experiment comparing letter widths with Arial. Viewers can substitute other fonts and line breaks can vary. The outlines derive from NG-SOS Sans with advance widths based on Liberation Sans 2.1.5.',
  },
]

const advice = `Use Arial directly for shared documents. Get the Word template at https://design.ng-sos.dev/type-examples/NG-SOS.dotx. Arial is supplied separately.
Use the approved artwork at https://design.ng-sos.dev/press/ for the NG-SOS logo.
Keep OFL.txt and its credits with the fonts. The font license covers the typefaces.
Logo and trademark rights remain separate.`

function readme(family) {
  const { name, version, use } = family
  if (name === 'Office')
    return `# NG-SOS Office ${version}

${use}

${advice}
`
  const fallback = name === 'Dispatch' ? '"Open Sans", ' : ''
  return `# NG-SOS ${name} ${version}

${family.brand ? 'Design System typeface.' : 'For training trials only.'} ${use}

${advice}

## Use this family

For desktop design, install the TTF files for the styles you need.
For the web, keep fonts.css next to the WOFF2 files and load the stylesheet.
Use the following declaration in your stylesheet.

    font-family: "NG-SOS ${name}", ${fallback}Arial, sans-serif;

Available weights are ${family.weights.map((key) => weights[key]).join(', ')}${family.italics ? ', each with an italic' : ', upright only'}.
See https://design.ng-sos.dev/foundations/typography/ for examples and guidance.
`
}

function face(name, file, weight, italic) {
  const range = name === 'Dispatch' ? '\n  unicode-range: U+0030-0039, U+0049, U+006C;' : ''
  const revision = ['Sans', 'Signal', 'Compact'].includes(name) ? fontRevision(name.toLowerCase()) : ''
  return `@font-face {
  font-family: "NG-SOS ${name}";
  src: url("./${file}.woff2${revision}") format("woff2");
  font-style: ${italic ? 'italic' : 'normal'};
  font-weight: ${weight};
  font-display: swap;${range}
}`
}

// The hash list identifies the audited OFL fonts and license notices. Build only
// the declared styles. A file added to the source directory cannot enter a kit.
export async function buildTypeLab(root = process.cwd()) {
  const source = join(root, 'assets/type-lab')
  const output = join(root, 'public/downloads/type-lab/v1')
  await rm(output, { recursive: true, force: true })
  const hashes = JSON.parse(await readFile(join(source, 'sha256.json'), 'utf8'))
  async function verified(path) {
    const bytes = await readFile(join(source, path))
    if (createHash('sha256').update(bytes).digest('hex') !== hashes[path]) {
      throw new Error(`Unexpected type lab asset: ${path}`)
    }
    return bytes
  }

  const combined = {}
  const brand = {}
  const options = { mtime: new Date(2000, 0, 1) }
  for (const family of families) {
    const id = family.name.toLowerCase()
    const files = {
      'README.md': Buffer.from(readme(family)),
      'OFL.txt': await verified(`${id}/OFL.txt`),
    }
    const rules = [
      `/* NG-SOS ${family.name} ${family.version} · ${family.brand ? 'Design System' : id === 'office' ? 'Archived study' : 'Training trial'} · SIL OFL 1.1 · Keep OFL.txt with the fonts. */`,
    ]
    for (const weight of family.weights) {
      for (const italic of family.italics ? [false, true] : [false]) {
        const file = italic ? (weight === 'regular' ? 'italic' : weight + 'italic') : weight
        for (const ext of ['ttf', 'woff2']) {
          files[`${file}.${ext}`] = await verified(`${id}/${file}.${ext}`)
        }
        rules.push(face(family.name, file, weights[weight], italic))
      }
    }
    files['fonts.css'] = Buffer.from(rules.join('\n\n') + '\n')
    await mkdir(join(output, id), { recursive: true })
    for (const [file, bytes] of Object.entries(files)) {
      combined[`${id}/${file}`] = bytes
      if (family.brand) brand[`${id}/${file}`] = bytes
      await writeFile(join(output, id, file), bytes)
    }
    await writeFile(join(output, id + '.zip'), zipSync(files, options))
  }
  const describe = ({ name, version, use }) => `## NG-SOS ${name} ${version}\n\n${use}`
  const guide = families.map(describe)
  brand['README.md'] = Buffer.from(
    ['# NG-SOS brand fonts', advice, ...families.filter((f) => f.brand).map(describe)].join('\n\n') + '\n',
  )
  await writeFile(join(output, 'ng-sos-brand-fonts.zip'), zipSync(brand, options))
  combined['README.md'] = Buffer.from(
    [
      '# NG-SOS type lab v1',
      'Three brand families, the Dispatch trial and the archived Office study.',
      advice,
      ...guide,
    ].join('\n\n') + '\n',
  )
  await writeFile(join(output, 'ng-sos-type-lab.zip'), zipSync(combined, options))
}

if (import.meta.main) await buildTypeLab()
