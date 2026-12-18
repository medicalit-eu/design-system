# Template review

The seven v1 examples share one fictional conference workshop. Replace the event name, date, time and room before review. The words, CSS, wave illustration and product mockups are new work marked **Proposed**. The wave belongs to this exercise only. It has no role as a logo, icon or product signal. The web page, letterhead, conference display and slide cover can embed unmodified SVG masters cleared for the guide. The app and merchandise use plain credits. No fonts, real contacts, product screenshots, partner artwork, customer material or live records are embedded.

A template selects only a matching variant from the generated press index. The web page uses primary red on white. Print layouts and the slide cover prefer white on a dark or red field and can switch to a white field for the primary master. The templates use plain text if the matching releases are unavailable. Image padding is a generous layout choice for these examples. Recheck the exclusion space against the actual N after any change.

## Evidence and reuse

The short file identifiers below are SHA-256 prefixes for the reviewed copies.

| Source and version | Findings and reusable decisions | Status and release limits |
| --- | --- | --- |
| NG-SOS manual 2.0, April 2026, pp. 6–18, `f67b425bbb90` | Preserve N-based exclusion space. Use the documented palette and type families. A4 takes its top strip and footer structure from p. 17. | **Approved** reference for the rules it states. The mockups are examples. The owner cleared the original manual for this public reference. This does not grant separate font or partner rights. |
| NG-SOS Slides, December 2026 snapshot, Slidev theme 1.0.0 | The theme uses 960 × 540 and centered cover, two-column and closing layouts. The new deck retains these arrangements. Its Helvetica Neue / Arimo typography, separate red palette, italic headings and partner treatments need review against the manual. | **Legacy** visual conventions for this migration. The existing private theme, component code, background, media and decks have no verified public grant. |
| Corresponding PowerPoint template `dc63479c86be` and example `44c39c21d6e6` | The editable masters confirm 16:9 slides and a cover, content and closing sequence. Their paired branding is outside the present scope. | **Legacy** reference. No bundled PowerPoint files or imported objects. |
| Business card PDF pair, 15 September 2026, `5d6935771e20` and `55a52fd677c3` | Two sides, 90 × 50 mm trim and 3 mm bleed by page boxes. Includes Articulat CF Bold in addition to the documented weights. These dimensions apply only to those cards. | **Legacy** print evidence. Exclude all personal details and QR codes. Review extra weight before reuse. |
| Roll-up revision PDFs, 24 September 2026, `bee88642f7b5` and `ef260de2083a` | Both pages measure 850 × 2000 mm with coincident effective trim and bleed boxes. The files include Manrope, annotations and campaign material. Retain the visible dimensions and high headline placement. | **Legacy** proofs. No inferred zero bleed, font substitution, claims, QR codes or partner permission. |
| Roll-up supplier brief, 7 October 2026 | This later job specifies separate mounting extensions, bleed, safe distances and printer-managed conversion. The exact figures are recorded once in the roll-up catalogue entry. | **Legacy** job specification. The visible panel HTML excludes production extensions. Reconfirm the current stand, supplier and profile before press. |
| Web, app, A4, slides, roll-up, mug and T-shirt, v1 | One self-contained HTML per example. A4 uses the standard portrait sheet. Mug and shirt are dimensionless proposals with editable flat SVG artwork. | **Proposed** for brand review. No approved merchandise dieline or evidence of compulsory shirt color. Require a physical sample and signed supplier specifications. |

## Review sequence

1. Verify the selected press release, logo terms, font licenses and fallback stacks. Check the master’s clear space on the final background.
2. Review screen examples with the product and accessibility teams. Confirm the checklist remains an educational exercise with no operational meaning.
3. Review the brief and slide deck with their document owners. Check branded typography and page breaks on the target machines. Keep historical decks intact.
4. Get a fresh roll-up dieline and proof. Obtain separate mug and shirt specifications for placement, print method and minimum reproducible detail. Retire superseded artwork only after approved replacements exist.

## Editing and verification

Edit guidance in `src/templates/index.mjs`, change the relevant renderer in the same directory and rebuild with `npm run generate`. The output under `public/templates/v1/` inlines the generated CSS tokens. The gallery embeds an inert `.preview.html` snapshot from the same source. Choose “Open full preview” to use the controls or download the editable HTML. For a new release, retain prior approved downloads and use a new version path.

Run `npm test -- tests/templates.spec.ts` against the built site. Check the narrow view, keyboard interactions, automated accessibility results and Chromium PDF dimensions. Inspect the printed pages and mockups visually after changing content. The checks cannot certify print color, material behavior, logo clearance after insertion, screen reader usability or permission to distribute.
