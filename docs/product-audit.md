# Product UI review

The visual manual defines the identity. Core tokens provide roles and scales for brand and application themes. Product teams own their implementations and describe their screens in their own Storybooks. See [Core and apps](https://design.ng-sos.dev/core-and-apps/) for permissions and [Applications](https://design.ng-sos.dev/applications/) for cleared entries.

## Application appearance · proposed 2.1

The 2.0 app theme specified a charcoal header, a 3 px button radius, square fields and dialogs, Open Sans and a field edge as dark as the secondary text. It gave consumers no separate navigation surface, card radius or dark palette. The generic button reference also used the red website accent. This made a literal implementation look different from the brand examples and left several important choices to each framework.

The [visual reference](../src/product/Appearance.tsx) now uses the same controls as the individual stories. Give the app mark one recognizable red surface and use a neutral navigation background. Use the Portal slate fill for primary actions in both themes. Add a lighter edge on dark surfaces. The [shift handover](../src/product/ShiftHandover.tsx) demonstrates the same roles on editable values, a checklist and inline errors. Compact spacing is the default and preserves font size. Test both densities during day and night shifts with dispatchers before operational adoption. A permanent deletion has a dedicated red confirmation. Distinguish selection from hover with a persistent shape or label weight. Keep ordinary dates and IDs quiet. Use a distinct symbol and a subtle fill for each state. A clock marks a deadline today and a warning triangle marks an overdue item. Reserve circular initials for identity.

For adoption, capture the same populated sample, empty result and confirmation in both appearances. Inspect computed names, sizes, colors, radius, icon strokes and boundaries. A token import alone cannot reveal an overriding class or a missing font. Keep the existing screen structure, behaviors, data and product terminology. The Portal pilot and its typography specimens retain their 2.0 baseline.

## App patterns

The [guide](https://design.ng-sos.dev/portal/), [editable HTML](https://design.ng-sos.dev/templates/v1/app.html) and **Patterns → Workspace** stories render the same fictional document library. This example replaces a product reconstruction at the existing URLs. All example documents are synthetic and changes stay in memory.

The shell reads app roles for type, fields, buttons, focus, surfaces and feedback. The sample tenant class comes from the token generator and changes the header pair only. The list and detail appear side by side when space allows. A narrow container shows one pane at a time. The list retains its query and returns focus to the selected document on Back or Escape.

Use `src/product/Workspace.tsx` for the shared example. The standalone renderer in `scripts/workspace-template.mjs` embeds the generated CSS, app icon, font files, editable data and license notices. Keep deployment records, real customer themes and any operational data outside the public repository.

## Reuse and review

The examples retain the web framework, a shared spacing step and familiar interactions such as progress feedback and expandable panels. They use independent code. A production import would bring application services, private dependencies, icon rights and product-specific behavior into a public build.

Use the exports in `src/product/index.ts` with React 19 and include the generated tokens and `controls.css` once. The guide and stories consume the same components. Demonstrations have no API, persistent storage or product data. Search and rename work locally. Refresh resets the example.

Before adopting a reference in production, record the owner, version and public redistribution decision. Test a cleared adapter beside the existing control, including tenant themes, narrow screens, translations, zoom, keyboard order, focus recovery, screen readers and forced colors. Keep existing product feedback intact until the product and accessibility reviewers confirm labels, urgency, announcements, recovery actions and state transitions. Treat time-critical warnings, connectivity, map accuracy and severity as separate reviews. Validate the equivalent native interaction on mobile. Document the decision in the changelog and update the story and shared guidance together.

## Typography specimens

The [comparison page](https://design.ng-sos.dev/portal/typography/) retains inert, fictional scenes for type and contrast research. Their map is an illustration. The application owns the workflow, screen dimensions and operational examples.

## Product and accessibility review

These are **Proposed** interactions. Use fictional documents and exercise each linked story with the keyboard, then with a screen reader on the target browser. The checks below describe the intended behavior. Product and accessibility reviewers have yet to sign off.

| Story                                                                                                                                                                                  | Check in the reference                                                                                                                                                               | Decision for the product reviewer                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| [List](https://design.ng-sos.dev/storybook/?path=/story/patterns-workspace--list) and [detail](https://design.ng-sos.dev/storybook/?path=/story/patterns-workspace--detail) | Search for “guide”. Open a document with Enter, return with Escape and check focus. Change the sample header. | Does the user keep their place when moving between panes or resizing? |
| [Loading](https://design.ng-sos.dev/storybook/?path=/story/patterns-workspace--loading), [empty](https://design.ng-sos.dev/storybook/?path=/story/patterns-workspace--empty) and [error](https://design.ng-sos.dev/storybook/?path=/story/patterns-workspace--error) | Check progress, result messages, alerts and focus after recovery. | Do users know what happened and how to continue? |
| [Save](https://design.ng-sos.dev/storybook/?path=/story/reference-buttons--example) and [disabled Export](https://design.ng-sos.dev/storybook/?path=/story/reference-buttons--states)  | Start a save with Space, press it again during progress and confirm one success notice. Check the focus ring and the explanation for Export.                                         | What confirms a successful save, and when can the user retry or export?                                  |
| [Input validation](https://design.ng-sos.dev/storybook/?path=/story/reference-inputs--example)                                                                                         | Submit an empty name. Verify that focus returns to the labelled field with an error. Enter valid text and confirm the hint returns.                                                  | Which errors can the user correct, and how should a rejected server response be explained?               |
| [Feedback](https://design.ng-sos.dev/storybook/?path=/story/reference-feedback--example)                                                                                               | Activate Retry preview. Listen for a single polite result after the error. Verify the badge still says Draft without relying on color.                                               | Which failures warrant an interruption? Which messages should persist or require acknowledgment?         |
| [Card](https://design.ng-sos.dev/storybook/?path=/story/reference-cards--example)                                                                                                      | Open and close Field guide with Enter and Space. Check the announced expanded state.                                                                                                 | What information must remain visible when details are collapsed?                                         |
| [Table states](https://design.ng-sos.dev/storybook/?path=/story/reference-tables--states)                                                                                              | Compare loading, empty and failed states in high contrast. Verify each caption, column heading and recovery message.                                                                 | How will users distinguish zero results from stale data, loss of connectivity or a failed request?       |
| [Dialog](https://design.ng-sos.dev/storybook/?path=/story/reference-dialogs--example)                                                                                                  | Open with Enter. Check the title, consequence and initial focus on Cancel. Cycle in both directions. Escape must restore focus without archiving.                                    | Are the action label, safe default and restoration promise appropriate for the actual operation?         |
| [Search and rename](https://design.ng-sos.dev/storybook/?path=/story/reference-patterns--example)                                                                                      | Filter to one row, rename it and check the returned focus and result count with a screen reader. Repeat with Cancel.                                                                 | Should the real product retain its filter and selection when the edited row no longer matches?           |

Record the reviewed version, product surface, platform, browser, assistive technology, observed behavior and decision in the team's private review record. Publish only cleared decisions. The draft examples establish no incident priority or medical meaning.

## Local verification

Run `npm run check`, `npm run build` and `npm test`. The app tests compare the rendered primary action to the app theme, keep the brand accent separate, exercise creation and deletion, compare both appearances at narrow widths and test keyboard focus. The Storybook suite covers loading, validation, disabled and busy controls, focus recovery, zoom and automated accessibility checks. Verify assistive technology and product-specific states separately with the product team.

Storybook uses Nunito Sans in the manager and the NG-SOS families and Space Mono in the example frame. Keep the font license notices with the assets.
