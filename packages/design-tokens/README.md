# NG-SOS design tokens

Pin the reviewed package version. Choose the app theme for application UI and
keep the brand roles for communications. Supply the fonts separately. The
package has no runtime dependencies. See LICENSE before using or distributing it.

## Web

Import `@ng-sos/design-tokens/app.css` once for the standalone app theme.
Use `@ng-sos/design-tokens/tokens.css` instead when you need the full set,
which already includes the app theme.

```css
.action {
  color: var(--ng-app-on-action);
  background: var(--ng-app-action);
  border: 1px solid var(--ng-app-action-border);
  border-radius: var(--ng-app-button-radius);
}
```

## Bootstrap 5.3

Load the bridge before Bootstrap in the same Sass entry point. Use Dart Sass
with `--load-path=node_modules` or include `node_modules` in your bundler's
Sass load paths. The consumer provides Bootstrap.

```scss
@use '@ng-sos/design-tokens/bootstrap' as *;
@import 'bootstrap/scss/bootstrap';
```

The bridge sets defaults for the primary and state colours, success, info and
warning backgrounds, UI type, radii and control sizing. Bootstrap calculates the
danger background from the danger colour to retain its tint precision. Its
spacing scale, horizontal padding, breakpoints and compact sizes stay local.

With a 16px root, 1.5 field line height and 1px borders the default field is
34px high. Its padding remains in rem so it scales with the root. The normal
button uses the app button height and line height. For an approved application
override that retains Bootstrap's relative button sizing, replace the first
line above with this configuration.

```scss
@use '@ng-sos/design-tokens/bootstrap' as * with (
  $btn-line-height: 1.5,
  $btn-padding-y: .375rem
);
```

Applications using other Sass frameworks can load the `app.scss` or
`tokens.scss` entry points directly. Read roles such as `$ng-app-action`.
Validate the application token file before mapping its values into Sass.

## TypeScript and native UI

```ts
import { app, type App } from '@ng-sos/design-tokens/app'
import { tokens, type Tokens } from '@ng-sos/design-tokens'

const action: App['action'] = app.action
const height: Tokens['app.control-height'] = tokens['app.control-height']
```

Both imports also work with CommonJS. The resolved `app.json` has short keys.
The full `tokens.json` uses dotted paths. Dimensions retain their value and
unit. Apply the platform's unit and font mapping in the application.
`ng-sos.tokens.json` contains the complete DTCG source. The separate
`app.tokens.json` snapshot contains resolved values for the application theme.

## Validate an application

Run the installed `ng-sos-validate` binary in an npm script with a local app file
and optionally a tenant file. It checks each layer in order against the core
bundled with this version. Invalid input returns a nonzero exit code.

```sh
ng-sos-validate example.tokens.json
ng-sos-validate example.tokens.json tenant.tokens.json
```

An example application file can add a local alias without changing a core role.

```json
{
  "$extensions": { "dev.ng-sos": { "namespace": "example" } },
  "example": { "submit": { "$type": "color", "$value": "{app.action}" } }
}
```

Only `app` and `tenant` roles may change at application level. A tenant can
change only `tenant` roles. Keep the application and tenant files in their
own repositories. The validator checks documents and leaves rendering to
the application.

For a Node build script, import the validator separately. Pass the original
DTCG document and the same overlays as the CLI. Invalid layers throw.
The result includes the token definitions, resolved values and core
permissions as maps keyed by dotted path.

```js
import core from '@ng-sos/design-tokens/ng-sos.tokens.json' with { type: 'json' }
import { validate } from '@ng-sos/design-tokens/validate'
import example from './example.tokens.json' with { type: 'json' }

const { values } = validate(core, example)
const submit = values.get('example.submit')
```

## App appearance since 2.2

Use NG-SOS Sans 400 and 600 from the brand font release. Include its OFL.
Preload both files in the head of the page with
`<link rel="preload" as="font" type="font/woff2" crossorigin>`. Otherwise the
browser asks for them only after it has drawn the text, which then moves.
Set `data-ng-theme` on the app root to `light`, `dark` or `auto`. The last
option follows the operating system. For static platforms, resolve the supplied
dark overlay as the app layer with `validate(core, dark, tenant)`. Keep both
the dark overlay and the core at the same version.

### Shift work

Use the Portal slate fill and white text for primary buttons. Keep the lighter
edge in dark mode. Use `--ng-app-action-text` for links, active icons and labels
directly on app surfaces. Actions that take
something away are deferred and need no question. Keep red for a loss that cannot
wait. Keep labels and status text at 14 px semibold, body
and editable text at 15 px regular, with scalable units. No text is smaller than
14 px. Below 48 rem the smallest text is 16 px, because iOS zooms into a field with
a smaller one. Pair text with icons.
Normal text needs 4.5:1 and essential field edges and focus indicators need 3:1.
The validator enforces 7:1 for `app.badge-text` on neutral and status fills,
and 3:1 for the corresponding status icon. Keep the text neutral. Pair an
eye with In review, a clock with Due today, a check with Approved and a warning
triangle with Overdue. Give Overdue a stronger edge. Keep Draft neutral.
For example, the Overdue badge uses `app.badge-danger` for its background,
`app.badge-text` for its label and `app.danger-text` for its icon.
Inspect the resolved ratios in `validate(core, overlay).checks`. Check the
rendered controls after applying framework styles and test on shift displays.

