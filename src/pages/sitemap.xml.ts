import { url } from '../data/site.mjs'
import { menu } from '../data/content.mjs'
import { templates } from '../templates/index.mjs'

export function GET() {
  const paths = new Set([
    ...menu.flatMap(({ items }) => items.map((item) => item[1])),
    ...templates.map(({ id }) => 'templates/' + id + '/'),
    'brand/cs/',
    'media/cs/',
    'portal/typography/',
    'portal/typography/cs/',
  ])
  const entries = Array.from(paths, (path) => '<url><loc>' + url(path) + '</loc></url>')
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      entries.join('\n') +
      '\n</urlset>\n',
    { headers: { 'Content-Type': 'application/xml' } },
  )
}
