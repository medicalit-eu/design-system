import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import { site } from './src/data/site.mjs'

export default defineConfig({
  output: 'static',
  site: site.origin,
  base: site.pathname,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react()],
})
