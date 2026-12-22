import { url, to } from '../data/site.mjs'

export function GET() {
  return new Response(`User-agent: *\nAllow: ${to()}\nSitemap: ${url('sitemap.xml')}\n`)
}
