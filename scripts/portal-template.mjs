import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'

// The guide, downloadable workspace and Storybook all render the same component.
export async function writeWorkspace(path, item, tokens, master) {
  // Use the Portal phone glyph with a visible app name. Press marks are distributed separately.
  const glyph = await readFile('public/favicon.svg')
  await writeFile(
    'src/generated/portal-logo.json',
    JSON.stringify({ src: 'data:image/svg+xml;base64,' + glyph.toString('base64') }),
  )
  const options = { bundle: true, jsx: 'automatic', loader: { '.css': 'empty' } }
  await build({
    ...options,
    entryPoints: ['src/product/Portal.tsx'],
    platform: 'node',
    format: 'esm',
    packages: 'external',
    outfile: 'src/generated/portal-ssr.mjs',
  })
  const { Portal, sampleRecords } = await import('../src/generated/portal-ssr.mjs')
  const markup = renderToString(createElement(Portal))
  const bundle = await build({
    ...options,
    stdin: {
      contents: `import { createRoot } from 'react-dom/client'
        import { createElement } from 'react'
        import { Portal } from './src/product/Portal.tsx'
        const records = JSON.parse(document.getElementById('sample-exercises').textContent)
        createRoot(document.getElementById('workspace')).render(createElement(Portal, { records }))`,
      resolveDir: process.cwd(),
    },
    platform: 'browser',
    format: 'iife',
    minify: true,
    write: false,
    legalComments: 'inline',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const unicode = JSON.parse(await readFile('node_modules/@fontsource/open-sans/unicode.json', 'utf8'))
  const fonts = await Promise.all(
    [400, 600].flatMap((weight) =>
      ['latin-ext', 'latin'].map(async (subset) => {
        const bytes = await readFile(
          `node_modules/@fontsource/open-sans/files/open-sans-${subset}-${weight}-normal.woff2`,
        )
        return `@font-face { font-family: "Open Sans"; font-weight: ${weight}; font-display: swap; unicode-range: ${unicode[subset]}; src: url(data:font/woff2;base64,${bytes.toString('base64')}) format("woff2") }`
      }),
    ),
  )
  const notices = await Promise.all(
    ['@fontsource/open-sans', 'lucide-react', 'react', 'react-dom', 'scheduler'].map(
      async (name) => name + '\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8')),
    ),
  )
  const styles = (
    await Promise.all(
      ['portal', 'portal-map', 'portal-detail'].map((name) =>
        readFile('src/product/' + name + '.css', 'utf8'),
      ),
    )
  ).join('\n')
  const awaitedTenant = await readFile('src/generated/tenant.css', 'utf8')
  function document(preview) {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="only light">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>NG-SOS Portal · Proposed training workspace</title>
${
  preview
    ? ''
    : `<!-- EDIT HERE. Change only fictional exercises. Use unique IDs, ISO dates, HH:MM,
     a place, channel (Video, Call or Message), fictional phone, name, note,
     hasVideo (true or false) and x/y as map percentages. The sample clock is 22 Sep 2026 at 11 AM. -->
<script type="application/json" id="sample-exercises">
${JSON.stringify(sampleRecords, null, 2).replaceAll('<', '\\u003c')}
</script>`
}
<style>
${tokens}
${awaitedTenant}
${fonts.join('\n')}
body { margin: 0; font: 1rem/1.5 var(--ng-app-font); color: var(--ng-text); background: var(--ng-surface) }
h1 { position:absolute; width:1px; height:1px; margin:0; clip-path:inset(50%); overflow:hidden }
.guide { padding:1rem; max-width:50rem; margin:auto; overflow-wrap:anywhere }
.guide summary { color:var(--ng-color-maroon); font-weight:600; cursor:pointer }
.guide summary:focus-visible { outline:3px solid var(--ng-focus); outline-offset:3px }
${styles}
${
  preview
    ? `body { overflow:hidden; position:fixed; inset:0 }
main { width:${item.width}px; transform-origin:top left; transform:scale(calc(100vw / ${item.width}px)) }
.ng-portal { height: ${item.height}px }
.guide { display:none }`
    : ''
}
</style>
</head>
<body>
<main><h1>NG-SOS Portal · Proposed training workspace</h1><div id="workspace">${markup}</div></main>
<footer class="guide">
<details><summary>Proposed · Edit this workspace</summary>
<p>Save this file, open it in a text editor and find “EDIT HERE”. Edit the sample exercises in JSON and reopen the file with JavaScript enabled. Without scripts you see the original example. The archive is read-only. Checklist changes reset on reload. Never enter real incident data.</p>
<p>${item.logo} ${item.typography} ${item.spacing}</p>
<p>${master.terms ?? ''} ${item.exportGuide}</p>
<p>Open Sans Latin and Latin Extended, Lucide and React are included. License notices are in the HTML source.</p>
</details></footer>
${preview ? '' : '<script>' + bundle.outputFiles[0].text + '</script>'}
<!--
${notices.join('\n\n').replaceAll('-->', '-- >')}
-->
</body></html>`
  }
  await writeFile(path, document(false))
  await writeFile(path.replace('.html', '.preview.html'), document(true))
}
