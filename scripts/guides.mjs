import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { zipSync } from 'fflate'
import {
  agentWorkflow,
  appAppearance,
  appFlow,
  appGuide,
  filterCheck,
  recipes,
  brand,
  examples,
  workspaceStates,
  chapters,
  steps,
  wordTemplate,
  brandFonts,
  productKit,
  standKit,
} from '../src/data/content.mjs'
import { agentSkillName, agentSkillZip, url, version, contact } from '../src/data/site.mjs'
import { templates } from '../src/templates/index.mjs'
import { contrast } from '../src/data/contrast.mjs'
import { brandGradient } from '../src/data/gradient.mjs'

const read = (name) => JSON.parse(readFileSync('src/generated/' + name + '.json', 'utf8'))
const { colors, roles, permissions, declarations, version: tokenVersion } = read('catalog')
const press = read('press')
const white = colors.find((c) => c.id === 'white')
const tokenBase = 'tokens/v' + tokenVersion + '/'
const link = (text, path) => '[' + text + '](' + url(path) + ')'
const list = (items, render) => items.map((item) => '- ' + render(item)).join('\n')
const roll = templates.find((t) => t.id === 'roll-up')
const app = templates.find((t) => t.id === 'app')
const htmlTitle = (template) => (template.id === 'a4' ? 'A4 print proof' : template.title)
const typePage = 'foundations/typography/'
const fonts = 'downloads/type-lab/v1/'
const typeLink = (text, id) => link(text, typePage + '#' + id)
const typeKit = link('NG-SOS brand fonts · 30 styles (ZIP)', brandFonts)
const typeSummary = [brand.type, typeKit + ' · ' + typeLink('Try the fonts', 'try'), brand.typeTrials].join(
  '\n\n',
)
const mediaIntro =
  'For slides, video, Reels and social posts, open ' +
  link('Brand in use', 'media/') +
  '. Start with the caller’s words. Show the dispatcher asking for video and the caller choosing to share. Show how the caller can answer a question about someone outside the frame.'
const mediaExamples = [
  ['slides', 'slides', 'Seven slides · 16:9', ['slide-1.webp']],
  ['video', 'video', 'Silent film · 16:9', ['video.mp4']],
  ['reel', 'reel', 'Reel · 9:16', ['reel.mp4']],
  ['social', 'posts', 'Carousel · 4:5', ['post-1.png', 'post-2.png', 'post-3.png']],
  ['social', 'chat', 'Chat translation · 1:1', ['chat.png']],
]
const mediaFiles = (format, files) =>
  [
    link('HTML', 'templates/v1/' + format + '.en.html'),
    ...files.map((file) => link(file, 'media/v1/en/' + file)),
  ].join(' · ')
const wordGuide =
  link('NG-SOS.dotx', wordTemplate) +
  ' · ' +
  typeLink('Word instructions', 'documents') +
  '\n\n' +
  brand.wordWorkflow +
  ' ' +
  brand.sharedFiles
