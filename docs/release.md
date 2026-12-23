# Release checklist

## Order of adoption

1. Publish the manual rules, cleared downloads, token primitives and a public agent index. Verify each file against the release manifest. Check that the reference PDF remains byte-identical.
2. Share proposed web and print layouts for review. Obtain sign-off for each medium and the applicable supplier proof before a print run.
3. Review the reference components with the product and accessibility teams before adopting them. Keep operational semantics and tenant branding unchanged until validated. The [asset register](asset-audit.md) lists the migration order.

| Area | Release decision | Remaining owner or reviewer action |
| --- | --- | --- |
| Identity | Manual 2.0 is a historical reference. Press kit v2.2 and this site’s type guide supersede its logo and typography. | Confirm any minimum sizes and dedicated short brand copy before adding them. |
| Logo files | Refined horizontal mark with matching S outlines and separate signal arcs. Primary Red, White and Text Primary variants approved for SVG, PNG and ZIP release in kit v2.2 | Use the [source comparison](asset-audit.md) for the application icon exception. Obtain a proof for black-only print. |
| Type | The Design System uses NG-SOS Sans for titles and body text, Signal for short display headlines, Compact for short labels and numerals and Space Mono for metadata. Keep Open Sans in the Portal and Arial throughout shared Word documents. Use the brand fonts in NG-SOS Slides. | Verify the three family stylesheets and 30 styles in the brand ZIP. Keep the OFL notices with each family. |
| Brand story | [Browser presentation](https://design.ng-sos.dev/brand/) on the Design System site | Check presenter controls and keyboard navigation. |
| Word | One Czech A4 template, [NG-SOS.dotx](https://design.ng-sos.dev/type-examples/NG-SOS.dotx), with native styles in Arial and a footer for use from 1 January 2027 | Check that new documents retain the styles and the original template stays unchanged. |
| Font trials | Dispatch remains a study. Product artwork ships separately from the press kit. NG-SOS Office is archived research. | Review brand use and character coverage. Test Dispatch with operators before any product change. |
| Press | Owner-designated info@ng-sos.com | Keep contact details current through the rebrand. |
| UI | Five Portal states, seven general component groups and semantic mappings proposed | Confirm keyboard and screen reader behavior, labels, transitions and severity with the product team. |
| Layouts | Seven editable v1 examples proposed | Check supplier specifications and approve proofs individually. |
| Partner marks | The NG-SOS owner confirmed use of Záchranka and Vodafone Foundation in the Platform roll-up example only. Both SVGs are currently in the public example source. | Keep these marks out of the press kit. Confirm rights separately before standalone distribution or reuse in another layout. |

## Publication

GitHub Actions runs the checks, creates the static Astro output, builds Storybook inside it and uploads one Pages artifact. Pull request events have read-only permissions. The initial public preview came from the release branch. The owner chose direct publication from `main` for the first version. A push to `main` automatically publishes after verification. A manual run on `main` can redeploy it. Pull requests run verification without a preview deployment. Cloudflare serves DNS only.

The [public site](https://design.ng-sos.dev/) uses the owner's chosen hostname. The earlier request encoded as `xn--design-systm-leb.ng-sos.dev` returned NXDOMAIN. The [project path](https://medicalit-eu.github.io/design-system/) now redirects to the custom origin.

On 18 December 2026, GitHub Pages validated the DNS-only CNAME to `medicalit-eu.github.io`, issued the certificate and confirmed HTTPS enforcement. HTTP redirects to HTTPS. The [first custom-domain release](https://github.com/medicalit-eu/design-system/actions/runs/50247607115) passed after certificate issuance. All 12 browser tests passed anonymously against the HTTPS site, including 21 guide pages, the Storybook interaction, usable offline HTML templates and the manual download. The downloaded PDF matched the supplied SHA-256. This early preview predated release of the website logo.

The [accessibility follow-up](https://github.com/medicalit-eu/design-system/actions/runs/50250522882) keeps keyboard focus in the embedded dialog and makes the disabled Export explanation available to assistive technology. All 16 browser tests passed on the public origin. The [product review scenarios](product-audit.md#product-and-accessibility-review) include the manual checks still needed.

For the custom address, set the Pages domain first, then a DNS-only CNAME from the requested subdomain to `medicalit-eu.github.io`. Set the repository variable `SITE_URL` to the HTTPS origin including the slash and rebuild. Verify domain validation, certificate issuance and enforced HTTPS before announcing the address. Test the final origin using `TEST_URL=https://design.ng-sos.dev/ npm test` with matching generated sources. For project-path tests use the project address including the repository name. Check public assets, Storybook and direct links after every migration. The workflow needs no committed credentials or CNAME file.

See [Astro deployment](https://docs.astro.build/en/guides/deploy/github/), [static Storybook](https://storybook.js.org/docs/sharing/publish-storybook), [GitHub custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) and [HTTPS validation](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Anonymous agent smoke test

Give a fresh client only the homepage URL. Ask it to prepare a conference roll-up and a matching web page using this system. Follow the static HTML links to the index and guide. From the guide alone fetch the CSS, token JSON, brand fonts, logo variants and source templates. Replace the event name and venue. Confirm that the proposed label, clear space and native artwork survive. Render a web preview and a one-page roll-up PDF. Flag missing event information, supplier sign-off and unavailable assets. Verify font use and preserve the license notices.

The automated test in `tests/agent.spec.ts` discovers these resources over HTTP without a login, edits the two examples and renders with JavaScript off. It tests discovery and usability, not the editorial judgment of every AI client. Printed output still requires a proof. The guide, templates and Storybook tests cover direct links, screen widths, keyboard focus, contrast, controls, page sizes, the token source and approved download integrity. Automated checks cannot replace assistive technology or product-team review.

### Independent trial on 18 December 2026, before logo selection

An independent agent received the project homepage and a fictional Open Forum brief for 7 October 2027 at 14:30 in Hall 2. It followed the HTML alternate link to the guide, adapted the downloadable web and conference layouts, and delivered self-contained HTML and rendered proofs. The roll-up was one 850 × 2000 mm page within the browser’s rounding tolerance. The page fit widths of 320, 390, 640, 769, 1024 and 1280 CSS pixels. Tab and Enter activated its print button.

At the time of this first trial, the SVGs were awaiting selection. The agent correctly kept the plain name, retained the illustration, used local Helvetica Neue and Menlo, labeled the call to action as draft copy and requested production specifications. The test did not simulate a supplier or establish a license for an external typeface.

### Second trial on the custom origin, before logo selection

A different agent started at [design.ng-sos.dev](https://design.ng-sos.dev/) with the same fictional brief. It located the Markdown, CSS, templates, logo status and font license without a login. Both templates worked offline. The adapted page fit eight widths from 320 to 1440 CSS pixels and supported keyboard navigation and doubled text size. The agent reduced the headline and illustration after editing the copy to keep the invitation on the single 850 × 2000 mm panel. Always check the rendered result after changing the text.

The second proof used Helvetica Neue and Space Mono. It kept the brand as plain text while the three variants were under review. The event theme and invitation were proposals. The output was a review proof, with supplier specifications and color approval still outstanding.

### Guide 0.2.0 with the website logo

On 18 December 2026 a clean installation, Astro checks, seven Node tests, the combined build and 22 Chromium tests passed against a local preview using the custom origin as canonical. The anonymous workflow adapted both pages from the public guide with JavaScript off. It selected Primary Red for the web page and White for the roll-up. The download checks compared the embedded vectors with the released originals across all seven templates. Visual inspection confirmed one A4 page, a single 850 × 2000 mm visible panel and three 16:9 slides. Both sides of the shirt and mug exported separately.

The Portal archive, detail, loading, empty and error examples use fictional data. Tests cover filtering, arrow-key navigation, opening a selection immediately, focus recovery, local notes, narrow screens and forced colors. Run the same suite against the deployed origin with `SITE_URL=https://design.ng-sos.dev/ TEST_URL=https://design.ng-sos.dev/ npm test`. The [Actions history](https://github.com/medicalit-eu/design-system/actions/workflows/pages.yml) records publication and the subsequent URL checks.

### Anonymous trial on the released origin

A fresh client received only [the homepage](https://design.ng-sos.dev/) and a fictional Open Forum brief for 7 October 2027 at 14:30 in Hall 2. On version 0.2.0 it discovered the guide, adapted the web page and roll-up offline, and kept the two embedded SVGs byte-identical to their public masters. The single-page 850 × 2000 mm PDF and web previews retained the logo clear space. The web page worked at 320–1440 px with keyboard disclosures. Event copy, type rights, supplier settings and a physical proof still need review for real use.

On a cold public load, the archive initially allowed a native form submission while its interactive code was still downloading. The pre-rendered examples now disable form controls until ready. The extra browser test holds the JavaScript requests, checks that the filter is unavailable and then releases them to verify a search without navigation.

The loading guard applies to individual controls so that table regions remain keyboard accessible. The 24th test blocks client modules, focuses both scrollable regions at 320 px and checks the pre-rendered pages with axe.

### Guide 0.3.0 with the Portal archive

Operator feedback led us to restore the multi-line list and give the map the rest of the workspace. The Portal example uses the released application icon and the demo tenant’s theme. App tokens are versioned separately from the press kit. Token exports for v1.1.0 remain available.

Compare the [full training workspace](https://design.ng-sos.dev/templates/v1/app.html) at 1280 × 720 with the existing Portal at the same size. A 500 px list and a 762 × 551 px map surface leave five complete items visible. Verify a pin preview, the read-only chat for Workshop B, the return position and narrow layout at 951 px. Only synthetic records and the locally drawn map are included. Continue product and assistive-technology review before adoption.
