export const wordTemplate = 'type-examples/NG-SOS.dotx'
export const brandFonts = 'downloads/type-lab/v1/ng-sos-brand-fonts.zip'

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
      ['Brand story', 'brand/', 'story', 'presentation team identity brand NG-SOS overview Příběh značky'],
      ['Team guide', 'team/', 'guide', 'brand guide templates product marks Word team'],
      ['Pravidla česky', 'cs/', 'guide', 'příručka pro tým značka logo barvy pravidla šablony čeština'],
      ['Templates', 'templates/', 'templates', paths[1][4]],
      [
        'Brand in use',
        'media/',
        'media',
        'presentation slides deck film video Reel Reels social media posts carousel chat translation cyclist phone location cyklista poloha přepis MP4 PNG Czech prezentace příspěvky',
      ],
      ['Press kit', 'press/', 'press', paths[2][4]],
    ],
  },
  { group: 'Foundations', items: chapters },
  {
    group: 'App proposals',
    items: [
      ['Core and apps', 'core-and-apps/', 'layers', 'layers tokens overrides permission app tenant exceptions'],
      ['Applications', 'applications/', 'apps', 'registry technology version Storybook exceptions'],
      ['App patterns', 'portal/', 'layout', 'shell workspace list detail loading empty error tenant Open Sans'],
      [
        'Components',
        'components/',
        'components',
        'inputs buttons alerts status badges cards dialogs tables keyboard accessibility',
      ],
    ],
  },
  {
    group: 'Technical',
    items: [
      ['AI Agents', 'agents/', 'agents', paths[3][4]],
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
    'Choose one background for each panel. Fill the entire panel with a solid color or the brand gradient. Do not add a gradient strip to a solid background. The gradient runs from Maroon through Dark Red to Primary Red. The manual also shows it in a short headline. The CSS example uses 90° and evenly spaced stops. Keep body copy solid.',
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
export const productKit = 'downloads/brand/v1/ng-sos-products.zip'
export const standKit = 'downloads/brand/v1/ng-sos-roll-ups.zip'
