import { readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'

// The guide, downloadable workspace and Storybook all render the same component.
export async function writeWorkspace(path, item, tokens, master, fonts) {
  // The white icon sits directly on the red header beside a visible example name. Press marks are distributed separately.
  const glyph = await readFile('public/app-icon-white.svg')
  await writeFile(
    'src/generated/app-icon.json',
    JSON.stringify({ src: 'data:image/svg+xml;base64,' + glyph.toString('base64') }),
  )
  const options = { bundle: true, jsx: 'automatic', loader: { '.css': 'empty' } }
  await build({
    ...options,
    entryPoints: ['src/product/Workspace.tsx'],
    platform: 'node',
    format: 'esm',
    packages: 'external',
    outfile: 'src/generated/workspace-ssr.mjs',
  })
  const { Workspace, sampleDocuments } = await import('../src/generated/workspace-ssr.mjs')
  const markup = renderToString(createElement(Workspace))
  const bundle = await build({
    ...options,
    stdin: {
      contents: `import { createRoot } from 'react-dom/client'
        import { createElement } from 'react'
        import { Workspace } from './src/product/Workspace.tsx'
        const documents = JSON.parse(document.getElementById('sample-documents').textContent)
        createRoot(document.getElementById('workspace')).render(createElement(Workspace, { documents }))`,
      resolveDir: process.cwd(),
    },
    platform: 'browser',
    format: 'iife',
    minify: true,
    write: false,
    legalComments: 'inline',
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const notices = await Promise.all(
    ['lucide-react', 'react', 'react-dom', 'scheduler'].map(
      async (name) => name + '\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8')),
    ),
  )
  const styles = (
    await Promise.all(
      ['src/generated/tenant.css', 'src/product/controls.css', 'src/product/workspace.css'].map((file) =>
        readFile(file, 'utf8'),
      ),
    )
  ).join('\n')
  function document(preview) {
    return `<!doctype html>
<html lang="en" data-ng-theme="auto">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="light dark">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>NG-SOS Library · Proposed app patterns</title>
${
  preview
    ? ''
    : `<!-- EDIT HERE. Change only fictional documents. Use a unique id, title, category,
     updated label, summary and a list of tasks for each document. -->
<script type="application/json" id="sample-documents">
${JSON.stringify(sampleDocuments, null, 2).replaceAll('<', '\\u003c')}
</script>`
}
${fonts}
<style>
${tokens}
body { margin: 0; font: 1rem/1.5 var(--ng-app-font); color: var(--ng-app-text); background: var(--ng-app-surface-subtle) }
main { margin:auto; max-width: 70rem; padding: clamp(var(--ng-app-gap), 4vw, var(--ng-space-10)); }
h1 { position:absolute; width:1px; height:1px; margin:0; clip-path:inset(50%); overflow:hidden }
.guide { padding:1rem; max-width:50rem; margin:auto; overflow-wrap:anywhere }
.guide summary { color:var(--ng-app-action-text); font-weight:600; cursor:pointer }
.guide summary:focus-visible { outline:3px solid var(--ng-app-focus); outline-offset:3px }
${styles}
${
  preview
    ? `body { overflow:hidden; position:fixed; inset:0 }
main { box-sizing:border-box; max-width:none; width:${item.width}px; transform-origin:top left; transform:scale(calc(100vw / ${item.width}px)) }

.guide { display:none }`
    : ''
}
</style>
</head>
<body>
<main><h1>NG-SOS Library · Proposed app patterns</h1><div id="workspace">${markup}</div></main>
<footer class="guide">
<details><summary>Proposed · Edit this workspace</summary>
<p>Save this file, open it in a text editor and find “EDIT HERE”. Edit the fictional documents in JSON and reopen the file with JavaScript enabled. Without scripts you see the original example. Choose a state to try loading, empty results and recovery. The tenant switch affects only the header.</p>
<p>${item.logo} ${item.typography} ${item.spacing}</p>
<p>${master.terms ?? ''} ${item.exportGuide}</p>
<p>NG-SOS Sans with Czech glyphs, Lucide and React are included. License notices are in the HTML source.</p>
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