const keyFiles = [
  ['Implementation guide', 'design-system.md'],
  ['Brand specifications', 'team/'],
  ['AI Agents', 'agents/'],
  ['Brand in use · slides, video, Reels and social posts', 'media/'],
  ['Conference roll-up · editable HTML', roll.file],
  ['Press kit and variant selection', 'press/'],
  ['Color and role tokens · DTCG JSON', tokenBase + 'ng-sos.tokens.json'],
  ['CSS variables', tokenBase + 'tokens.css'],
  ['All editable templates', 'templates/'],
  ['Core and apps', 'core-and-apps/'],
  ['Applications', 'applications/'],
  ['Application guide template', 'application-guide.md'],
  ['Application theme CSS', tokenBase + 'app.css'],
  ['App appearance', 'core-and-apps/#appearance'],
  ['Dark app overlay', tokenBase + 'app-dark.tokens.json'],
  ['Tailwind v4 and shadcn adapter', tokenBase + 'shadcn.css'],
  ['Look of the shadcn/ui parts', tokenBase + 'shadcn-components.css'],
  ['Application roles · JSON', tokenBase + 'app.json'],
  ['App patterns', 'portal/'],
  ['App patterns · offline example', app.file],
  ['Component usage', 'components/'],
  ['Active filters on websites and in apps', 'components/#filters'],
  ['Interactive Storybook', 'storybook/'],
  ['Changelog', 'changelog/'],
  ['Optional agent skill', 'SKILL.md'],
]
const kits = [
  link('Product logos · 6 SVGs', productKit),
  link('Product logo generator · SVG outlines', 'foundations/logo/#generator'),
  link('Codex roll-up kit · three partner-free layouts', standKit),
  link('Roll-up instructions', 'templates/v1/roll-up.md'),
  link('Benešov examples', 'templates/roll-up/#benesov'),
].join(' · ')
const instructions =
  'Given the homepage URL, read the implementation guide and find the requested output below. No login, JavaScript or skill is needed to read the specification.'
