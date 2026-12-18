# Prepare a token release candidate

Use the repository's Node version and `npm ci`. Keep the site package private.
The token version comes from `tokens/ng-sos.tokens.json`. A renamed or removed
public variable requires a major version change. Preserve the previous release
files when changing tokens.

1. Run `npm run test:package`. This regenerates the sources, packs an isolated
   candidate, verifies its exact file list and installs the tarball offline in
   an empty consumer. It checks both module formats, TypeScript declarations,
   JSON, subpath resolution and the installed command against valid and
   forbidden changes. The same test runs during `npm run check`.
2. Run `npm run pack:tokens`. Review the staged package in
   `output/design-tokens/` and the npm tarball in `output/`. The staging
   script only copies named inputs, compiles both JavaScript formats and
   writes a manifest with the release version and a file allowlist.
3. In a separate consumer with Dart Sass and Bootstrap 5.3 installed, install
   the local tarball. Compile both examples in the
   [package guide](../packages/design-tokens/README.md) using
   `sass --load-path=node_modules input.scss output.css`. Check the default
   field padding, configured button sizing and the Bootstrap-generated danger
   tint. Compare the rendered result with the consuming application's baseline.

The manual **Prepare token release candidate** workflow accepts only the
version on `main`. It checks and archives the tarball for review. It has no
publish or deploy step. Before distribution, confirm the package name,
registry, release owner and licence with the rights holder. Font binaries
and customer configurations are excluded.
