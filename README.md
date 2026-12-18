# NG-SOS Design System

English brand guidance, a versioned press kit, design tokens, editable examples and a static React Storybook. Designed by NG-SOS.

[Open the guide](https://design.ng-sos.dev/) · [Use it with an agent](https://design.ng-sos.dev/design-system.md) · [Try app patterns](https://design.ng-sos.dev/portal/) · [Browse Storybook](https://design.ng-sos.dev/storybook/) · [Download press resources](https://design.ng-sos.dev/press/)

- [Source inventory, rights and migration order](docs/asset-audit.md)
- [App patterns and review](docs/product-audit.md)
- [Templates and supplier evidence](docs/templates-audit.md)
- [Release and verification](docs/release.md)

## Local development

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

## Deployment

A push to `main` runs the checks and deploys a single GitHub Pages artifact. Pull requests run verification only. Cloudflare hosts DNS for the custom domain. The [release notes](docs/release.md) describe HTTPS and anonymous checks.

## Where to change things

| Source | Output |
| --- | --- |
| `tokens/ng-sos.tokens.json` | DTCG reference, CSS, visual palette and Storybook theme. Bump the token version when changing public values. |
| `assets/press/manifest.json` and approved originals | Versioned manual, SVGs, PNG exports, usage notes and ZIP. See the asset register before adding a file. |
| `src/data/content.mjs`, `src/data/site.mjs` | Shared rules, routes and canonical URLs. Output includes plain Markdown, llms.txt and an optional SKILL.md. |
| `src/product/` | Reference controls, generic app patterns and stories. The workspace also powers the offline app via `scripts/workspace-template.mjs`. Keep examples fictional and test all states. |
| `src/templates/` | Catalogue, editable offline HTML, inline art and previews. Keep media-specific production details in the catalogue. |
| `src/data/applications.ts` | Cleared application metadata only. Keep drafts and private Storybook URLs outside the public repository. |
| `src/pages/` | Routes, release status and changelog. |

Run `npm run generate` after changing inputs. Never edit generated public files or `src/generated` directly. Keep changes focused. Record evidence, compare old and new examples, document approvals and bump the relevant release. Keep private records out of the repository.

## Use and attribution

The manual and approved artwork belong to NG-SOS. Follow the published usage notes with each version. The site gives no license for external fonts, partner marks, customer material or unrelated photographs. The dependency notices for Space Mono, Open Sans, Nunito Sans and Lucide are distributed with their respective assets.

## Application guides

Read the [core guide](https://design.ng-sos.dev/design-system.md) and the target application’s own guide. Keep the completed [guide template](https://design.ng-sos.dev/application-guide.md) with the application. Update public metadata only after the owner clears it. Edit `src/data/content.mjs` and `scripts/guides.mjs`, then run `npm run generate`.
