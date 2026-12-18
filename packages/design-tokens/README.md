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
38px high. Its padding remains in rem so it scales with the root. The normal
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
