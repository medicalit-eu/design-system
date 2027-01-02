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
  'Show the field and full value of every active filter above the results, even when the controls are closed or nothing matches. A count alone cannot tell people what is hidden. Show each selected value as its own removable chip in one line that is always there, also with no filter. The line keeps its height and scrolls sideways when the values do not fit, so the results never move. Keep the search term in its field.'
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
    check: 'Compare the rendered controls with the app appearance sample in light and dark. Verify the pinned version, overrides, interaction states and responsiveness in the owning application’s Storybook. On a phone check that no text and no control lies under the camera or the home indicator. ' + filterCheck,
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
    'NG-SOS approved the updated logo in press kit v2.2. Both S letters now have the same shape and the signal arcs are separate from the phone. Use these files in place of earlier copies, including the artwork on pages 3 and 4 of manual v2.0. Reserve the standalone phone for app icons and favicons. On brand red use the white phone. The primary red on white is the default. The black-only version awaits a physical proof.',
  voice:
    'Describe what NG-SOS adds to an emergency call. Show the caller’s choice, the information the dispatcher receives and what they can ask next. Reserve “Listen first.” for NG-SOS Call Taking and NG-SOS AI. There is no approved platform-wide slogan.',
  campaign:
    'NG-SOS adds phone location, live video, transcription and translation to emergency calls. Dispatchers can check where help is needed and focus on what’s happening.',
  app: 'Start each application with the app theme. Keep product workflows, components and screen layouts in the application. Check the app’s own Storybook for the current behavior.',
  appSizing:
    'Let the available space and the content determine when to stack a list and its detail. Keep search terms, selection and keyboard focus when switching views. Allow controls to grow with longer labels and larger text.',
  clear:
    'Measure the N in the master at its final size. Leave at least one N width on each side and one N height above and below. Keep text, images and the edge of the finished piece outside that zone.',
  clearProduct:
    'A product logo keeps the same space. Measure the N in NG-SOS and start the right side at the end of the product name. The product set and the generator export files that already include the space.',
  minimum:
    'The manual specifies no minimum size. Check readability at the final size on the intended screen or a physical proof. Request a smaller approved variant if necessary. Use the plain name NG-SOS until a suitable master is available.',
  avoid: [
    'Do not recolor the artwork or add an outline.',
    'Keep the parts together in their original positions and proportions.',
    'Do not stretch, rotate or crop the lockup.',
    'Avoid busy images and backgrounds outside the defined palette.',
    'Do not put the red logo or phone on a white tile within a red or dark area. Place the white version directly on the color.',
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
  ['Identity and navigation', 'Use app.header behind the white product mark or app title. Place the mark directly on the red, without a white tile. When the mark sits in a sidebar, limit the red to its identity area. Use app.navigation for the rest. Choose between the top menu and the side menu as described under App shell. Pair app.selected with a stronger label or a check. Give hover its own quieter app.hover fill.'],
  ['Actions', 'Use app.action with app.on-action for the main decision of a task. Lead people to one. Two equally strong buttons are right only when both choices are about equally likely, such as Add to backlog and Plan on the board. Put the main action last on the right, with the other buttons to its left. On a phone it fills the width at the bottom. Use a short verb and object such as Save handover. Keep the Portal slate fill and white label in both modes. Apply app.action-border for the edge and app.action-text to standalone links and active icons. Keep secondary buttons neutral through hover and press. What takes something away is a deferred action without a question, as described under Deferred actions. Keep a filled red app.danger button for a dialog that still has to ask before a loss, such as signing out with a text that cannot be saved. Name the consequence there and focus Cancel. Keep brand accents out of app controls.'],
  ['Type and icons', 'Use NG-SOS Sans with Czech glyphs and scalable rem sizes. Use regular 400 at 15 px for values and body copy with 1.5 line spacing. Use semibold 600 at 14 px for labels, badges and buttons, 16 px for group titles and 20 px for detail headings. No text is smaller than 14 px. On a phone the smallest text is 16 px, because iOS zooms into a field with a smaller one and breaks the layout. app.css does both. Use tabular figures for times, IDs and counts. Use sentence case. Icons are outlines of 16–18 px with a stroke of 1.8. Preserve the existing Portal typography until its separate review.'],
  ['Contrast', 'Check the rendered foreground against its actual background in each state. Require 4.5:1 for normal text and 3:1 for essential boundaries, indicators and keyboard focus. The NG-SOS target for badge and alert text on their backgrounds is 7:1. Keep fine decorative rules separate from field boundaries. Do not reduce contrast through opacity.'],
  ['Long shifts', 'Offer independent appearance and density controls. Respect the operator’s choice across tasks and preserve focus and edits. For 12-hour shifts, review populated, busy and error states with dispatchers in daylight and at night. Check glare, fatigue and scan errors on the actual displays. Avoid blinking, repeated color changes and bright full-page transitions.'],
  ['Density', 'Start in compact mode with 34 px minimum heights for pointer controls. Respect any saved choice. Set data-ng-density="regular" on the app root for clearly wider gaps and 42 px fields and buttons. A field and a button in one row always have the same height. Every gap grows, not only the heights: 10 px between related items, 14 px inside a card, 20 px between groups and 28 px between sections. The base step grows from 4 to 5 px, which a framework such as Tailwind turns into all of its margins and paddings. Keep text, icons and focus rings unchanged. Allow wrapping and growth at 200% zoom. Use at least 44 px for touch targets in both densities.'],
  ['Depth and shape', 'Use app.canvas around work, app.surface-subtle for groups and app.surface for content. Use one fine app.border between rows and app.control for required field edges. Give badges 4 px corners, active segments 5 px, fields and buttons 7 px, cards 10 px, panels 12 px and dialogs 14 px. Keep rows flat. Use a small shadow on a raised segment or card.'],
  ['Forms', 'Group related controls under a legend. Give every field a persistent label. Mark each required field with a red asterisk behind its label before anybody types, and set required or aria-required on the control. A search field is the exception to the visible label: a magnifier and a placeholder that says what can be searched, such as Title, description or number, are clearer than the word Search. Keep its accessible name. On submit, keep the data, focus the first invalid field and describe the correction in the line of its label. That line has a constant height, so the form does not move. Write the label and the message so short that both fit beside each other at a width of 360 px, the message in 34 characters at most. Help stays below the field all the time or is not there at all. Use app.danger-text with app.danger-subtle for errors. Announce success in place. Never use color as the only status cue.'],
  ['Lists and timelines', 'Use a single divider between items. Keep grid lines quiet and numbers aligned. For a time range use a short rounded bar in a subtle status tint with a readable label. Use a neutral marker for today. Keep ordinary categories and project identities separate from warnings.'],
  ['Status badges', 'Keep app.badge-text neutral and pair each state with a distinct icon and a low-saturation fill. Use an eye on app.badge-info for In review, a clock on app.badge-warning for Due today, a check on app.badge-success for Approved and a warning triangle on app.badge-danger for Overdue. Give a missed deadline a stronger edge. Use app.surface-subtle for Draft and ordinary dates.'],
  ['Feedback and focus', 'Use a passive badge for a missed deadline. Keep interruptive alerts for problems that require immediate attention. Show a person with the profile photo from Microsoft Teams in a circle of 28 or 36 px. On a phone the small one has 32 px, twice the size of its letters. Without a photo use initials on a color that stays the same for that person. The circle keeps its size while the photo loads. A choice of one person is a single control with the photo inside, or with an empty circle until somebody is chosen. A click anywhere on it opens the list, on the photo too, and everybody in the list has a photo. A native select can hold only text, so a photo beside it looks like a part of the field and does nothing. Use a button that opens a list with a search, on a phone in a sheet. Leave out the circle where the name would be cut. Use app.focus at full opacity on work surfaces and app.on-header within the header. Check hover, press, focus, busy, disabled and invalid states.'],
  ['Frameworks', 'Map roles at the theme boundary. In Tailwind v4 use the shadcn adapter after app.css. Use bg-header only for the identity area and, on a phone, on-header for the bar of an open record or form. Use bg-sidebar for navigation. Use rounded-lg for buttons, rounded-field for inputs, rounded-xl for cards and rounded-3xl for dialogs. Keep vendor files intact and check computed styles for overrides.'],
]

