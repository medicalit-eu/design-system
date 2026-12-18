# Asset register and migration

**Decision of 18 December 2026.** NG-SOS confirmed ownership of the manual and marks and selected the horizontal artwork with the larger hyphen from pages 3 and 4 of the April 2026 manual. This decision supersedes the earlier website selection. Use the complete horizontal logo in the [press kit](../assets/press/manifest.json). Follow the manual for placement, clear space and the visual foundations. Keep the separate phone symbol in its existing application and favicon role.

**Approved** covers rules from the manual and decisions confirmed by NG-SOS. **Proposed** identifies implementation choices awaiting review. **Legacy** identifies earlier material kept for context. Approval applies to the recorded use of each asset.

## Current release

The owner cleared the three SVGs, transparent PNG exports and ZIP for NG-SOS materials and editorial coverage of NG-SOS. Preserve the supplied colors, proportions and clear space. The [manifest](../assets/press/manifest.json) records the release terms and SHA-256 of each original file.

| File | Approved use | Evidence |
| --- | --- | --- |
| [Primary red](../assets/press/ng-sos-primary-on-light.svg) | Articles and general use on white | Manual p. 3, Primary Red from p. 9 |
| [White](../assets/press/ng-sos-white-on-dark.svg) | Dark or brand red backgrounds | Manual p. 4, White from p. 10 |
| [Dark](../assets/press/ng-sos-dark-on-light.svg) | Single-color layouts on white | Manual p. 4, Text Primary from p. 10 |
| [Original Czech manual](../assets/press/ng-sos-manual-v2.0.pdf) | Public reference, v2.0, April 2026, 19 pages | Designed by NG-SOS. The unchanged PDF retains its historical X Production imprint. |
| [Application icon](../public/favicon.svg) | Favicon only in this guide | Exact copy of the [documentation favicon](https://ng-sos.dev/img/favicon.svg) |

The filename `dark-on-light` denotes Text Primary. For a black-only print job, request a proof before conversion. The kit contains no black master. NG-SOS designated [info@ng-sos.com](mailto:info@ng-sos.com) for press inquiries. The release excludes partner marks, photos, testimonials, personal contact details outside the original document and any standalone font files from the PDF. No approved press boilerplate was supplied.

## Master comparison

### Horizontal logo

Kit v2.1 preserves the original 14 filled vector paths of each logo. The primary artwork is the large red mark on page 3. White comes from the large reversed mark on page 4 and dark from the lower right mark on that page. Each SVG keeps the PDF coordinates, translations and cubic curves. The vertical axis flips to SVG coordinates. The frame fits the artwork bounds rounded outward to 0.001 source units. No raster tracing, font substitution or individual edits were used.

The primary frame measures 401.891 × 103.938 units. The N measures 55.433 × 51.968, and the hyphen measures 24.252 × 10.431. The [release test](../scripts/press-release.test.mjs) verifies the paths, PNG dimensions, hyphen and archive content. The small dark mark uses a different coordinate scale.

At 1,000 px logo width the approved hyphen measures about 60 × 26 px. The previous website logo measured about 56 × 23 px and the 2025 export about 46 × 16 px. The phone, center oval, camera dot and letters also differ. Replace the whole horizontal mark when updating layouts. Treat the older website and slide art as Legacy.

### Application symbol

The [documentation header](https://ng-sos.dev/) and Portal use the same eight phone paths. The [documentation logo](https://ng-sos.dev/img/logo.svg) matches its source file byte for byte. Its red phone is on a transparent ground. The Portal version reverses the phone to white on opaque red. Both use the existing product red `#D82F36` and 48 × 40 frames. The phone extends slightly below those frames. The 48 × 48 documentation favicon fits the full phone and preserves those eight paths. Its SHA-256 starts with `5ba8a5557116`.

The icon is a documented product exception. The Portal example renders the unchanged 48 × 48 favicon in white next to the application name on the demo tenant’s red bar. Keep this tenant color separate from the manual palette. Use the full released logo for editorial and brand applications. The phone is excluded from the press ZIP.

## Source register

| Source and version | Status | Finding and publication decision |
| --- | --- | --- |
| Manual pages 3–7 | Approved artwork and placement rules | Keep the symbol on the left. Leave one N width on each side and one N height above and below, measured in the final master. Page 5 is a construction diagram. Page 7 prohibits alterations. No numeric minimum is specified. |
| Manual pages 9–13 | Approved | Ten named colors with HEX and CMYK values, a three-color gradient and a gradient heading. RGB is calculated from HEX. Articulat CF at 400, 500, 600 and Space Mono. No stop positions, fallback family, complete type scale or print profile is specified. |
| Manual pages 15–18 | Approved examples | Six circular icons with scope for additions, a business card, letterhead and email. No separate icon set or editable production files are supplied. Confirm the registered name for the issue date before preparing official correspondence. |
| Communications library red, white and black SVG/PNG pairs, revision 1.0, 10 September 2025 | Legacy | The 161.3 × 41.2 files have a thinner hyphen and a different red. Exclude all three pairs. |
| WebApp, Identity and Admin snapshot, 16 November 2026, and historical archive, September 2024 | Legacy | Older artwork omits the hyphen or adds a product label. Keep these versions out of new materials. |
| Print examples and presentation sources, 2026 | Legacy references and Proposed templates | See the [template review](templates-audit.md). Historical slides, client images, headshots, roll-ups, co-branded and personalized artwork have no separate public release. |
| Portal, December 2026 review, and guide v0.3.0 | Existing product conventions and Proposed examples | See the [product review](product-audit.md). Preserve compact working layouts, tenant settings and operational behavior. Private UI code, case data and domain-specific illustrations remain outside this distribution. |

### Fonts and utility icons

- **Approved typeface, restricted binaries.** Acquire [Articulat CF](https://fonts.adobe.com/fonts/articulat-cf) for the intended medium. A designer’s activated desktop copy does not establish self-hosting or app rights. Check the [Adobe licensing FAQ](https://helpx.adobe.com/fonts/web/font-licensing/font-licensing.html) or obtain terms from the foundry. Helvetica Neue, Arial and generic sans-serif are proposed local fallbacks.
- **Licensed packages.** The guide uses the manual’s Space Mono and the Portal examples use Open Sans. Both Fontsource 5.3.1 packages carry the SIL Open Font License 1.1. Preserve their copyright and license notices, copied by the build to `licenses/space-mono.txt` and `licenses/open-sans.txt`.
- **Proposed utility icons.** Lucide Astro and Lucide React 1.94.0 supply interface icons. Keep their ISC and Feather MIT notices in `licenses/lucide.txt`. The manual’s own icon drawings remain distinct.

## Release a verified file

1. Confirm the exact source, applicable backgrounds, editorial terms and permission for publishing in Git, web distribution, PNG export and ZIP packaging. Verify the original manual separately. Record the decision privately. Keep pending material outside Git history.
2. Compare the artwork to the approved paths and its placement to manual pages 3–7. Inspect metadata and verify the SHA-256 against the approved bytes. Place only released files next to `assets/press/manifest.json`. Use `ng-sos-<id>.svg` for the appropriate variant and `ng-sos-manual-v2.0.pdf` for this edition.
3. Set `sha256` to the lowercase hex digest. Set `clearance.status` to `Approved`, record a public-safe `reference` and the owner’s `terms`, and set `publicRedistribution` to true. SVGs also require `pngExport` to be true. Have a reviewer verify the underlying permission. Keep private links and correspondence out of the manifest.
4. Run `npm run generate` and `node --test scripts/press*.test.mjs` with the project Node version. Build with the target `SITE_URL`. Kit `downloads/press/v2.1/` includes a ZIP with three SVGs, three transparent 1600 × 414 px PNGs and a usage README. The unchanged manual stays at its v2.0 URL. Earlier v2.0 logo and ZIP links also serve the current files so saved links cannot distribute retired artwork.
5. Check every download, its terms and its checksum on the target host. Compare PNG and SVG at several sizes over white, red and dark surfaces. Confirm alpha, clear bounds, print suitability, filenames and keyboard access. Record releases or withdrawals in the changelog. For withdrawal, remove the source from the current revision, set clearance back to null and run `npm run generate` to refresh template embeds, guides and the kit together. Rebuild and redeploy. Previously distributed copies and history require separate review.

## Migration order

1. Direct new work to the verified press files, manual and usage rules. Record any future numeric minimum, black-only artwork or approved short copy as a separate owner decision.
2. Review existing public links and partner arrangements before changing shared lockups. Preserve the application icon in its existing role.
3. Move slide, web, print, video and merchandise templates to the approved masters. Review supplier proofs and old inventory before ordering replacements.
4. Pilot one non-operational product surface. Validate contrast, scaling, focus, fallbacks and tenant branding with the product team. Review critical states separately. Replace legacy copies only after each owner accepts the change.
5. Retire obsolete exports and update references. Preserve approved historical material and document exceptions. This work makes no changes to source products.
