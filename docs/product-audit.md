# Product UI review

The visual manual defines the identity. It leaves product controls, keyboard behavior, breakpoints, error colors and operational severity to the product team.

| Source reviewed | Evidence and conflict | Status and rights |
| --- | --- | --- |
| NG-SOS portal web, local snapshot dated 16 November 2026 | React 19, TypeScript, Vite, Bootstrap 5.3/Sass and an existing React Storybook. Open Sans 400/600, a slate primary, tenant overrides, separate warning and error roles. Progress-aware buttons, search inputs, badges, expandable panels, grids, modals and loading/error patterns. | Existing production conventions, **Legacy** for this public guide. The private implementation, icon sets, tenant themes and fixtures have no verified public grant. |
| Shared mobile UI, same snapshot | React Native and web primitives. A four-pixel spacing step, its own radii, semantic palette, map and status roles. Defaults differ from the portal theme. | **Legacy** reference. Private package, no redistribution. |
| Administration UI, same snapshot | Blazor with Bootstrap/Sass and separate control wrappers. | **Legacy** reference. A React component cannot replace this implementation directly. |
| Prototypes, local snapshot dated 19 November 2026 | Exploratory screens include Vue 3/Vite. No common public component package found. | **Proposed** experiments. No code, data or screenshots included. |
| This guide, release 0.1.0 | Standalone React controls with native HTML interactions and generated CSS. Examples use invented document drafts. | **Proposed** references for review. No operational semantics or product endorsement. |

Legacy here identifies sources outside the manual's approved foundations. It does not imply a deployed control is deprecated.

## Reuse and review

The examples retain the web framework, a shared spacing step and familiar interactions such as progress feedback and expandable panels. They use independent code. A production import would bring application services, private dependencies, icon rights and product-specific behavior into a public build.

Use the exports in `src/product/index.ts` with React 19 and include the generated tokens and `controls.css` once. The guide and stories consume the same components. Demonstrations have no API, persistent storage or product data. Search and rename work locally. Refresh resets the example.

Before adopting a reference in production, record the owner, version and public redistribution decision. Test a cleared adapter beside the existing control, including tenant themes, narrow screens, translations, zoom, keyboard order, focus recovery, screen readers and forced colors. Keep existing product feedback intact until the product and accessibility reviewers confirm labels, urgency, announcements, recovery actions and state transitions. Treat time-critical warnings, connectivity, map accuracy and severity as separate reviews. Validate the equivalent native interaction on mobile. Document the decision in the changelog and update the story and shared guidance together.

## Product and accessibility review

These are **Proposed** document interactions. Use synthetic drafts and exercise each linked story with the keyboard, then with a screen reader on the target browser. The checks below describe the intended behavior. Product and accessibility reviewers have yet to sign off.

| Story | Check in the reference | Decision for the product reviewer |
| --- | --- | --- |
| [Save](https://design.ng-sos.dev/storybook/?path=/story/reference-buttons--example) and [disabled Export](https://design.ng-sos.dev/storybook/?path=/story/reference-buttons--states) | Start a save with Space, press it again during progress and confirm one success notice. Check the focus ring and the explanation for Export. | What confirms a successful save, and when can the user retry or export? |
| [Input validation](https://design.ng-sos.dev/storybook/?path=/story/reference-inputs--example) | Submit an empty name. Verify that focus returns to the labelled field with an error. Enter valid text and confirm the hint returns. | Which errors can the user correct, and how should a rejected server response be explained? |
| [Feedback](https://design.ng-sos.dev/storybook/?path=/story/reference-feedback--example) | Activate Retry preview. Listen for a single polite result after the error. Verify the badge still says Draft without relying on color. | Which failures warrant an interruption? Which messages should persist or require acknowledgment? |
| [Card](https://design.ng-sos.dev/storybook/?path=/story/reference-cards--example) | Open and close Field guide with Enter and Space. Check the announced expanded state. | What information must remain visible when details are collapsed? |
| [Table states](https://design.ng-sos.dev/storybook/?path=/story/reference-tables--states) | Compare loading, empty and failed states in high contrast. Verify each caption, column heading and recovery message. | How will users distinguish zero results from stale data, loss of connectivity or a failed request? |
| [Dialog](https://design.ng-sos.dev/storybook/?path=/story/reference-dialogs--example) | Open with Enter. Check the title, consequence and initial focus on Cancel. Cycle in both directions. Escape must restore focus without archiving. | Are the action label, safe default and restoration promise appropriate for the actual operation? |
| [Search and rename](https://design.ng-sos.dev/storybook/?path=/story/reference-patterns--example) | Filter to one row, rename it and check the returned focus and result count with a screen reader. Repeat with Cancel. | Should the real product retain its filter and selection when the edited row no longer matches? |

Record the reviewed version, product surface, platform, browser, assistive technology, observed behavior and decision in the team's private review record. Publish only cleared decisions. The draft examples establish no incident priority or medical meaning.

## Local verification

In a disposable copy, build an Astro page importing the guide stylesheet, generated tokens and React examples alongside the static Storybook. Change only `role.accent` from `{color.dark-red}` to `{color.maroon}` in the token source, regenerate and rebuild. The local Chromium check on 18 December 2026 confirmed that the guide action, React button and Buttons story all changed from Dark Red to Maroon. The source branch kept Dark Red.

Run `npm run build` and `npm test -- tests/storybook.spec.ts` to compare the homepage accent to the rendered button on each build. The suite also checks the nested Storybook URL, progress, dialog focus, Escape, document filtering, validation and rename. It runs axe on the story examples at a width of 360 CSS pixels. These checks cover sample interactions. Product review, assistive technology testing and confirmation of operating states remain open.

Storybook ships Nunito Sans 3.006 in its manager. Space Mono is used in the example frame. Both carry the [SIL Open Font License](https://openfontlicense.org/open-font-license-official-text/) and their notices are served in `storybook/OFL.txt`. The manager theme uses the same generated colors and type stack as the guide.
