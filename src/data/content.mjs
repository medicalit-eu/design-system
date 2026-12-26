export const wordTemplate = 'type-examples/NG-SOS.dotx'
export const brandFonts = 'downloads/type-lab/v1/ng-sos-brand-fonts.zip'

export const productKit = 'downloads/brand/v1/ng-sos-products.zip'
export const standKit = 'downloads/brand/v1/ng-sos-roll-ups.zip'
export const agentWorkflow = [
  'Read the implementation guide first. Identify the output and download the editable source listed for it.',
  'Use the current logo, color and typography rules. Check the source’s usage rights and approval status before reusing examples.',
  'Use the supplied copy and facts. Flag missing specifications or permissions with the owner and mark any provisional choices for review.',
  'Return the editable source, a rendered preview and any checks or decisions still needed.',
]

export const activeFilters =
  'Show the field and full value of every active filter above the results, even when the controls are closed or nothing matches. A count alone cannot tell people what is hidden. Show each selected value separately. Let long names wrap on phones and at 200% zoom. Keep the search term in its field.'
export const filterCheck =
  'Close the filters on a phone. Check that you can read and remove each value and clear all filters without losing your search or sort order.'

export const recipes = [
  {
    title: 'Word document',
    icon: 'word',
    path: 'foundations/typography/#documents',
    description: 'Create a new DOCX from the A4 template and use its built-in Arial styles.',
    check: 'Keep the approved header, footer, page fields and table styles. Check the effective date of the company details and render the document to review line and page breaks.',
    assets: [['Word template · DOTX', wordTemplate], ['Word specification', 'foundations/typography/#documents']],
  },
  {
    title: 'Conference roll-up',
    icon: 'print',
    path: 'templates/roll-up/',
    description: 'Choose the Platform, Location & data or AI support for CPR calls layout.',
    check: 'Use the 850 × 2000 mm visible panel for the supplied example. Confirm the actual stand, trim, safe area, bleed and color profile with the printer. Check the copy and QR code.',
    assets: [['Editable roll-up kit · ZIP', standKit], ['Print instructions', 'templates/v1/roll-up.md'], ['Preview and 1:1 proofs', 'templates/roll-up/']],
  },
  {
    title: 'Slides, video & social',
    icon: 'media',
    path: 'media/',
    description: 'Use the NG-SOS Slides theme and the media examples for framing, captions and export formats.',
    check: 'Use an approved demo or keep the simulation and image credit on the exported asset. Check legibility in the room, on a phone and without sound.',
    assets: [['Media examples', 'media/'], ['Editable media kit · ZIP', 'downloads/media/v1/ng-sos-en.zip']],
  },
  {
    title: 'Public website',
    icon: 'web',
    path: 'design/',
    description: 'Use the brand theme, released artwork and the responsive web example.',
    check: 'Measure logo clear space. Check contrast, keyboard focus, text enlargement and narrow layouts. ' + filterCheck,
    assets: [['Web starter · HTML', 'templates/v1/web.html'], ['Design and development', 'design/'], ['Brand specification', 'team/'], ['Active filters', 'components/#filters']],
  },
  {
    title: 'Application interface',
    icon: 'app',
    path: 'core-and-apps/',
    description: 'Start with the app theme and the application’s own guide. Use a neutral primary action. Reserve red buttons for destructive actions.',
    check: 'Compare the rendered controls with the app appearance sample in light and dark. Verify the pinned version, overrides, interaction states and responsiveness in the owning application’s Storybook. ' + filterCheck,
    assets: [['Core and apps', 'core-and-apps/'], ['Application registry', 'applications/'], ['Application guide template', 'application-guide.md'], ['Active filters', 'components/#filters']],
  },
]

