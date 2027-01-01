# Core tokens v2

Edit `ng-sos.tokens.json`, then run `npm run generate`. The top-level `role` group is
the brand theme. The `app` group supplies application defaults, referencing the same
fixed scales and proposed `palette` extensions. Each leaf declares its override
boundary in `$extensions["dev.ng-sos"].override`. The default is `none`.
The ten manual colors retain their original values and approval.

## Consume a theme

- `tokens.css` exposes the complete set including the existing brand role names.
  Use `app.css` alone for application roles without brand styles.
- `_tokens.scss` and `_app.scss` contain resolved Sass variables for compile-time use.
- `tokens.json` and `tokens.ts` use dotted paths. The app-only pair omits the
  `app.` prefix. Dimensions retain value and unit. Treat CSS pixels as logical units
  only where a platform adapter explicitly supports that mapping.
- `ng-sos.tokens.json` preserves DTCG references. `app.tokens.json` is a resolved
  DTCG snapshot. The examples below never enter these outputs.

## Validate a change

Run from the root with Node as specified in `.nvmrc`.

```sh
node scripts/validate.mjs tokens/examples/app.tokens.json tokens/examples/tenant.tokens.json
```

The first overlay can set `app` and `tenant` roles and add tokens under its own
declared namespace. The second can set only `tenant` roles. Supply both header
colors when customizing them. The validator always checks the resulting pair,
including an inherited counterpart. Each layer must independently pass. Overrides
cannot change the authority of the original token. Use typed dimensions, opaque
sRGB components or whole-token references. Missing references, cycles, type
mismatches and inadequate contrast fail validation. Text needs 4.5:1 and required
control boundaries and focus need 3:1. Decorative dividers do not identify controls.

## Migrate from 1.2

Replace `--ng-app-radius` with the button, field or modal radius role.
Replace `--ng-app-bar` with `--ng-app-header` and `--ng-app-on-header`.
Move row sizing to the owning application. The new muted role uses a resolved
neutral so consumers can reproduce it without CSS color mixing. Audit those
values and compare the affected screens before adoption. Keep older versioned
downloads unchanged in `releases/`.

## From 2.3 to 2.4

All values stay the same. `shadcn-components.css` adds the utilities `struck`, `rises`
and `countdown` for actions that wait a few seconds instead of asking first. Nothing
changes until an application uses them. See
[the adapter guide](../packages/design-tokens/README.md#deferred-actions-since-24).

## From 2.2 to 2.3

All values stay the same. `shadcn-components.css` keeps the content of sheets away from the
camera and the home indicator of a phone, popovers and menus away from the home indicator,
and adds utilities for bars, dialogs and notices. Set `viewport-fit=cover` in the viewport meta element and give every own bar,
notice and dialog over the whole display its `*-safe-*` utility. Without the setting the
edges are zero and nothing changes. See
[the adapter guide](../packages/design-tokens/README.md#edges-of-a-display-since-23).

## From 2.1 to 2.2

The change comes from Nexus, the first application built on 2.1. Compare the same
screens in both densities and on a phone before adoption.

- `meta-size` is 14 px. Below 48 rem `meta-size`, `label-size` and `body-size` are
  16 px and `title-size` 18 px, so iOS never zooms into a field.
- The regular density has clearly wider gaps. Its fields grow from 38 to 42 px, the
  height of buttons, because a field and its button stand in one row. `section` and `step` are new members of
  both densities. The regular step of 5 px widens every margin and padding that a
  utility framework derives from it. Sizes that must stay need a value outside of
  that scale, such as `icon-size`.
- `shadcn-components.css` is new. It carries the look of the shadcn/ui parts, the
  text sizes, shadows and base styles that Nexus kept for itself. Import it after
  `shadcn.css` and delete the local copy.

## From the 2.0 pilot to 2.1

The proposed 2.1 application theme changes visual defaults. Pin the version and
compare identical content before migrating. Existing 2.0 downloads and the
Portal typography baseline remain on 2.0.0. The public website uses separate
brand roles.

- Use `app.header` and `app.on-header` on the product identity area. Keep
  `app.navigation` separate, even when both share one container.
- Use `app.action` with `app.action-border` for primary buttons, `app.danger` for destructive buttons
  and `app.danger-text` on `app.danger-subtle` for errors. Pair each solid
  fill with its own on-color. Use `app.action-text` on plain surfaces. Keep each
  variant through hover and press.
- Load NG-SOS Sans 400 and 600 with its OFL. Test Czech diacritics and
  tabular figures at the actual text size.
- Map each radius role separately. Compare the rendered result with
  [the reference](../src/product/Appearance.tsx) and [styles](../src/product/appearance.css).
  See [the adapter guide](../packages/design-tokens/README.md) for Tailwind v4.
- Compact spacing is the default in all formats. Set `data-ng-density="regular"`
  for more room, independently of the palette. Keep font size and touch targets unchanged.
  Check `app.badge-text` at 7:1 against `app.surface-subtle` for neutral badges
  and `app.badge-info`, `app.badge-warning`, `app.badge-success` and `app.badge-danger`
  for state badges. Use a distinct icon at 3:1 or higher on each fill. The validator returns actual ratios
  and thresholds in `checks` for the final resolved theme.
- The CSS includes both palettes. Set `data-ng-theme="light"`, `"dark"` or
  `"auto"` on the application root. The static JSON, TypeScript and Sass
  defaults are light. Resolve `app-dark.tokens.json` against the pinned core
  to obtain the dark values. Merge any approved application changes into
  that overlay before validating it as the application layer.

```sh
node scripts/validate.mjs tokens/app-dark.tokens.json tokens/examples/tenant.tokens.json
```
