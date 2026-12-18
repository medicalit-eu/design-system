import { readFileSync, writeFileSync } from 'node:fs'
import { appGuide, brand, examples, workspaceStates, chapters, steps } from '../src/data/content.mjs'
import { url, version, contact } from '../src/data/site.mjs'
import { templates } from '../src/templates/index.mjs'
import { contrast } from '../src/data/contrast.mjs'

const read = (name) => JSON.parse(readFileSync('src/generated/' + name + '.json', 'utf8'))
const { colors, roles, permissions, version: tokenVersion } = read('catalog')
const press = read('press')
const white = colors.find((c) => c.id === 'white')
const tokenBase = 'tokens/v' + tokenVersion + '/'
const link = (text, path) => '[' + text + '](' + url(path) + ')'
const list = (items, render) => items.map((item) => '- ' + render(item)).join('\n')
const roll = templates.find((t) => t.id === 'roll-up')
const app = templates.find((t) => t.id === 'app')
const keyFiles = [
  ['Implementation guide', 'design-system.md'],
  ['Conference roll-up · editable HTML', roll.file],
  ['Press kit and variant selection', 'press/'],
  ['Color and role tokens · DTCG JSON', tokenBase + 'ng-sos.tokens.json'],
  ['CSS variables', tokenBase + 'tokens.css'],
  ['All editable templates', 'templates/'],
  ['Core and apps', 'core-and-apps/'],
  ['Applications', 'applications/'],
  ['Application guide template', 'application-guide.md'],
  ['Application theme CSS', tokenBase + 'app.css'],
  ['Application roles · JSON', tokenBase + 'app.json'],
  ['App patterns', 'portal/'],
  ['App patterns · offline example', app.file],
  ['Component usage', 'components/'],
  ['Interactive Storybook', 'storybook/'],
  ['Changelog', 'changelog/'],
  ['Optional agent skill', 'SKILL.md'],
]
const instructions =
  'Read the core guide first. For app work, identify the application and read its own guide too. For publications, choose a matching template and retain its approved assets. Confirm event copy before publication. Use only fictional records for product examples. Return editable source, a rendered preview and any unresolved permissions or production settings. No login, JavaScript or skill is needed to read the guide.'
const index = [
  '# NG-SOS Design System',
  '> ' + instructions,
  '## Start here\n\n' + list(keyFiles, ([title, path]) => link(title, path)),
  '## Foundations\n\n' + list(chapters, ([title, path]) => link(title, path)),
  '## Editable examples (proposed)\n\n' + list(templates, (t) => link(t.title, t.file) + ' — ' + t.format),
].join('\n\n')
const guide = [
  '# NG-SOS Design System · v' + version,
  'Designed by NG-SOS. ' +
    link('Home', '') +
    ' · ' +
    link('Index', 'llms.txt') +
    ' · ' +
    link('Changelog', 'changelog/'),
  brand.source,
  brand.naming,
  '## A brief to a finished example',
  instructions,
  'For a conference roll-up, start with the ' +
    link('editable roll-up', roll.file) +
    '. Preserve the complete mark and its clear space. Substitute the event, headline, time, venue and call to action. Mark unknown details for confirmation. Render at full aspect ratio and check reading order at viewing distance. The visible panel is a review proof only. Reconfirm supplier settings before preparing production artwork.',
  '## Logo and release rights',
  brand.logo,
  brand.logoSource,
  brand.clear,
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
    press.manual && link('Original manual v' + press.manualVersion + ' (Czech PDF)', press.manual),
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
  brand.gradient,
  brand.type,
  brand.license +
    ' [Check all three styles on this computer](' +
    url('foundations/typography/#check-fonts') +
    ') · [Activate with Adobe Fonts](https://fonts.adobe.com/fonts/articulat-cf) · [Buy Articulat CF](https://connary.com/fonts/articulat/) · [Desktop license terms](https://connary.com/licensing/desktop/) · ' +
    link('Space Mono license', 'licenses/space-mono.txt'),
  'Proposed hierarchy: Articulat CF 600 for display and section titles, 500 for labels, 400 for text. Use Space Mono for short metadata. Use --ng-font-sans and --ng-font-mono. Allow text resizing, long translations and a single column on mobile.',
  brand.icons,
  brand.photos,
  brand.layout,
  brand.print,
  brand.contrast,
  '## Public websites and events · proposed',
  '“Listen first.” / “See what the caller sees.” ' +
    brand.campaign +
    ' Check product claims against [NG-SOS](https://www.ng-sos.com/). Use the manual gradient without decorative overlays. Keep the slogan separate from the logo.',
  '## Web example · proposed',
  [
    '~~~html',
    '<link rel="stylesheet" href="' + url(tokenBase + 'tokens.css') + '">',
    '<style>',
    '  body { font: 1rem/1.5 var(--ng-font-sans); color: var(--ng-text); background: var(--ng-surface); }',
    '  main { padding: var(--ng-space-6); max-width: 42rem; }',
    '  h1 { font-weight: var(--ng-weight-demi); }',
    '  a { color: var(--ng-accent); }',
    '  :focus-visible { outline: 3px solid var(--ng-focus); outline-offset: 3px; }',
    '</style>',
    '<main><h1>Listen first.</h1><a href="' + url('templates/') + '">Choose a template</a></main>',
    '~~~',
  ].join('\n'),
  '## Template selection and export',
  'Each example is editable HTML with a built-in preview. Download the source and edit the text directly. For local output, preserve inline styles, vector bytes and rights notes. HTML print layouts are screen and review examples. Ask the supplier before treating any value as a production requirement.',
  ...templates.map((t) =>
    [
      '### ' + t.title + ' · ' + t.status + ' · ' + t.format,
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
    link('Open Sans license', 'licenses/open-sans.txt'),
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
  list(steps, ([kind, text]) => kind + ' — ' + text),
].join('\n\n')
const skill = [
  '---',
  'name: ng-sos-design',
  'description: Apply the NG-SOS visual identity to web pages, app screens, printed materials, slide decks and merchandise using the public versioned reference.',
  '---',
  '',
  '# NG-SOS design',
  '',
  instructions,
  '',
  'Use ' +
    url('design-system.md') +
    ' as the source of truth. If offline, obtain a copy of that document and the relevant versioned assets. Never invent missing brand rules, product states, print specifications or a replacement logo.',
  '',
  appGuide.start,
  appGuide.authority,
  appGuide.review,
  'Check ' +
    url('core-and-apps/') +
    ' and ' +
    url('applications/') +
    '. Use ' +
    url('application-guide.md') +
    ' to document missing local guidance with its owner. For conference materials use ' +
    url(roll.file) +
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
  '## Exceptions',
  '| Rule | Reason and scope | Evidence | Owner | Approval and review date |\n|---|---|---|---|---|\n| [rule] | [reason] | [test] | [team] | [decision] |',
  'Record missing decisions as open questions and identify the owner. Describe how to retire each exception.',
  '## Verification',
  appGuide.review,
].join('\n\n')
for (const [file, text] of [
  ['application-guide.md', application],
  ['design-system.md', guide],
  ['llms.txt', index],
  ['SKILL.md', skill],
])
  writeFileSync('public/' + file, text + '\n')
