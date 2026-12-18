# Release checklist

## Order of adoption

1. Publish the manual rules, cleared downloads, token primitives and a public agent index. Verify each file against the release manifest. Check that the reference PDF remains byte-identical.
2. Share proposed web and print layouts for review. Obtain sign-off for each medium and the applicable supplier proof before a print run.
3. Review the reference components with the product and accessibility teams before adopting them. Keep operational semantics and tenant branding unchanged until validated. The [asset register](asset-audit.md) lists the migration order.

| Area | Release decision | Remaining owner or reviewer action |
| --- | --- | --- |
| Identity | Manual 2.0 and documented rules approved | Confirm any minimum sizes and dedicated short brand copy before adding them. |
| Logo files | Standalone files and ZIP withheld pending master selection | Confirm the native vector source against the approved manual. |
| Type | Family and weights documented. Space Mono distributed with OFL | Check Articulat CF licensing for each medium. Proposed system fallbacks need review. |
| Press | Owner-designated info@ng-sos.com | Keep contact details current through the rebrand. |
| UI | Examples and semantic mappings proposed | Confirm keyboard and screen reader behavior, labels, transitions and severity with the product team. |
| Layouts | Seven editable v1 examples proposed | Check supplier specifications and approve proofs individually. |
| Third-party content | Excluded | Obtain separate clearance before adding partner marks or images. |

## Publication

GitHub Actions runs the checks, creates the static Astro output, builds Storybook inside it and uploads one Pages artifact. Pull request events have read-only permissions. The owner authorized an initial public preview from the release branch while review remains open. Routine releases use `main` after review.

The [public preview](https://design.ng-sos.dev/) uses the owner's chosen hostname. The earlier request encoded as `xn--design-systm-leb.ng-sos.dev` returned NXDOMAIN. The [project path](https://medicalit-eu.github.io/design-system/) now redirects to the custom origin.

On 18 December 2026, GitHub Pages validated the DNS-only CNAME to `medicalit-eu.github.io`, issued the certificate and confirmed HTTPS enforcement. HTTP redirects to HTTPS. The [first custom-domain release](https://github.com/medicalit-eu/design-system/actions/runs/50247607115) passed after certificate issuance. All 12 browser tests passed anonymously against the HTTPS site, including 21 guide pages, the Storybook interaction, usable offline HTML templates and the manual download. The downloaded PDF matched the supplied SHA-256. At this stage the public tests covered only released files. The logo and ZIP checks also passed in a local rehearsal with the proposed manual variants.

The [accessibility follow-up](https://github.com/medicalit-eu/design-system/actions/runs/50250522882) keeps keyboard focus in the embedded dialog and makes the disabled Export explanation available to assistive technology. All 16 browser tests passed on the public origin. The [product review scenarios](product-audit.md#product-and-accessibility-review) include the manual checks still needed.

For the custom address, set the Pages domain first, then a DNS-only CNAME from the requested subdomain to `medicalit-eu.github.io`. Set the repository variable `SITE_URL` to the HTTPS origin including the slash and rebuild. Verify domain validation, certificate issuance and enforced HTTPS before announcing the address. Test the final origin using `TEST_URL=https://design.ng-sos.dev/ npm test` with matching generated sources. For project-path tests use the project address including the repository name. Check public assets, Storybook and direct links after every migration. The workflow needs no committed credentials or CNAME file.

See [Astro deployment](https://docs.astro.build/en/guides/deploy/github/), [static Storybook](https://storybook.js.org/docs/sharing/publish-storybook), [GitHub custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) and [HTTPS validation](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Anonymous agent smoke test

Give a fresh client only the homepage URL. Ask it to prepare a conference roll-up and a matching web page using this system. Follow the static HTML links to the index and guide. From the guide alone fetch the CSS, token JSON, logo variants and source templates. Replace the event name and venue. Confirm that the proposed label, clear space and native artwork survive. Render a web preview and a one-page roll-up PDF. Flag missing event information, supplier sign-off, any unavailable asset and any unverified type rights.

The automated test in `tests/agent.spec.ts` discovers these resources over HTTP without a login, edits the two examples and renders with JavaScript off. It tests discovery and usability, not the editorial judgment of every AI client. Printed output still requires a proof. The guide, templates and Storybook tests cover direct links, screen widths, keyboard focus, contrast, controls, page sizes, the token source and approved download integrity. Automated checks cannot replace assistive technology or product-team review.

### Independent trial on 18 December 2026

An independent agent received the project homepage and a fictional Open Forum brief for 7 October 2027 at 14:30 in Hall 2. It followed the HTML alternate link to the guide, adapted the downloadable web and conference layouts, and delivered self-contained HTML and rendered proofs. The roll-up was one 850 × 2000 mm page within the browser’s rounding tolerance. The page fit widths of 320, 390, 640, 769, 1024 and 1280 CSS pixels. Tab and Enter activated its print button.

At the time of this first trial, the SVGs were awaiting selection. The agent correctly kept the plain name, retained the illustration, used local Helvetica Neue and Menlo, labeled the call to action as draft copy and requested production specifications. Repeat the asset checks when a master is released. The test did not simulate a supplier or establish a license for an external typeface.

### Second trial on the custom origin

A different agent started at [design.ng-sos.dev](https://design.ng-sos.dev/) with the same fictional brief. It located the Markdown, CSS, templates, logo status and font license without a login. Both templates worked offline. The adapted page fit eight widths from 320 to 1440 CSS pixels and supported keyboard navigation and doubled text size. The agent reduced the headline and illustration after editing the copy to keep the invitation on the single 850 × 2000 mm panel. Always check the rendered result after changing the text.

The second proof used Helvetica Neue and Space Mono. It kept the brand as plain text while the three variants were under review. The event theme and invitation were proposals. The output was a review proof, with supplier specifications and color approval still outstanding.