export const chapters = [
  ['Logo', 'foundations/logo/', 'logo', 'clear space backgrounds variants minimum size monochrome'],
  ['Color', 'foundations/color/', 'color', 'palette swatches gradients contrast HEX RGB CMYK'],
  [
    'Typography',
    'foundations/typography/',
    'type',
    'Space Mono Open Sans Arial Microsoft 365 Word template shared documents DOTX A4 Czech fonts licensing download type scale WOFF2 TTF NG-SOS Sans Signal Compact Dispatch Office Logotype lettering glyphs digits diacritics',
  ],
  ['Icons & imagery', 'foundations/imagery/', 'icons', 'photos circular check photography illustration'],
  ['Layout & spacing', 'foundations/layout/', 'layout', 'grid dimensions print margins breakpoints radii'],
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
      ['Brand specifications', 'team/', 'guide', 'brand rules logo gradient measurements Word roll-up team šablona'],
      ['Templates', 'templates/', 'templates', 'A4 roll-up slides mug shirt merchandise'],
      [
        'Brand in use',
        'media/',
        'media',
        'presentation slides deck film video Reel Reels social media posts carousel chat translation cyclist phone location cyklista poloha přepis MP4 PNG Czech prezentace příspěvky',
      ],
      ['Press kit', 'press/', 'press', 'journalist article PNG SVG media download'],
      ['AI Agents', 'agents/', 'agents', 'llms.txt SKILL.md JSON AI agent Codex Claude'],
    ],
  },
  { group: 'Foundations', items: chapters },
  {
    group: 'App proposals',
    items: [
      ['Core and apps', 'core-and-apps/', 'layers', 'layers tokens overrides permission app tenant exceptions'],
      ['Applications', 'applications/', 'apps', 'registry technology version Storybook exceptions'],
      ['App patterns', 'portal/', 'layout', 'shell workspace list detail loading empty error tenant NG-SOS Sans'],
      [
        'Components',
        'components/',
        'components',
        'inputs buttons alerts status badges cards dialogs tables keyboard accessibility active filters chips search filtry',
      ],
    ],
  },
  {
    group: 'Technical',
    items: [
      ['Design tokens', 'tokens/', 'tokens', 'JSON DTCG CSS variables primitives roles'],
      ['Design & Development', 'design/', 'web', 'build website app'],
    ],
  },
  { group: 'About', items: meta },
]
export const brand = {
  source:
    'The April 2026 manual (v2.0) is a historical reference. Press kit v2.2 and this site’s typography guide supersede its logo and type examples. “Approved” means NG-SOS has confirmed a rule. “Proposed” choices await review. “Legacy” material provides historical context.',
  naming:
    'Use NG-SOS in text and ng-sos.com for the website. The registered name supplied for correspondence from 1 January 2027 is NG-SOS, s.r.o. Check the effective date before issuing a document. Keep older company details in the historical manual only.',
  logo: 'Use the complete horizontal NG-SOS logo from the press kit. The phone and lettering form one piece of artwork. Scale it proportionally. Never type the name in place of a logo or reconstruct it from the manual.',
  logoSource:
    'NG-SOS approved the updated logo in press kit v2.2. Both S letters now have the same shape and the signal arcs are separate from the phone. Use these files in place of earlier copies, including the artwork on pages 3 and 4 of manual v2.0. Reserve the standalone phone for app icons and favicons. The primary red on white is the default. The black-only version awaits a physical proof.',
  voice:
    'Describe what NG-SOS adds to an emergency call. Show the caller’s choice, the information the dispatcher receives and what they can ask next. Reserve “Listen first.” for NG-SOS Call Taking and NG-SOS AI. There is no approved platform-wide slogan.',
  campaign:
    'NG-SOS adds phone location, live video, transcription and translation to emergency calls. Dispatchers can check where help is needed and focus on what’s happening.',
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
    'Choose one background for each panel. Fill the entire panel with a solid color or the brand gradient. Do not add a gradient strip to a solid background. The gradient runs from Maroon through Dark Red to Primary Red. The manual also shows it in a short headline. The manual specifies the color order. The CSS angle and stop positions are proposed. Keep body copy solid.',
  type: 'Use NG-SOS Sans for titles and body text. Choose NG-SOS Signal for short headlines at large sizes and NG-SOS Compact for short labels and numerals. Use Space Mono for metadata and code.',
  sharedFiles:
    'Use Arial throughout shared editable Word documents in Microsoft 365. Create team presentations in NG-SOS Slides with NG-SOS Sans, Signal and Compact.',
  wordWorkflow:
    'Use the new NG-SOS, s.r.o. footer from 1 January 2027. Create each document from the same Czech A4 template. Use its built-in Word styles and save your work as a new .docx file.',
  typeTrials:
    'Application typography follows the app theme. NG-SOS Dispatch 0.100 is a legibility study. NG-SOS Office 0.920 is archived design research only. Always use the approved SVG for the logo.',
  license:
    'The NG-SOS font packages include desktop TTF files, web WOFF2 files and a stylesheet. Keep each family’s copyright notice and SIL Open Font License with the files you distribute.',
  icons:
    'The manual shows six circular symbols for messages, a pin, video playback, phone, Red Point and White Point. Both point examples use a check. Extensions may follow the circular style. Pair meaningful icons with text. Hide decorative icons from assistive technology.',
  photos:
    'Choose a quiet image with a clear subject and permission for the intended use. Keep the logo on a solid palette panel. Use synthetic data for screens. Illustrate a fictional call with a diagram or AI-generated image. Keep the simulation and image credit on the exported asset. Use documented, permission-cleared footage for real stories. Omit identifiable records and partner marks unless their use has been cleared.',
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
    'Active filters and search',
    'patterns',
    'Use a removable button for each selection. Name the action, field and value for screen readers. On removal, move focus to a remaining selection or the Filters button. Keep touch targets at least 44 px high.',
  ],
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
    'State the outcome in words. Pair neutral badge text with a distinct icon and a subtle status tint. Reserve interruptive announcements for errors that need attention.',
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
    'Keep the master, version, checksum and usage terms together. Verify transparent exports on both light and dark surfaces before publishing.',
  ],
  [
    'Component',
    'Build each control in its application and cover its states in that Storybook. Share generic examples with fictional data here. Check touch, keyboard, screen reader and zoom.',
  ],
  [
    'Template',
    'Update the editable source and its catalogue entry together. Rebuild the preview and agent guidance. For print, check a physical proof against the supplier’s specifications.',
  ],
]