const workflow = agentWorkflow.map((instruction, i) => (i + 1) + '. ' + instruction).join('\n')
const byOutput = recipes.map(({ title, description, check, assets }) =>
  ['### ' + title, description, assets.map(([label, path]) => link(label, path)).join(' · '), check].join('\n\n'),
).join('\n\n')
const index = [
  '# NG-SOS Design System',
  '> ' + instructions,
  link('Read the implementation guide', 'design-system.md'),
  '## Start with the requested output\n\n' + list(recipes, ({ title, path, description }) => link(title, path) + ' — ' + description),
  kits,
  '## Start here\n\n' + list(keyFiles, ([title, path]) => link(title, path)),
  '## Foundations\n\n' + list(chapters, ([title, path]) => link(title, path)),
  '## Shared Word documents\n\n' + wordGuide,
  '## Design System typography\n\n' + typeSummary,
  '## Product stories · proposed\n\n' + mediaIntro,
  '## Editable HTML examples (proposed)\n\n' +
    list(templates, (t) => link(htmlTitle(t), t.file) + ' — ' + t.format),
].join('\n\n')
const appearance = [
  '## Application appearance · proposed v' + tokenVersion,
  link('Visual reference', 'core-and-apps/#appearance') + ' · ' +
    link('App CSS', tokenBase + 'app.css') + ' · ' +
    link('NG-SOS Sans', fonts + 'sans.zip') + ' · ' +
    link('Tailwind v4 and shadcn adapter', tokenBase + 'shadcn.css') +
    ' · ' +
    link('shadcn/ui parts', tokenBase + 'shadcn-components.css'),
  'Use --ng-app-* variables. Set data-ng-theme="light", "dark" or "auto" on the application root. Both palettes ship in app.css. Preserve the product’s screen layout. Verify the same populated and empty views in both modes.',
  list(appAppearance, ([name, rule]) => '**' + name + '** — ' + rule),
  '### Leading people through the work',
  list(appFlow, ([name, rule]) => '**' + name + '** — ' + rule),
].join('\n\n')
const guide = [
  '# NG-SOS Design System · v' + version,
  'Designed by NG-SOS. ' +
    link('Home', '') +
    ' · ' +
    link('Brand specifications', 'team/') +
    ' · ' +
    link('Index', 'llms.txt') +
    ' · ' +
    link('Changelog', 'changelog/'),
  '## Start from a brief',
  instructions,
  workflow,
  '## Sources and checks by output',
  byOutput,
  '## Brand rules and authority',
  brand.source,
  brand.naming,
  kits,
  '## Which rule applies?',
  'Start with the approved rules for the medium. Use the current press kit for artwork. A proposed layout illustrates one use and cannot change an approved rule. When the examples disagree, follow the written rule for the output and flag unresolved questions to ' +
    contact +
    '.',
  'For editable Word documents use Arial. For NG-SOS Slides and printed pieces, use NG-SOS Sans, Signal and Compact in the roles below. Keep training interfaces separate from public brand layouts.',
  'The people and locations in the cyclist story are AI-generated illustrations of a fictional call. Identify them as such when showing the example. The Záchranka and Vodafone Foundation logos belong only to the Platform roll-up example. Omit partner artwork from new materials unless permission for that use has been confirmed.',
  '## Conference roll-up production',
  'For a conference roll-up, start with the ' +
    link('partner-free editable roll-up', 'templates/v1/roll-up-platform.html') +
    '. The downloadable Benešov artwork has Czech and English versions. Use the 850 × 2000 mm panel for previews. Select Print layout to see the rail, cassette and bleed. Keep the approved NG-SOS master and its clear space. Remove partner marks unless this specific use is cleared. Confirm figures against the [NG-SOS site](https://www.ng-sos.com/) and scan the QR code. Use the 1:1 PDFs to check the sheet. Browser printing alone omits crop marks and PDF trim and bleed boxes. Add them to edited exports. Verify the supplier specification before production.',
  read('rollup-proofs')
    .map((file, i) => link(i ? 'Czech PDF proof' : 'English PDF proof', file))
    .join(' · ') || 'PDF proofs pending font verification. Do not send a fallback preview to print.',
  '## Logo and release rights',
  brand.logo,
  brand.logoSource,
  brand.clear,
  'On the 116 × 30 master this means at least 15.36 units on each side and 15.56 units above and below. ' + link('Clear-space diagram', 'foundations/logo/#protective-space') + '.',
  brand.clearProduct,
  brand.minimum,
  list(brand.avoid, (t) => t),
  press.variants
    .map((item) => {
      const released = press.logos.find((l) => l.id === item.id)
      return (
        '### ' +
        item.label +
        '\n\n' +
        item.usage +
        '\n\n' +
        (released
          ? link('SVG', released.svg) +
            ' · ' +
            link('Transparent PNG', released.png) +
            '\n\n' +
            released.terms
          : 'No released file. Use the plain name NG-SOS and reserve space for artwork.')
      )
    })
    .join('\n\n'),
  [
    press.zip && link('Press ZIP', press.zip),
    link('Usage notes', press.readme),
    press.manual && link('Historical manual v' + press.manualVersion + ' (Czech PDF)', press.manual),
  ]
    .filter(Boolean)
    .join(' · '),
  brand.rights + ' Press contact: ' + contact + '.',
  '## Colors, typography and spacing',
  'Use ' +
    link('DTCG JSON v' + tokenVersion, tokenBase + 'ng-sos.tokens.json') +
    ' and ' +
    link('generated CSS', tokenBase + 'tokens.css') +
    '. Approved palette below. CMYK values are manual percentages. The manual specifies no output profile. RGB values derive from the given HEX colors.',
  '| Name | CSS | HEX | RGB | CMYK | On White |\n|---|---|---|---|---|---|\n' +
    colors
      .map(
        (c) =>
          '| ' +
          [
            c.name,
            '--ng-color-' + c.id,
            c.hex,
            c.rgb.join(' '),
            c.cmyk.join(' '),
            contrast(c, white).toFixed(2) + ':1',
          ].join(' | ') +
          ' |',
      )
      .join('\n'),
  '### Proposed semantic aliases',
  list(roles, (role) => '--ng-' + role.id + ' → --' + role.target + ' · ' + role.purpose),
  '### Gradient',
  brand.gradient,
  'Proposed CSS treatment: `' + brandGradient(declarations) + '`. ' + link('Gradient examples', 'foundations/color/#gradient') + '.',
  '### Design System typography',
  brand.type,
  'The CSS variables are `--ng-font-sans`, `--ng-font-signal`, `--ng-font-compact` and `--ng-font-mono`. Load the corresponding fonts separately. For offline work, keep each family’s `fonts.css` beside its WOFF2 files. Allow text resizing, long translations and a single column on mobile.',
  typeLink('Type scale', 'manual') +
    ' · ' +
    typeLink('Try your own text', 'try') +
    ' · ' +
    typeLink('Check accents and numerals', 'letters'),
  typeKit +
    ' · ' +
    typeLink('Setup instructions', 'get-fonts') +
    ' · ' +
    typeLink('All downloads', 'downloads') +
    ' · ' +
    link('Space Mono license', 'licenses/space-mono.txt'),
  brand.license,
  '### Shared Word documents',
  wordGuide,
  'For automation, create a document from the template. Preserve style IDs, the header image, table styles, page fields and relationships. Write a DOCX document content type in the output package. Changing the extension alone leaves a template. Remove the sample text and check the rendered document.',
  'Check line breaks in the receiving editor. For read-only delivery, check the fonts embedded in the exported PDF.',
  '### Type research',
  brand.typeTrials,
  typeLink('Archived typography specimens', 'portal'),
  typeLink('Product lettering', 'logotype') +
    ' — use the product set for AI, Portal and Admin. For another product name, use the ' +
    link('product logo generator', 'foundations/logo/#generator') +
    ' to export a transparent SVG with outlined lettering. Keep both internal gaps at 6.60 units on a base width of 116. For articles use the ' +
    link('released logo files', 'press/') +
    ' in published work.',
  link('Full font archive with OFL notices', fonts + 'ng-sos-type-lab.zip') +
    ' includes the three site families, Dispatch and Office. Arial and product lettering are excluded.',
  '### Imagery and layout',
  brand.icons,
  brand.photos,
  brand.layout,
  brand.print,
  brand.contrast,
  '## Brand voice and public examples',
  brand.voice,
  brand.campaign +
    ' Check product claims against [NG-SOS](https://www.ng-sos.com/). Use the manual gradient without decorative overlays. Keep product slogans separate from the logo.',
  '## Brand in use · proposed',
  mediaIntro,
  link('Media kit (ZIP)', 'downloads/media/v1/ng-sos-en.zip'),
  'The examples use a fictional call, AI-generated photographs and diagrams. Use a cleared demo for real controls. Keep the embedded NG-SOS fonts and license notices in the HTML. Build team decks in NG-SOS Slides. The kits include slides.md and frames/ for a Slidev deck with speaker notes. The HTML examples are editable visual references.',
  '| Format | Files |\n|---|---|\n' +
    mediaExamples
      .map(
        ([section, format, title, files]) =>
          '| ' +
          link(title, 'media/#' + section) +
          ' | ' +
          mediaFiles(format, files) +
          ' |',
      )
      .join('\n'),
  list(
    [
      'Use one question per slide. Show where the information reaches the dispatcher. Give the speaker a still image to use if a live demo is unavailable.',
      'Check the film without sound. Hold each caption long enough to read in the target language. Let viewers see the detail before naming it.',
      'For a vertical Reel, alternate the caller and dispatcher. Give the cyclist a frame of his own. Check captions and logo clearance with the app controls visible.',
      'For a carousel, let the first post ask a question and the last answer it. Provide alt text per image. Keep the speaker and language clear in translated chat.',
    ],
    (rule) => rule,
  ),
  '## Web example · proposed',
  [
    '~~~html',
    '<link rel="stylesheet" href="' + url(tokenBase + 'tokens.css') + '">',
    ...['sans', 'signal', 'compact'].map(
      (face) => '<link rel="stylesheet" href="' + url(fonts + face + '/fonts.css') + '">',
    ),
    '<style>',
    '  body { font: 1rem/1.5 var(--ng-font-sans); color: var(--ng-text); background: var(--ng-surface); }',
    '  main { padding: var(--ng-space-6); max-width: 42rem; }',
    '  h1 { font: var(--ng-weight-demi) 3rem/3.25rem var(--ng-font-signal); }',
    '  time { font: var(--ng-weight-demi) 1rem/1.25 var(--ng-font-compact); }',
    '  a { color: var(--ng-accent); }',
    '  :focus-visible { outline: 3px solid var(--ng-focus); outline-offset: 3px; }',
    '</style>',
    '<main>',
    '  <h1>Live video</h1>',
    '  <p>Demo at <time datetime="10:00">10:00</time></p>',
    '  <a href="' + url('templates/') + '">Choose a template</a>',
    '</main>',
    '~~~',
  ].join('\n'),
  '## HTML examples and export',
  'Use the Word template above for editable documents and NG-SOS Slides for presentations. The browser examples below are HTML with built-in previews. Download the source and edit the text directly. For local output, preserve inline styles, vector bytes and rights notes. HTML print layouts are screen and review examples. Ask the supplier before treating any value as a production requirement.',
  ...templates.map((t) =>
    [
      '### ' + htmlTitle(t) + ' · ' + t.status + ' · ' + t.format,
      link('Editable HTML', t.file) + ' · ' + link('Production guide', 'templates/' + t.id + '/'),
      t.summary,
      t.logo,
      t.typography,
      t.spacing,
      t.exportGuide,
    ].join('\n\n'),
  ),
  '## Core and application layers',
  appGuide.start,
  appGuide.authority,
  appGuide.process,
  'Check the override field under $extensions["dev.ng-sos"] on each token. Unspecified permissions default to fixed. The proposed core version is ' +
    tokenVersion +
    '.',
  list(
    [
      ['none', 'Fixed by the core'],
      ['app', 'An application can override these defaults'],
      ['tenant', 'An application or its customer can override these defaults'],
    ],
    ([level, label]) =>
      label +
      ' (`' +
      level +
      '`) — ' +
      permissions
        .filter((t) => t.override === level)
        .map((t) => '`' + t.path + '`')
        .join(', '),
  ),
  'Take application defaults from the ' +
    link('standalone CSS', tokenBase + 'app.css') +
    ', ' +
    link('Sass variables', tokenBase + '_app.scss') +
    ', ' +
    link('JSON values', tokenBase + 'app.json') +
    ' or ' +
    link('TypeScript values', tokenBase + 'app.ts') +
    '.',
  appearance,
  link('Dark app overlay', tokenBase + 'app-dark.tokens.json') + ' · ' +
    link('Cards, rows and shift handover', 'storybook/?path=/story/patterns-appearance--app') + ' · ' +
    link('Deferred actions', 'storybook/?path=/story/patterns-deferred-actions--remove-and-undo') + ' · ' +
    link('Question before a loss', 'storybook/?path=/story/reference-dialogs--loss'),
  appGuide.review,
  'For an exception, record the reason, affected rule, evidence, owner and review date in your ' +
    link('application guide', 'application-guide.md') +
    '. Obtain approval before relying on the exception.',
  '## Application patterns · proposed',
  brand.app,
  brand.appSizing,
  link('Workspace guide', 'portal/') +
    ' · ' +
    link('Document library · offline HTML', app.file) +
    ' · ' +
    link('NG-SOS Sans license', fonts + 'sans/OFL.txt'),
  link('Core and apps', 'core-and-apps/') + ' · ' + link('Applications', 'applications/'),
  'Use fictional data. Apply the tenant theme to the header. Check that the action color stays the same, then open a record and return to the same search and keyboard focus.',
  list(
    workspaceStates,
    ([name, id, note]) =>
      link(name, 'storybook/?path=/story/patterns-workspace--' + id + '&full=1') + ' — ' + note,
  ),
  '## Interface references',
  brand.product,
  list(
    examples,
    ([name, id, usage]) => link(name, 'storybook/?path=/story/reference-' + id + '--example') + ' — ' + usage,
  ),
  '## Changes and review',
  'Use Git history for authorship and changes. The main branch publishes the site after checks pass. NG-SOS reserves rights to its own code. Fonts, icons and other third-party assets retain their licenses.',
  list(steps, ([kind, text]) => kind + ' — ' + text),
].join('\n\n')
const skill = [
  '---',
  `name: ${agentSkillName}`,
  'description: Apply the NG-SOS visual identity to Word documents, web pages, app screens, printed materials, slide decks, videos, Reels, social posts and merchandise using the public versioned reference.',
  '---',
  '',
  '# NG-SOS design',
  '',
  instructions,
  '',
  kits,
  '',
  brand.voice,
  '',
  'Use ' +
    url('design-system.md') +
    ' as the source of truth. If offline, obtain a copy of that document and the relevant versioned assets. Never invent missing brand rules, product states, print specifications or a replacement logo.',
  '',
  '## Sources and checks by output',
  '',
  workflow,
  '',
  byOutput,
  '',
  mediaIntro,
  '',
  'Choose the editable HTML in the intended language. Check the film without sound and the vertical layout on a phone. Keep every speaker identifiable from the text. Provide an accessible text alternative for each visual.',
  '',
  wordGuide,
  '',
  typeSummary,
  '',
  brand.gradient,
  '',
  appGuide.start,
  appGuide.authority,
  appearance,
  appGuide.review,
  'Check ' +
    url('core-and-apps/') +
    ' and ' +
    url('applications/') +
    '. Use ' +
    url('application-guide.md') +
    ' to document missing local guidance with its owner. For conference materials use ' +
    url(standKit) +
    '.',
  '',
  brand.rights,
].join('\n')
const application = [
  '# [Application name] · design guide',
  'Keep this file with the application. Replace each prompt with reviewed information and remove any unused rows.',
  '## Core version',
  'Record the platform, exact installed package version, lockfile, app theme, guide version, owner and review date. Link to the ' +
    link('core guide', 'design-system.md') +
    ' and to the application’s own Storybook where access permits.',
  '## Overrides',
  '| Token path | Layer | Core value | Local value | Reason and test |\n|---|---|---|---|---|\n| [role] | [app or tenant] | [default] | [override] | [evidence] |',
  'List the customer configuration boundary and verified color pairs. Keep customer-specific values private. Document the validator command and the CI check.',
  '## Local patterns',
  'List application-specific tokens, layout behavior, keyboard paths, responsive states and translations. Link to relevant stories and journey tests. Include loading, empty, error and recovery behavior.',
  link('Active filters', 'components/#filters') + ' — ' + filterCheck,
  '## Exceptions',
  '| Rule | Reason and scope | Evidence | Owner | Approval and review date |\n|---|---|---|---|---|\n| [rule] | [reason] | [test] | [team] | [decision] |',
  'Record missing decisions as open questions and identify the owner. Describe how to retire each exception.',
  '## Verification',
  'Compare the installed theme with the ' + link('app appearance reference', 'core-and-apps/#appearance') +
    '. Record the rendered font, header and navigation colors, primary and destructive states, field boundary, selected state and corner radii in both appearances. Check both densities at 200% zoom. Measure each badge label and icon on the matching fill and review real display conditions with operators.',
  appGuide.review,
].join('\n\n')
for (const [file, text] of [
  ['application-guide.md', application],
  ['design-system.md', guide],
  ['llms.txt', index],
  ['SKILL.md', skill],
])
  writeFileSync('public/' + file, text + '\n')

const skillArchive = 'public/' + agentSkillZip
mkdirSync(dirname(skillArchive), { recursive: true })
writeFileSync(
  skillArchive,
  zipSync(
    { [`${agentSkillName}/SKILL.md`]: readFileSync('public/SKILL.md') },
    { mtime: new Date(2000, 0, 1) },
  ),
)