/** How a screen leads people, for every application. */
export const appFlow = [
  ['App shell', 'Two menus are approved. Use a top menu for an application with a few areas and a wide working surface, such as the Portal with its map. Use a side menu for many areas or long lists, such as Nexus and administration. In both, the red holds only the mark and in the top menu the areas beside it. Mark the current area with app.selected and a semibold label. On a phone either menu becomes one bar with the mark, a menu button and at most two actions. An open record puts its own bar there. Global create actions sit at the top of the side menu or at the right end of the top menu.'],
  ['Stable layout', 'Nothing on the page may move because somebody chose, typed, saved or loaded something. Every message has its place before it exists: an error and a state in the line of the label, a problem of the server beside the main button, counts and chips in a line that is always there. A problem with a long list or board lies over its lower edge and stays on the screen however far the page is scrolled. Show gray shapes in the size of the content while it loads and keep the last results until new ones come. Only what a person asked to open may push content, and only below that place. A long word or address stays inside its field and never makes a form wider than the screen. A bar that stays at the bottom lies above everything that scrolls below it, also in a window only 375 px high. A new row stays at the end of its list until somebody searches, filters or sorts. A semibold text is wider than a regular one. Mark a chosen option by its surface, edge and color when others stand beside it, or keep the width of the semibold label free all the time, as in the menus. Preload both font files in the head of the page. Otherwise the browser asks for them only after it has drawn the text, which then moves. Measure it: getBoundingClientRect of all controls stays the same before and after each choice, error and loading.'],
  ['One decision, one control', 'Put what people decide at once into a single control. No choice brings up another field below it. The closed control has one constant line that says the whole decision, such as Summer programme, 28 Jun. A long name is cut, the date never. It opens a popover, or a sheet on a phone, with all ways to answer side by side. In a panel with one answer a complete choice counts however the panel closes. Only Escape discards it. If it did not count, a click on the main button beside the open panel would send the old value without a word. In a panel with several fields every entry counts at once, so Done and Escape only close it. The closed control sums them up. If something is missing, it says what and the form cannot be sent. If the parts are separate decisions, show all of them from the beginning. What does not apply now keeps its place, disabled and with the reason.'],
  ['Dates', 'Use one calendar for a day, a range and a deadline. It keeps its size in every month and shows six weeks from Monday. Let people type the date in the panel too. The year and the dots are optional. A written day counts as soon as people go on elsewhere, and a text that is no day changes nothing. When Enter or a button confirms a date that cannot be read, keep the panel open and say how to write it. Mark the days on which something happens: a release with a dot and a red figure, a period with a line, a weekend or a holiday with a gray shade. Say what it is in the accessible name, in a tooltip and in a legend below. Put frequent answers beside the calendar, so that they take one click. A click on a day sets that day. A click on a release sets the release, so the deadline moves with it. On a phone the calendar opens in a sheet without the keyboard and its days have 44 px. The sample is Patterns/Flow in Storybook. The look for shadcn/ui is in shadcn-components.css.'],
  ['Headings', 'The heading of a form says what will be created or changed and from what, for example New task from intake item Print the overview. Link the source. Put the context that can be changed, such as the project, into a dropdown in the heading. Choosing another value starts the move. Do not add a separate Move button.'],
  ['Words', 'Leave out every sentence that people do not need for the next step. Do not explain that something has been saved, what a form is for or what happens if nothing is done. If a label needs a sentence, rename the label. Keep help for a rule that people cannot guess and for a consequence that cannot be undone. A constant hint about the format, such as for example 5d 4h, is not needed either. Accept every usual way to write the value and say how to write it only when it cannot be read.'],
  ['Order of a form', 'Order the fields by how often people fill them in. Rare and automatic things, such as a link to an existing conversation, go to the end as a plain field. A button that belongs to a field stands in the same row as the field. In a form never hide a single field behind a button. Two short fields stand beside each other. Do not leave a hole beside one of them. Move a related field there or let the field take the whole width. For the same reason a list has a column for pictures only when at least one row has a picture.'],
  ['Direct actions', 'Show the most frequent next step as a button on the detail and in the row. Keep rare steps, such as linking another record, archiving or cancelling, in one menu with three dots in the bar of the record. The page then shows only what people came for. An action that is not possible now stays in the menu with its reason. What takes something away waits a few seconds, as described under Deferred actions, and the same place in the menu takes it back. A menu with a single likely choice should have been a button.'],
  ['Deferred actions', 'Do not ask whether people are sure. The question slows everybody down and nobody reads it. Whatever takes something away happens a few seconds after the press, and until then nothing has happened. This applies to removing, deleting, archiving, cancelling and throwing away what somebody has written. From the press on strike the name through in its place, also in the list or on the board behind an open detail. Its button becomes Undo in the same place, so nothing moves. A notice at the lower edge says what will happen to what, such as Related task Print the overview will be removed. It names a consequence that people could miss and a ring counts the seconds down. Undo stands there as a word, a check does it at once and Ctrl+Z takes the last one back. Give people 6 seconds, or 10 seconds and a red edge when nobody can return it. The time stops while the pointer or the focus is at a notice. At most three actions wait, and a fourth one does the oldest. When the time is over, the item fades and closes its place within 200 ms. With reduced motion it goes at once. The time runs on while people open other pages of the application. Do everything that waits when the page is hidden or closed and before signing out. If the action fails, the item comes back and the notice says why. A dialog stays where people have to answer something, such as a reason, a date or a choice, and where they leave with a text that cannot be saved. Removing a filter or a name from a field is an edit and happens at once. The sample is Patterns/Deferred actions in Storybook.'],
  ['Bar of a record', 'A detail has a bar that stays in sight while the page scrolls. People always know where they are and have the actions at hand. It starts with the number or the kind of the record. The title joins it as soon as it has scrolled away. Whatever gets the focus has to scroll below the bar, so give the place that scrolls a scroll-padding-top as high as everything that covers its upper edge. Copying the link and the menu with the other actions are at the end. When an action of the menu fails, its reason opens right below the bar, so it moves nothing. Keep the bar above whatever else stays in sight there, such as a line with the state of saving, or that line covers the reason. On a phone an open record and a form cover the whole display, and their bar takes the place and the red color of the app header: the button for closing at the left, then the name and the actions. Leave out the navigation of the application and of the administration there. A record that opened on a page of its own has nothing to close, so its bar starts with a link to its list. Write its name out, because an arrow alone does not say where it leads.'],
  ['Order of a detail', 'Start with what people open the record for: the title, the state and the main action. All short values follow as one group, such as the responsible person, the deadline, the customers, an estimate and money. Values that people compare, such as an estimate and the budget that pays for it, share one row. On a wide screen the group stands beside the text. The text, the parts of the work and the attachments come next, and links to other records and the history are last. Leave out every section that has nothing in it. Its first item comes from the menu. When a section leaves with its last item, move the keyboard focus to the heading above it.'],
  ['Actions of a section', 'Put what people do with a section, such as Add attachment, in line with its heading at the right edge, as a button with an outline. People find it at the same place in every section, however long its content is. Only one button stands there. Rare actions go to a menu with three dots behind it. The line has the height of its buttons before they load, so nothing moves. If the action fails, the reason opens right below the line. A button that reacts to one sentence or row, such as Try again, stays beside it.'],
  ['Pictures of a record', 'Show photos and screenshots at once as a gallery above the other attachments. People see what is on them without opening anything, which a file name cannot tell. Show a single picture large and whole. Make more of them square tiles of one size, two beside each other on a phone. Give every place its size before the picture loads, so nothing moves. A press opens the whole picture in a dialog that covers the display of a phone. It has the name, the size, the author and a button for the download, and arrows, the arrow keys and a swipe lead to the next one. The arrows stay in their place from picture to picture. Put the menu of a picture in the corner of its tile on a solid surface, because any color can be under it. Documents and recordings stay in the list with names.'],
  ['Editing a text', 'A click into the text starts the writing in the same place. Do not add a visible button for it. Links and pictures in the text keep their own purpose, and so does selecting a part of it. Give the keyboard a button that appears with the focus.'],
  ['Rare changes', 'A form that people need only sometimes, such as reported time, a split of costs or another amount, opens in a dialog. The page shows only the present value, in a button that looks like the fields around it. Closing it with an unsaved text drops the text as a deferred action, so people can have it back. If it keeps the text instead, it closes at once and the field says that something waits.'],
  ['Edges of the display', 'An application on the home screen of a phone covers the whole display, also below the camera, the round corners and the home indicator. Set viewport-fit=cover in the viewport meta element. Without it the browser says that there are no edges. Let a surface reach to the edge, such as the red bar, a sheet or a bar at the bottom, and keep only its content away with env(safe-area-inset-*). Do it on all four sides, because a phone turned to its side has the camera at the left or at the right. It applies to bars, sheets, dialogs over the whole display, menus, notices and the end of a page. A padding is the larger one of the usual space and the edge. What floats keeps its usual distance from the edge. shadcn-components.css does it for sheets, and at the lower edge for popovers and menus, and has utilities such as pt-safe-4 and pb-safe-4 for the rest. Test it with simulated edges in both orientations, for example 59 px above and 34 px below, and look at a real phone.'],
  ['Add in place', 'Put a plus with the name of the thing at the end of the column, group or list where it will appear. It opens a small form right there, takes over the state, project and person of that place, and Enter saves and offers the next one.'],
  ['Filters', 'Keep search, people and the few filters that the view needs in one row above the results. Each filter is a button that opens a list with checkboxes and accepts several values. The list has its own search from eight values up. Changes apply at once and the list stays open. People are a row of overlapping photos. One click switches a person on or off. A selected photo has a ring. The rest hides behind +3. Clear filters always has its place and looks like a button, even when it is technically a link. On a phone the filters open from one button in a sheet.'],
  ['Copying a link', 'Offer it on the detail of a record, where people send it to somebody. An installed app has no address bar, so the button has to be there. Leave it out of lists and overviews.'],
  ['Drag and drop', 'Drag only over a short distance to a target that is in sight, such as the next column or another position in the list. The drop finishes the action. If it still needs an answer, use a button with a popover instead. Offer the same action without dragging.'],
  ['Related records', 'When a decision creates another record, show that record with its state where the decision was made, in the list as well as on the detail.'],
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
