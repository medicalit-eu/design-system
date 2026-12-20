export const wordTemplate = 'type-examples/NG-SOS.dotx'

export const paths = [
  [
    'Design & Development',
    'Build a public page or a workspace for dispatchers.',
    'design/',
    'web',
    'tokens CSS UI Storybook Portal archive dispatcher',
  ],
  [
    'Documents & Print',
    'Start with the Word template, a slide deck or a print layout.',
    'templates/',
    'print',
    'A4 roll-up slides mug shirt merchandise',
  ],
  [
    'Press kit',
    'Choose the right logo and check usage rights.',
    'press/',
    'press',
    'journalist article PNG SVG media download',
  ],
  [
    'AI Agents',
    'Get the Markdown guide, token files and skill.',
    'agents/',
    'agents',
    'llms.txt SKILL.md JSON AI agent',
  ],
]
export const chapters = [
  ['Logo', 'foundations/logo/', 'logo', 'clear space backgrounds variants minimum size monochrome'],
  ['Color', 'foundations/color/', 'color', 'palette swatches gradients contrast HEX RGB CMYK'],
  [
    'Typography',
    'foundations/typography/',
    'type',
    'Articulat CF Space Mono Open Sans Arial Microsoft 365 Word template PowerPoint shared documents DOTX A4 Czech fonts licensing download type lab NG-SOS Sans Signal Compact Dispatch Office Logotype lettering glyphs digits diacritics',
  ],
  ['Icons & imagery', 'foundations/imagery/', 'icons', 'photos circular check photography illustration'],
  ['Layout & spacing', 'foundations/layout/', 'layout', 'grid dimensions print margins breakpoints radii'],
]
export const tools = [
  [
    'Portal & web apps',
    'portal/',
    'layout',
    'dispatcher workspace incident archive filters phone caller note map pin detail video chat Open Sans keyboard training',
  ],
  ['Design tokens', 'tokens/', 'tokens', 'JSON DTCG CSS variables primitives roles'],
  [
    'Components',
    'components/',
    'components',
    'inputs buttons alerts status badges cards dialogs tables keyboard accessibility',
  ],
  ['Templates', 'templates/', 'templates', paths[1][4]],
  ['Press kit', 'press/', 'press', paths[2][4]],
  ['AI Agents', 'agents/', 'agents', paths[3][4]],
]
export const meta = [
  ['Changelog', 'changelog/', 'history', 'releases versions manual updates'],
  ['Contribute', 'contribute/', 'contribute', 'review request changes approval'],
]
export const menu = [
  {
    group: '',
    items: [
      ['Start here', '', 'home', 'home getting started'],
      ['Design & Development', 'design/', 'web', 'build website app'],
    ],
  },
  { group: 'Foundations', items: chapters },
  { group: 'Resources', items: tools },
  { group: 'About', items: meta },
]
export const brand = {
  source:
    'The NG-SOS visual manual, version 2.0, April 2026, is the reference for this guide. Approved identifies rules from the manual or decisions confirmed by NG-SOS. Proposed identifies implementation choices awaiting review. Legacy identifies earlier work kept for context.',
  naming:
    'Use NG-SOS and ng-sos.com in new materials. The transition from Medical Information Technologies to NG-SOS s.r.o. is planned for 1 January 2027. The manual preserves earlier company details. Confirm the registered name for the issue date before preparing official correspondence.',
  logo: 'Use the complete horizontal NG-SOS logo from the press kit. The phone and lettering form one piece of artwork. Scale it proportionally. Never type the name in place of a logo or reconstruct it from the manual.',
  logoSource:
    'NG-SOS approved the updated logo in press kit v2.2. Both S letters now have the same shape and the signal arcs are separate from the phone. Use these files in place of earlier copies, including the artwork on pages 3 and 4 of manual v2.0. The standalone phone remains an application icon.',
  campaign:
    'NG-SOS brings the caller’s location and live video into the control room so dispatchers can focus on what’s happening at the scene.',
  app: 'Keep the Portal navigation and filters in their familiar order. Dispatchers can open an incident directly from the list or preview a pin on the map. On return, restore the filters, scroll position and keyboard focus. Preserve product labels, shortcuts, roles and tenant settings.',
  appSizing:
    'At 1280 × 720, reserve 500 px including padding for the archive list. Keep the full 762 × 551 px map surface beside the list at that size. On larger displays, let the map fill the remaining space. Use a 50 px navigation bar, 38 px fields and a 42 px Filter button. Give each incident at least 93 px for the caller, time and location. Below 992 px of workspace width, show the list first and open filters in a dialog.',
  clear:
    'Measure the N in the master at its final size. Leave at least one N width on each side and one N height above and below. Keep text, images and the edge of the finished piece outside that zone.',
  minimum:
    'The manual specifies no minimum size. Check readability at the final size on the intended screen or a physical proof. Request a smaller approved variant if necessary. Use the plain name NG-SOS until a suitable master is available.',
  avoid: [
    'Do not recolor the artwork or add an outline.',
    'Keep the parts together in their original positions and proportions.',
    'Do not stretch, rotate or crop the lockup.',
    'Avoid busy images and backgrounds outside the defined palette.',
  ],
  gradient:
    'Blend Maroon through Dark Red to Primary Red. The manual shows this sequence in a horizontal field and a display headline. It gives no numeric angles or stops. The CSS example uses 90° and evenly spaced stops. Keep body copy solid.',
  type: 'The manual specifies Articulat CF Regular (400), Medium (500) and Demi Bold (600). It shows Space Mono in uppercase and sets no type scale or fallback family.',
  sharedFiles:
    'Use Arial throughout shared editable documents and slide decks, including Microsoft 365 files. Keep the same font from the first draft through delivery.',
  wordWorkflow:
    'Create each document from the same Czech A4 template. Use its built-in Word styles and save your work as a new .docx file.',
  typeTrials:
    'NG-SOS Sans, Signal, Compact and Dispatch are proposals. NG-SOS Office 0.920 is archived design research only. Follow the manual for Articulat CF and Space Mono. Keep Open Sans in the Portal. Always use the approved SVG for the logo.',
  license:
    'For Articulat CF, each designer needs access through an eligible Adobe Fonts account or a desktop license. For a website use an authorized Adobe embed or a self-hosting web license. Check separate terms for app embedding and unattended document generation. Before releasing artwork, verify all three styles in the export. If a style is missing, label the layout as a draft and identify the substitution. Keep commercial font files out of public repositories and editable downloads. Never extract fonts from a PDF. This guide uses locally available Articulat CF, then Helvetica Neue, Arial and generic sans-serif as proposed fallbacks. Space Mono is available under the SIL Open Font License.',
  icons:
    'The manual shows six circular symbols for messages, a pin, video playback, phone, Red Point and White Point. Both point examples use a check. Extensions may follow the circular style. Pair meaningful icons with text. Hide decorative icons from assistive technology.',
  photos:
    'Choose a quiet image with a clear subject and permission for the intended use. Keep the logo on a solid palette panel. Use synthetic data for screens. Omit identifiable people, records and partner marks unless their use has been cleared.',
  layout:
    'The manual gives no universal grid or spacing scale. For a screen, try a 4 px step, 16 px mobile gutters and 24 px between related sections. Stack columns when they no longer fit. Measure logo clear space separately from the spacing scale.',
  print:
    'The manual shows white marks in red headers on cards and letterhead, and a gradient heading in email. Treat these as composition examples. Obtain the actual trim, bleed, safe area, ink limits and profile for each job. RGB and HEX previews cannot replace a print proof.',
  contrast:
    'For WCAG AA use at least 4.5:1 for normal text and 3:1 for large text and essential non-text controls. Check the lowest contrast anywhere behind the content. Use a visible keyboard focus indicator and give every status a text label.',
  rights:
    'Usage guidance does not grant reproduction rights. Use only a released master in its permitted context. Never substitute a partner logo, a mark from an older deck or personal contact details. If a rule or permission is missing, leave space and request a decision from the brand owner.',
  product:
    'The React examples use fictional exercises and document drafts. Product and accessibility review is pending. Never infer operational severity, urgency or incident states from brand colors or these samples.',
}
export const portalStates = [
  ['Archive', 'archive', 'Filter incidents and compare the totals, list and map pins.'],
  ['Detail', 'detail', 'Review the caller, map and message history for a closed incident.'],
  ['Loading', 'loading', 'Announce progress and keep the workspace in place.'],
  ['Empty', 'empty', 'Explain that no incidents match and offer to clear the filters.'],
  ['Error', 'error', 'Keep the error visible and offer to retry loading the archive.'],
]
export const examples = [
  [
    'Buttons',
    'buttons',
    'Name the action. Keep focus during progress and prevent duplicate activation. Enter and Space activate the button.',
  ],
  [
    'Inputs',
    'inputs',
    'Keep labels visible. Associate hints and errors with the field. Tab skips disabled controls.',
  ],
  [
    'Alerts & badges',
    'feedback',
    'State the outcome in words. Reserve interruptive announcements for errors that need attention.',
  ],
  ['Cards', 'cards', 'Group one topic. Use the disclosure button to expand details with Enter or Space.'],
  [
    'Tables',
    'tables',
    'Keep column headings. On narrow screens, focus the scroll area and use the arrow keys. Distinguish loading, empty and error states.',
  ],
  [
    'Dialogs',
    'dialogs',
    'Move focus into the dialog. Keep Tab inside, support Escape and return focus to the trigger.',
  ],
]
export const steps = [
  [
    'Token',
    'Edit the DTCG source once. Cite the manual page or mark the choice Proposed. Regenerate the CSS and check both the guide and Storybook.',
  ],
  [
    'Asset',
    'Record the master, version, checksum, usage terms and written release. Verify transparent exports against both light and dark surfaces. Only then enable the matching press entry.',
  ],
  [
    'Component',
    'Add a reusable control and stories for its states. Have the product team confirm wording, transitions and operational meaning. Test touch, keyboard, screen reader and zoom.',
  ],
  [
    'Template',
    'Update the editable source and its catalogue entry together. Rebuild the preview and agent guidance. For print, attach the supplier specification and proof to the review.',
  ],
]
