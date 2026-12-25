# NG-SOS Design System

English team guidance, a versioned press kit, design tokens, editable examples and a static React Storybook. Designed by NG-SOS.

[Open the guide](https://design.ng-sos.dev/) · [Use it with an agent](https://design.ng-sos.dev/design-system.md) · [Try app patterns](https://design.ng-sos.dev/portal/) · [Browse Storybook](https://design.ng-sos.dev/storybook/) · [Download press resources](https://design.ng-sos.dev/press/)

- [Brand specifications](https://design.ng-sos.dev/team/) · [Benešov series](https://design.ng-sos.dev/templates/roll-up/#benesov)
- [Source inventory, rights and migration order](docs/asset-audit.md)
- [App patterns and review](docs/product-audit.md)
- [NG-SOS.dotx for shared Word documents](https://design.ng-sos.dev/type-examples/NG-SOS.dotx) · Czech A4 template with Word styles in Arial and a new footer for use from 1 January 2027
- [Brand in use](https://design.ng-sos.dev/media/) · Slides, silent film, Reel and social posts with editable sources
- [Product logo generator](https://design.ng-sos.dev/foundations/logo/#generator)
- [Typography](https://design.ng-sos.dev/foundations/typography/) · [NG-SOS brand fonts (ZIP)](https://design.ng-sos.dev/downloads/type-lab/v1/ng-sos-brand-fonts.zip)
- [Portal font comparison](https://design.ng-sos.dev/portal/typography/)
- [Templates and supplier evidence](docs/templates-audit.md)
- [Release and verification](docs/release.md)

Give Codex or Claude the homepage URL and the task. The [agent handoff](https://design.ng-sos.dev/agents/) connects each output to its editable source and verification checks.

## Local development

The public guide uses one English page for each topic. Add any future translation as part of site-wide localization.

Use Node 24.24.0 and npm. The default preview uses the same project path as GitHub Pages.

```sh
nvm use
npm ci
npx playwright install chromium
npm run check
npm run build
npm test
npm run preview
```

Open [the local preview](http://localhost:4321/design-system/). For a root deployment set `SITE_URL` to the complete HTTPS origin with a trailing slash before generating, building and testing. Run `npm run dev` for Astro or `npm run storybook` for interactive story editing. Use the complete build and preview to test them together. No account or environment secret is needed.

## Product stories

Edit the bilingual copy in `src/media/story.mjs` and the compositions in `src/media/artwork.mjs` and `artwork.css`. With Playwright Chromium and FFmpeg with libx264 installed, run `npm run render:media` to refresh both languages. For a single format use e.g. `npm run render:media -- --lang cs --format reel`. Run `npm run build` to package the editable HTML and exports into two offline kits, then `npm test`. Review the cuts and commit the rendered files under `public/media/v1/` with their sources. The site build uses those exports without running FFmpeg.

## Platform roll-up

The default Czech panel preserves the wording and layout of the Benešov Platform stand. Run `npm run generate` before rendering. Use `npm run proof:roll-up -- --layout-only` for local drafts. Both languages receive a DRAFT mark in the crop margin and stay under `output/pdf/`. For an export with the bundled brand fonts, run `npm run proof:roll-up`. Both files must use NG-SOS Sans Regular, Medium and SemiBold plus NG-SOS Signal SemiBold before either is written to the public proof directory. Review each language, scan both QR codes and confirm the print specification before release. Commit both PDFs in `public/examples/v1/` together. The browser test checks their source identifier against the generated HTML so edits cannot silently leave the older PDFs online. Never commit commercial font files.

## Deployment

A push to `main` runs the checks and deploys a single GitHub Pages artifact. Pull requests run verification only. Cloudflare hosts DNS for the custom domain. The [release notes](docs/release.md) describe HTTPS and anonymous checks.

## Where to change things

| Source | Output |
| --- | --- |
| `tokens/ng-sos.tokens.json` | DTCG reference, CSS, visual palette and Storybook theme. Bump the token version when changing public values. |
| `assets/press/manifest.json` and approved originals | Versioned manual, SVGs, PNG exports, usage notes and ZIP. See the asset register before adding a file. |
| `src/logo/lettering.json` and `src/logo/product.ts` | NG-SOS Logotype 0.200 outlines, horizontal ink bounds, advances and kerning rows in the 116 × 30 logo coordinate system. Rows can group letters with identical adjustments. Use the same press master and verify the four example names after edits. |
| `assets/type-lab/` and `scripts/type-lab.mjs` | Sans, Signal and Compact, separate research files and licenses in `downloads/type-lab/v1/`. Review [the font inventory](docs/asset-audit.md#fonts-and-utility-icons) before replacing a file. |
| `src/data/content.mjs`, `src/data/site.mjs` | Shared rules, routes and canonical URLs. Output includes plain Markdown, llms.txt and an optional SKILL.md. |
| `src/product/` | Reference controls, generic app patterns and stories. The workspace also powers the offline app via `scripts/workspace-template.mjs`. Keep examples fictional and test all states. |
| `src/templates/` | Catalogue, editable offline HTML, inline art and previews. Keep media-specific production details in the catalogue. |
| `src/data/applications.ts` | Cleared application metadata only. Keep drafts and private Storybook URLs outside the public repository. |
| `src/pages/` | Routes, release status and changelog. |

Run `npm run generate` after changing inputs. Never edit generated public files or `src/generated` directly. Keep changes focused. Use Git history to track changes and update the changelog for releases. Keep private records out of the repository.

## Use and attribution

The original PDF is a historical reference. Follow press kit v2.2 for the logo and the [site typography guide](https://design.ng-sos.dev/foundations/typography/) for NG-SOS Sans, Signal and Compact. Use Arial in shared Word documents and the three brand families in NG-SOS Slides. The Portal retains Open Sans. This release changes the Design System site only.

The public repository grants no open-source license to NG-SOS code. See [usage and rights](LICENSE). The manual and approved artwork belong to NG-SOS. Follow the published usage notes with each version. Preserve the SIL Open Font License and credits in the font packages. The dependency notices for Space Mono, Open Sans, Nunito Sans and Lucide are distributed with their respective assets. Partner marks, customer material and photographs require separate permission.

## Application guides

Read the [core guide](https://design.ng-sos.dev/design-system.md) and the target application’s own guide. Keep the completed [guide template](https://design.ng-sos.dev/application-guide.md) with the application. Update public metadata only after the owner clears it. Edit `src/data/content.mjs` and `scripts/guides.mjs`, then run `npm run generate`.

For the proposed 2.1 app appearance, start with [the migration notes](tokens/README.md#from-the-20-pilot-to-21)
and [the package guide](packages/design-tokens/README.md). Preview the same controls in **Core and apps → Application appearance**
and **Storybook → Patterns → Appearance**. Use `npm test -- tests/appearance.spec.ts` after building.
