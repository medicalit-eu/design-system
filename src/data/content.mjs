export const paths = [
  [
    'Design & Development',
    'Choose a theme for a public website or an app.',
    'design/',
    'web',
    'CSS UI Storybook themes apps',
  ],
  [
    'Documents & Print',
    'Start with a slide deck, letterhead or print layout.',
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
  ['Typography', 'foundations/typography/', 'type', 'Articulat CF Space Mono Open Sans licensing fonts'],
  ['Icons & imagery', 'foundations/imagery/', 'icons', 'photos circular check photography illustration'],
  ['Layout & spacing', 'foundations/layout/', 'layout', 'grid dimensions print margins breakpoints radii'],
]
export const tools = [
  ['Core and apps', 'core-and-apps/', 'layers', 'layers override permission app tenant exceptions'],
  ['Applications', 'applications/', 'apps', 'registry technology version Storybook exceptions'],
  ['App patterns', 'portal/', 'layout', 'shell workspace list detail loading empty error tenant Open Sans'],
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
    'Use the logo with the larger hyphen shown on pages 3 and 4 of the NG-SOS manual v2.0. The press kit preserves the original vector paths for the phone, letters and hyphen. Replace older website or slide copies as you update materials. The standalone phone remains an application icon.',
  campaign:
    'NG-SOS brings the caller’s location and live video into the control room so dispatchers can focus on what’s happening at the scene.',
  app: 'Start each application with the app theme. Keep product workflows, components and screen layouts in the application. Check the app’s own Storybook for the current behavior.',
  appSizing:
    'Let the available space and the content determine when to stack a list and its detail. Keep search terms, selection and keyboard focus when switching views. Allow controls to grow with longer labels and larger text.',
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
  type: 'Use Articulat CF Regular (400), Medium (500) and Demi Bold (600). The manual also shows Space Mono in uppercase. It sets no type scale or fallback family.',
  license:
    'Use Articulat CF Regular, Medium and Demi Bold. Each designer needs access through an eligible Adobe Fonts account or a desktop license. For a website use an authorized Adobe embed or a self-hosting web license. Check separate terms for app embedding and unattended document generation. Before releasing artwork, verify all three styles in the export. If a style is missing, label the layout as a draft and identify the substitution. Keep commercial font files out of public repositories and editable downloads. Never extract fonts from a PDF. This guide uses locally available Articulat CF, then Helvetica Neue, Arial and generic sans-serif as proposed fallbacks. Space Mono is available under the SIL Open Font License.',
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
    'The React examples use fictional documents. Product and accessibility review is pending. Never infer operational severity, urgency or incident states from brand colors or these samples.',
}
export const workspaceStates = [
  ['List', 'list', 'Search by title. Announce the result count as the list changes.'],
  ['Detail', 'detail', 'Open a document. Return to its button with the same search and keyboard focus.'],
  ['Loading', 'loading', 'Announce progress and keep the app header in place.'],
  ['Empty', 'empty', 'Show the search term and offer to clear it when nothing matches.'],
  ['Error', 'error', 'Explain what failed and let the reader try again.'],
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
    'Set the override permission in the DTCG source. Cite the manual page or mark the choice Proposed and list current uses. Regenerate all formats. Check the guide, Storybook and validator before release.',
  ],
  [
    'Asset',
    'Record the master, version, checksum, usage terms and written release. Verify transparent exports against both light and dark surfaces. Only then enable the matching press entry.',
  ],
  [
    'Component',
    'Build each control in its application and cover its states in that Storybook. Share generic examples with fictional data here. Check touch, keyboard, screen reader and zoom.',
  ],
  [
    'Template',
    'Update the editable source and its catalogue entry together. Rebuild the preview and agent guidance. For print, attach the supplier specification and proof to the review.',
  ],
]

export const appGuide = {
  start:
    'Identify the application and platform. Read the core guide and the application guide in the owning repository. Check the installed core version and consult that application’s Storybook before editing a screen.',
  authority:
    'The core governs fixed rules. The application guide governs approved overrides and local patterns. Customers can change only tenant roles through application configuration. If either guide is missing or they disagree about a fixed rule, record the question and ask the responsible owner.',
  process:
    'Use the brand theme for publications and the app theme for interfaces. Read roles in components. Keep local tokens under the application namespace. When a second application needs the same meaning, propose a shared role with examples from both teams.',
  review:
    'Validate the application file and each tenant overlay against the pinned core. Compare the same states at desktop and phone widths, including loading, empty and error states. Check contrast, keyboard focus and text scaling. Keep product data and screenshots in the owning repository.',
}
