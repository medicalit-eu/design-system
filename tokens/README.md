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
