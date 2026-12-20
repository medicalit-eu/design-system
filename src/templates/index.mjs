// Display, agent guidance and the instructions inside each editable file use this catalogue.
// width and height describe the preview canvas in CSS pixels. See format for physical sizes.
export const templates = [
  {
    id: 'web',
    masters: ['primary-on-light'],
    title: 'Web page',
    summary: 'A responsive demo page about caller location, live video and sharing data with dispatchers.',
    format: 'Responsive HTML',
    width: 1200,
    height: 760,
    logo: 'Use the full-color horizontal master in the white header. Keep the N-based clear space when scaling it for mobile.',
    typography:
      'Set a short NG-SOS Signal 600 headline on the dark end of the gradient. Use NG-SOS Sans 400 for body text and NG-SOS Compact for section numbers.',
    spacing:
      'Align the logo, headline and section text. Stack the expandable topics below the introduction on small screens.',
    exportGuide:
      'Replace the sample event details. Check each expandable topic with Tab and Enter, then test at 320 px and at 200% zoom. Serve as a static page.',
  },
  {
    id: 'app',
    masters: [],
    title: 'App screen',
    summary:
      'A Portal training archive with a scrollable incident list, a large map and read-only details for closed incidents.',
    format: 'Responsive HTML',
    width: 1280,
    height: 720,
    logo: 'Keep the white phone icon beside the NG-SOS Portal name in the red navigation bar. Reserve the standalone phone for application icons.',
    typography:
      'Use Open Sans at 400 and 600. Keep labels and supporting text at 13 px. Let long names and locations wrap when users zoom in.',
    spacing:
      'Allow 500 px including padding for the list and give the map the remaining width. Below 992 px, open filters in a dialog and use bottom tabs in the incident detail.',
    exportGuide:
      'Edit the JSON in the script with id="sample-exercises" using fictional records only. Reopen the file with JavaScript enabled. Open a record from the list, then from a map pin. Check that the archive restores filters, scroll position and keyboard focus on return.',
  },
  {
    id: 'a4',
    masters: ['white-on-dark', 'primary-on-light'],
    title: 'A4 document',
    summary: 'A one-page demo brief with a letterhead and a timed agenda for a simulated call.',
    format: '210 × 297 mm · portrait',
    width: 840,
    height: 1188,
    logo: 'The header follows the letterhead on manual p. 17. Use the white variant on red or the primary master on a white header.',
    typography:
      'Use NG-SOS Signal 600 for the headline, NG-SOS Sans 600 for section headings and 400 for paragraphs. Set times in NG-SOS Compact.',
    spacing:
      'Align body and footer to the same inset. Keep the header clear of the body and leave room for the logo’s N on each side.',
    exportGuide:
      'Print at A4, 100%, with background graphics on and browser headers off. Verify one page in the PDF. Ask the printer for bleed, safe area and color profile.',
  },
  {
    id: 'slides',
    masters: ['white-on-dark', 'primary-on-light'],
    title: 'Slide deck',
    summary:
      'Follow one call across seven slides, from a question about an entrance to the dispatcher’s map and video.',
    format: '16:9 · HTML slides',
    width: 960,
    height: 540,
    logo: 'Use the white variant on a dark cover or the primary master on white. Keep other organizations’ marks out unless cleared.',
    typography:
      'Use NG-SOS Signal 600 for the opening headline and NG-SOS Sans 400 for explanations. Keep each slide to one point.',
    spacing:
      'Align the speaker label and headline. Keep the caller’s face and the landmark clear of type. Use a single view per step until the map and video come together.',
    exportGuide:
      'Use the arrow keys or on-screen controls. Print to PDF with backgrounds on and browser headers off. Verify all seven slides at 16:9. Use Arial for shared Microsoft 365 slide files.',
  },
  {
    id: 'roll-up',
    masters: ['white-on-dark', 'primary-on-light'],
    title: 'Roll-up',
    summary:
      'The Platform roll-up from Benešov, with the original Czech copy, updated NG-SOS logo, type and colors. Switch to English for a translation.',
    format: '850 × 2000 mm · visible panel',
    width: 850,
    height: 2000,
    logo: 'Run the brand gradient across the full width of the visible panel. Place the complete white NG-SOS mark at the dark end with at least one N of clear space. Záchranka and Vodafone Foundation are cleared for this Platform example only. Remove their marks from new work unless separately authorized.',
    typography:
      'Use NG-SOS Signal 600 for the headline and NG-SOS Sans 400, 500 and 600 for the supporting copy. Check the exported font names before releasing the file. Check both languages at full size and viewing distance after any font change.',
    spacing:
      'Use the 60 mm side margins of this example. Keep all text, logos and QR codes at least 50 mm from the visible top and bottom and 15 mm from either side. Extend backgrounds only into the rail, cassette and bleed.',
    exportGuide:
      'For this stand, add 15 mm above the visible panel and 150 mm below it for the cassette. Trim is 850 × 2165 mm. Bleed of 5 mm on all sides gives 860 × 2175 mm. Use the 880 × 2195 mm sheet for a 1:1 RGB proof. Browser printing alone omits the crop marks and PDF trim and bleed boxes. Add them when exporting edited artwork. Confirm the stand, safe zone, color profile and conversion with the printer before production.',
  },
  {
    id: 'mug',
    masters: ['primary-on-light'],
    title: 'Mug',
    summary:
      'White ceramic with a red interior, the complete NG-SOS logo on the front and “Listen first.” on the reverse.',
    format: 'HTML + inline SVG',
    width: 1000,
    height: 800,
    logo: 'Center the primary red master on the white face. Retain the supplied proportions and check visibility around the curve.',
    typography:
      'Set the reverse in NG-SOS Signal 600 with the brand gradient. Check the actual typeface and color transition on ceramic.',
    spacing:
      'Keep the N-based clear space on the visible face. Confirm the handle position and printable area for both sides.',
    exportGuide:
      'Select Flat artwork, then Save SVG. Select Show reverse and save the other side. Place both files on the supplier’s dieline. Confirm wrap, bleed, safe area, ink limits and glaze color on a physical sample.',
  },
  {
    id: 't-shirt',
    masters: ['primary-on-light'],
    title: 'T-shirt',
    summary:
      'A white crew neck with a red chest logo, matching neck tape and “Listen first.” across the back.',
    format: 'HTML + inline SVG',
    width: 1000,
    height: 800,
    logo: 'Center the complete primary red logo on the white chest. Red shirts are a historical example. Confirm the chosen fabric before selecting the logo variant.',
    typography:
      'Use NG-SOS Signal 600 for the gradient line on the back. Check the print method can reproduce the gradient before ordering.',
    spacing:
      'Keep the logo clear of the collar and seams. Check the N-based margins and placement on the smallest and largest sizes.',
    exportGuide:
      'Choose Flat artwork and Save SVG for the chest. Select Show reverse and save the back separately. Confirm placement, ink separations, fabric color and the red neck tape with the supplier. Approve a physical sample.',
  },
].map((template) => ({
  status: 'Proposed',
  masters: [],
  ...template,
  aspect: `${template.width} / ${template.height}`,
  file: `templates/v1/${template.id}.html`,
}))
