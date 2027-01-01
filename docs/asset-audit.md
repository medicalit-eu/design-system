# Asset register and migration

**Decision of 19 December 2026.** NG-SOS approved the refined horizontal mark for public use. It replaces the version from the April 2026 manual and the earlier website artwork. Use the complete horizontal logo in the [press kit](../assets/press/manifest.json). Follow the manual for placement, clear space and color. The [site typography guide](https://design.ng-sos.dev/foundations/typography/) supersedes the manual’s type examples. Keep the separate phone symbol in its existing application and favicon role.

**Approved** covers rules from the manual and decisions confirmed by NG-SOS. **Proposed** identifies implementation choices awaiting review. **Legacy** identifies earlier material kept for context. Approval applies to the recorded use of each asset.

## Current release

The owner cleared the three SVGs, transparent PNG exports and ZIP for NG-SOS materials and editorial coverage of NG-SOS. Preserve the supplied colors, proportions and clear space. The [manifest](../assets/press/manifest.json) records the release terms and SHA-256 of each original file.

| File | Approved use | Evidence |
| --- | --- | --- |
| [Primary red](../assets/press/ng-sos-primary-on-light.svg) | Articles and general use on white | Approved v2.2 artwork, Primary Red from p. 9 |
| [White](../assets/press/ng-sos-white-on-dark.svg) | Dark or brand red backgrounds | Approved v2.2 artwork, White from p. 10 |
| [Dark](../assets/press/ng-sos-dark-on-light.svg) | Single-color layouts on white | Approved v2.2 artwork, Text Primary from p. 10 |
| [Original Czech manual](../assets/press/ng-sos-manual-v2.0.pdf) | Historical reference, v2.0, April 2026, 19 pages | Designed by NG-SOS. The unchanged PDF retains its historical X Production imprint. |
| [White application icon](../public/app-icon-white.svg) | Directly on the red header of an app | The favicon with its eight paths in white, as in the Portal |
| [Application icon](../public/favicon.svg) | Favicon only in this guide | Exact copy of the [documentation favicon](https://ng-sos.dev/img/favicon.svg) |

The filename `dark-on-light` denotes Text Primary. For a black-only print job, request a proof before conversion. The kit contains no black master. NG-SOS designated [info@ng-sos.com](mailto:info@ng-sos.com) for press inquiries. The press release excludes partner marks, photos, testimonials, personal contact details outside the original document and any standalone font files from the PDF. No approved press boilerplate was supplied.

## Master comparison

### Horizontal logo

Kit v2.2 uses one approved set of 14 vector paths for all three colors. The phone frame and inner details retain the original perspective. Each signal arc clears the frame. The two S outlines match, the O has stronger sides and the N and hyphen share an 11.5° slant. Replace the whole horizontal mark when updating layouts.

The viewBox is 116 × 30 units. The N measures 15.35572 × 15.56 and the hyphen measures 7.12 × 3.04. Each S measures 12.38 × 16. The [release test](../scripts/press-release.test.mjs) verifies the approved paths, transparency around the phone, hyphen and archive content.

Kit v2.1 used the larger hyphen from pages 3 and 4 of manual v2.0. Those pages, earlier website artwork and older slide exports are legacy references. The original PDF is unchanged.

### Application symbol

The [documentation header](https://ng-sos.dev/) and Portal use the same eight phone paths. The [documentation logo](https://ng-sos.dev/img/logo.svg) matches its source file byte for byte. Its red phone is on a transparent ground. The Portal version reverses the phone to white on opaque red. Both use the existing product red `#D82F36` and 48 × 40 frames. The phone extends slightly below those frames. The 48 × 48 documentation favicon fits the full phone and preserves those eight paths. Its SHA-256 starts with `5ba8a5557116`.

The icon is a documented product exception. The app example places the white version directly on the red header next to the application name, as the Portal does. Never put the red phone on a white tile within a red area. Keep the sample tenant theme separate from the manual palette. Use the full released logo for editorial and brand applications. The phone is excluded from the press ZIP.

## Source register

| Source and version | Status | Finding and publication decision |
| --- | --- | --- |
| Manual pages 3–7 | Legacy artwork and approved placement rules | Keep the symbol on the left. Leave one N width on each side and one N height above and below, measured in the final master. Page 5 is a construction diagram. Page 7 prohibits alterations. No numeric minimum is specified. |
| Manual pages 9–13 | Approved colors and historical type examples | Ten named colors with HEX and CMYK values, a three-color gradient and a gradient heading. RGB is calculated from HEX. Follow the current site type scale and retain Space Mono for metadata. No stop positions or print profile are specified. |
| Manual pages 15–18 | Approved examples | Six circular icons with scope for additions, a business card, letterhead and email. No separate icon set or editable production files are supplied. Confirm the registered name for the issue date before preparing official correspondence. |
| Communications library red, white and black SVG/PNG pairs, revision 1.0, 10 September 2025 | Legacy | The 161.3 × 41.2 files have a thinner hyphen and a different red. Exclude all three pairs. |
| WebApp, Identity and Admin snapshot, 16 November 2026, and historical archive, September 2024 | Legacy | Older artwork omits the hyphen or adds a product label. Keep these versions out of new materials. |
| Print examples and presentation sources, 2026 | Legacy references and Proposed templates | See the [template review](templates-audit.md). The owner cleared the Záchranka and Vodafone Foundation marks on 18 December 2026 for the adapted Platform roll-up only. Original presentations, photographs and print files remain private. |
| Portal, December 2026 review, and guide v0.3.0 | Existing product conventions and Proposed examples | See the [product review](product-audit.md). Preserve compact working layouts, tenant settings and operational behavior. Private UI code, case data and domain-specific illustrations remain outside this distribution. |

### Fonts and utility icons

- **Design System typography.** The [brand kit](https://design.ng-sos.dev/downloads/type-lab/v1/ng-sos-brand-fonts.zip) contains 30 styles across NG-SOS Sans and Signal 0.911 and Compact 0.921, derived from Manrope. Use Sans for titles and body text, Signal for short, large headlines and Compact for short labels and numerals. Preserve the SIL Open Font License 1.1 and each family’s credits when distributing the desktop or web files.
- **Compact 0.921.** The round O and o carry through to accented forms. The oval zero has a clear centre. The one, capital I and lowercase l have plain stems. Digits have equal advance widths. The I and l now share the advance of i, and the kerning before ř in Tř leaves room for the caron. The proportional faces also restore space in .1. The source in `assets/type-lab-source/manrope/` is the original Manrope 4.505 variable font with its OFL notice. The site distributes only the derived NG-SOS styles from `assets/type-lab/compact/`. With Python 3.12, fontTools 4.69.1 and Brotli 1.2.1, run `python scripts/compact.py --check` to verify a clean build. To regenerate, run `python scripts/compact.py` and `python scripts/letterforms.py` before rebuilding the site, media and roll-up proofs. Keep the revision in `src/data/type-versions.mjs` aligned with the font version.
- **Licensed packages.** The guide uses Space Mono for metadata and code. The Portal examples retain Open Sans. Both Fontsource 5.3.1 packages carry the SIL Open Font License 1.1. Preserve their copyright and license notices, copied by the build to `licenses/space-mono.txt` and `licenses/open-sans.txt`.
- **Shared documents.** Use [NG-SOS.dotx](https://design.ng-sos.dev/type-examples/NG-SOS.dotx) for every Word document. The Czech A4 template uses native Word styles in Arial throughout. Save a new document for each project and keep the original template unchanged. Use the new footer from 1 January 2027. The team creates decks in NG-SOS Slides.
- **Research archive.** NG-SOS Dispatch 0.100 adapts Open Sans for a legibility study. NG-SOS Office 0.920 is archived research on letter widths based on Liberation Sans. The [full archive](https://design.ng-sos.dev/downloads/type-lab/v1/ng-sos-type-lab.zip) adds these studies to the three site families. It excludes Arial and NG-SOS Logotype.
- **Product marks.** AI, Portal and Admin have a separate set of red and white SVGs. Both gaps measure 6.60 on a base width of 116. The press kit contains only the base logo.
- **Proposed utility icons.** Lucide Astro and Lucide React 1.94.0 supply interface icons. Keep their ISC and Feather MIT notices in `licenses/lucide.txt`. The manual’s own icon drawings remain distinct.

## Release a verified file

1. Confirm the exact source, applicable backgrounds, editorial terms and permission for publishing in Git, web distribution, PNG export and ZIP packaging. Verify the original manual separately. Record the decision privately. Keep pending material outside Git history.
2. Compare the artwork to the approved paths and its placement to manual pages 3–7. Inspect metadata and verify the SHA-256 against the approved bytes. Place only released files next to `assets/press/manifest.json`. Use `ng-sos-<id>.svg` for the appropriate variant and `ng-sos-manual-v2.0.pdf` for this edition.
3. Set `sha256` to the lowercase hex digest. Set `clearance.status` to `Approved`, record a public-safe `reference` and the owner’s `terms`, and set `publicRedistribution` to true. SVGs also require `pngExport` to be true. Have a reviewer verify the underlying permission. Keep private links and correspondence out of the manifest.
4. Run `npm run generate` and `node --test scripts/press*.test.mjs` with the project Node version. Build with the target `SITE_URL`. Kit `downloads/press/v2.2/` includes a ZIP with three SVGs, three transparent 1600 × 414 px PNGs and a usage README. The unchanged manual stays at its v2.0 URL. Earlier v2.0 and v2.1 logo and ZIP links also serve the current files so saved links cannot distribute retired artwork.
5. Check every download, its terms and its checksum on the target host. Compare PNG and SVG at several sizes over white, red and dark surfaces. Confirm alpha, clear bounds, print suitability, filenames and keyboard access. Record releases or withdrawals in the changelog. For withdrawal, remove the source from the current revision, set clearance back to null and run `npm run generate` to refresh template embeds, guides and the kit together. Rebuild and redeploy. Previously distributed copies and history require separate review.

## Migration order

1. Direct new work to the verified press files, manual and usage rules. Record any future numeric minimum, black-only artwork or approved short copy as a separate owner decision.
2. Review existing public links and partner arrangements before changing shared lockups. Preserve the application icon in its existing role.
3. Move slide, web, print, video and merchandise templates to the approved masters. Review supplier proofs and old inventory before ordering replacements.
4. Pilot one non-operational product surface. Validate contrast, scaling, focus, fallbacks and tenant branding with the product team. Review critical states separately. Replace legacy copies only after each owner accepts the change.
5. Retire obsolete exports and update references. Preserve approved historical material and document exceptions. This work makes no changes to source products.
