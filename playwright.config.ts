import { defineConfig } from '@playwright/test'
import { site } from './src/data/site.mjs'

const baseURL = process.env.TEST_URL || 'http://127.0.0.1:4321' + site.pathname
export default defineConfig({
  testDir: './tests',
  use: { baseURL, browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4321 --ignore-lock',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
  retries: process.env.CI ? 1 : 0,
  workers: 3,
  timeout: 60000,
  reporter: 'list',
})