export const appAppearance = [
  ['Active filters', activeFilters],
  ['Identity and navigation', 'Use app.header behind the white product mark or app title. When the mark sits in a sidebar, limit the red to its identity area. Use app.navigation for the rest. Pair app.selected with a stronger label or a check. Give hover its own quieter app.hover fill.'],
  ['Actions', 'Use app.action with app.on-action for one main decision per task. Use a short verb and object such as Save handover. Keep the Portal slate fill and white label in both modes. Apply app.action-border for the edge and app.action-text to standalone links and active icons. Keep secondary buttons neutral through hover and press. Reserve filled red app.danger buttons for destructive confirmations. Name the consequence and focus Cancel. Keep brand accents out of app controls.'],
  ['Type and icons', 'Use NG-SOS Sans with Czech glyphs and scalable rem sizes. Use regular 400 at 15 px for values and body copy with 1.5 line spacing. Use semibold 600 at 14 px for labels, badges and buttons, 16 px for group titles and 20 px for detail headings. Reserve 13 px for secondary metadata. Use tabular figures for times, IDs and counts. Keep operational readouts at 14 px or larger. Use sentence case and 16–18 px outline icons. Preserve the existing Portal typography until its separate review.'],
  ['Contrast', 'Check the rendered foreground against its actual background in each state. Require 4.5:1 for normal text and 3:1 for essential boundaries, indicators and keyboard focus. The NG-SOS target for badge and alert text on their backgrounds is 7:1. Keep fine decorative rules separate from field boundaries. Do not reduce contrast through opacity.'],
  ['Long shifts', 'Offer independent appearance and density controls. Respect the operator’s choice across tasks and preserve focus and edits. For 12-hour shifts, review populated, busy and error states with dispatchers in daylight and at night. Check glare, fatigue and scan errors on the actual displays. Avoid blinking, repeated color changes and bright full-page transitions.'],
  ['Density', 'Start in compact mode with 34 px minimum heights for pointer controls. Respect any saved choice. Set data-ng-density="regular" on the app root for wider gaps, 38 px fields and 42 px buttons. Keep text, icons and focus rings unchanged. Allow wrapping and growth at 200% zoom. Use at least 44 px for touch targets in both densities.'],
  ['Depth and shape', 'Use app.canvas around work, app.surface-subtle for groups and app.surface for content. Use one fine app.border between rows and app.control for required field edges. Give badges 4 px corners, active segments 5 px, fields and buttons 7 px, cards 10 px, panels 12 px and dialogs 14 px. Keep rows flat. Use a small shadow on a raised segment or card.'],
  ['Forms', 'Group related controls under a legend. Give every field a persistent label and state what is required before entry. On submit, keep the data, focus the first invalid field and describe the correction next to it. Use app.danger-text with app.danger-subtle for errors. Announce success in place. Never use color as the only status cue.'],
  ['Lists and timelines', 'Use a single divider between items. Keep grid lines quiet and numbers aligned. For a time range use a short rounded bar in a subtle status tint with a readable label. Use a neutral marker for today. Keep ordinary categories and project identities separate from warnings.'],
  ['Status badges', 'Keep app.badge-text neutral and pair each state with a distinct icon and a low-saturation fill. Use an eye on app.badge-info for In review, a clock on app.badge-warning for Due today, a check on app.badge-success for Approved and a warning triangle on app.badge-danger for Overdue. Give a missed deadline a stronger edge. Use app.surface-subtle for Draft and ordinary dates.'],
  ['Feedback and focus', 'Use a passive badge for a missed deadline. Keep interruptive alerts for problems that require immediate attention. Keep identity colors stable per person. Use app.focus at full opacity on work surfaces and app.on-header within the header. Check hover, press, focus, busy, disabled and invalid states.'],
  ['Frameworks', 'Map roles at the theme boundary. In Tailwind v4 use the shadcn adapter after app.css. Use bg-header only for the identity area and bg-sidebar for navigation. Use rounded-lg for buttons, rounded-field for inputs, rounded-xl for cards and rounded-3xl for dialogs. Keep vendor files intact and check computed styles for overrides.'],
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