Compact is the default across formats. Fields and buttons have 34 px minimum
heights with a 6 px gap, 8 px inset and 12 px group spacing. Honor the user's
existing density preference independently of theme. Set `data-ng-density="regular"`
for 42 px fields and buttons and clearly wider spacing. Gaps grow to 10 px,
insets to 14 px, groups to 20 px, sections to 28 px and the base step to 5 px.
Remove it or set `compact` to restore the default. Static platforms can opt into `regular-*` dimensions. Preserve
text size, line spacing and icons. Use at least 44 px for touch controls.
Use minimum heights so controls can grow with text. Keep focus and entered
values through changes of density or appearance.

### Tailwind v4 and shadcn

```css
@import 'tailwindcss';
@import '@ng-sos/design-tokens/app.css';
@import '@ng-sos/design-tokens/shadcn.css';
@import '@ng-sos/design-tokens/shadcn-components.css';
```

`shadcn.css` maps the variables. `shadcn-components.css` gives the parts of
shadcn/ui on Base UI (style `base-nova`) the look of the design system: buttons,
fields, menus, dialogs, checkboxes, text sizes, shadows and icon strokes. It also
marks required fields and defines the `dark:` variant and the utilities `card`,
`card-row`, `link`, `problem`, `segments` and `scroll-hint`. Give the buttons
inside of `segments` the class `segment`. `scroll-hint` shades the edge of a list
behind which more rows wait. The rules have no layer, because every utility class
of a part would win over a layer. Omit the file for another component library.

Replace previous theme aliases in the application stylesheet. Keep component
library files intact. Match any existing dark variant selector to the same
appearance choice. Use the role variables in wrappers for state-specific
overrides. Inspect the final computed style, including variants that set
opacity or a fixed border radius.

| Element | Mapping |
| --- | --- |
| Density | `min-h-control`, `min-h-button`, `gap-related`, `p-inset` and `p-group` follow the app root. Override the minimum for touch. |
| Identity area | `bg-header text-header-foreground` with the white app mark |
| Navigation | `bg-sidebar text-sidebar-foreground`, `hover:bg-accent`, current item `bg-sidebar-accent font-semibold rounded-md` |
| Primary | `bg-primary text-primary-foreground border border-primary-border hover:bg-primary-hover active:bg-primary-pressed rounded-lg` |
| Inline action | `text-action-text` for actions on app surfaces |
| Secondary | `bg-card text-card-foreground border border-input hover:bg-accent rounded-lg` |
| Confirmation of a loss that cannot wait | `bg-danger text-danger-foreground hover:bg-danger-hover active:bg-danger-pressed rounded-lg` |
| Badge | `text-badge-foreground border rounded-sm`. Choose `bg-badge-info`, `bg-badge-warning`, `bg-badge-success` or `bg-badge-error` with the matching `text-status-*` icon. Use `bg-muted` for neutral metadata. |
| Errors | Use `--ng-app-danger-text` on `--ng-app-danger-subtle` with a label. The default tinted destructive variant uses the text role. |
| Field | `bg-card border border-input rounded-field` and a solid 3 px focus outline with a 2 px offset |
| Card, panel, modal | `rounded-xl`, `rounded-2xl`, `rounded-3xl` respectively. Use `border-border` for decorative edges. |

Use `--ng-app-focus` at full opacity on work surfaces. Within the identity area
use `--ng-app-on-header` for focus. Keep a visible label or symbol for status.
Check both themes, keyboard focus, 200% zoom, narrow widths and longer labels.

### Edges of a display, since 2.3

Set `viewport-fit=cover` in the viewport meta element. An application on the home
screen of an iPhone covers the whole display anyway, and without the setting the
browser says that there are no edges.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

`shadcn-components.css` then keeps the content of a sheet and its cross away from every
edge that the sheet touches, and popovers and menus away from the home indicator. For
everything else that reaches to an edge it has utilities.

| Utility | Use |
| --- | --- |
| `pt-safe-4`, `pb-safe-4`, `px-safe-4` | A padding, but never less than the edge needs. For bars and the end of a page. |
| `-mb-safe-4` | A bar that reaches over the padding of its frame. |
| `p-safe` | A form over the whole display. |
| `h-safe-4`, `max-h-safe-4` | A dialog in the middle with the same space above and below. |
| `bottom-safe-4` | What floats over the page, such as a notice. |
| `on-header` | The red bar, also the one of a record on a phone. Quiet buttons stay legible on it. |

Everything reads `--safe-top`, `--safe-right`, `--safe-bottom` and `--safe-left`.
In a test set them on the root, for example to 59, 0, 34 and 0 px, or let Chromium
simulate the edges with `Emulation.setSafeAreaInsetsOverride`.

### Deferred actions, since 2.4

An action that takes something away happens a few seconds after the press instead of
asking first. Put `data-deferred` on the item, or on an element around it, from the
press until the item is gone. `shadcn-components.css` has the look.

| Utility | Use |
| --- | --- |
| `struck` | The name that goes away. It is struck through only with `data-deferred` on it or around it. |
| `rises` | A notice that comes by itself. |
| `countdown` | The circle around the seconds that are left. Give it `pathLength={100}` and the time as `animation-duration`. Stop it with `animation-play-state`. |

Without animations the notice stands there at once and the seconds still count down.
The package has no component for it, because the action, its failure and its keys
belong to the application. The Storybook sample Patterns/Deferred actions shows the look,
the countdown and the ways to take an action back.
