import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { strFromU8, unzipSync } from 'fflate'

// Use only the HTML at the supplied URL. No site imports or page scripts.
test('the homepage alone leads to the brand rules and editable sources for Word, web and roll-ups', async ({
  request,
  baseURL,
  browser,
}) => {
  const base = new URL(baseURL!)
  const home = await request.get(base.href)
  const html = await home.text()
  const guidePath = html.match(/href="([^"]*design-system\.md)"/)?.[1]
  expect(guidePath).toBeTruthy()
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1]
  expect(canonical).toBeTruthy()
  const index = html.match(/href="([^"]*llms\.txt)"/)?.[1]
  const readme = await request.get(new URL(index!, base).href)
  expect(await readme.text()).toContain(new URL('design-system.md', canonical).href)
  const guide = await (await request.get(new URL(guidePath!, base).href)).text()
  const paths = Array.from(guide.matchAll(/\]\((https?:\/\/[^)]+)\)/g), (m) => m[1]).filter((url) =>
    url.startsWith(canonical!),
  )
  const fetchAsset = async (suffix: string) => {
    const target = paths.find((url) => url.endsWith(suffix))
    expect(target, suffix).toBeTruthy()
    const result = await request.get(target!.replace(canonical!, base.href))
    expect(result.ok(), target).toBeTruthy()
    return result
  }
  const fetchLink = async (suffix: string) => (await fetchAsset(suffix)).text()
  for (const output of ['Word document', 'Conference roll-up', 'Public website', 'Application interface'])
    expect(guide).toContain('### ' + output)
  expect(guide).toContain('linear-gradient(90deg, #50000D 0%, #E50025 50%, #FC062E 100%)')
  const word = unzipSync(await (await fetchAsset('/NG-SOS.dotx')).body())
  expect(strFromU8(word['[Content_Types].xml'])).toContain('wordprocessingml.template.main+xml')
  expect(strFromU8(word['word/styles.xml'])).toContain('Arial')
  const rollups = unzipSync(await (await fetchAsset('/ng-sos-roll-ups.zip')).body())
  const rollup = strFromU8(rollups['roll-up-platform.html'])
  expect(rollup).not.toMatch(/<img class="(zachranka|vodafone-foundation)"/)
  expect(guide).toContain('N width')
  expect(guide).toContain('supplier')
  expect(guide).toContain('Proposed')
  const tokens = JSON.parse(await fetchLink('.tokens.json'))
  const css = await fetchLink('tokens.css')
  expect(css).toContain(tokens.color['primary-red'].$value.hex)
  const vectors = paths.filter((p) => p.endsWith('.svg'))
  for (const path of vectors) expect(await fetchLink(path)).toContain('<svg')
  const page = await browser.newPage({ javaScriptEnabled: false })
  for (const name of ['web', 'roll-up']) {
    let source = name === 'roll-up' ? rollup : await fetchLink('/web.html')
    source = source
      .replace(/<h1[^>]*>.*?<\/h1>/s, '<h1>Open<br>forum</h1>')
      .replace('Světově unikátní řešení<br>pro operační střediska.', 'Hall 2 · 14:30')
    await page.setContent(source)
    await expect(page.locator('h1')).toContainText('Open')
    if (name === 'roll-up') await expect(page.locator('.stand-lead [lang]:visible')).toContainText('Hall 2')
    expect(await page.locator('main').evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    const preferred = name === 'web' ? ['primary-on-light'] : ['white-on-dark', 'primary-on-light']
    const variant = preferred.find((id) => vectors.some((url) => url.endsWith(id + '.svg')))
    if (variant) await expect(page.locator('.mark')).toHaveAttribute('data-variant', variant)
    else await expect(page.locator('.mark')).toHaveCount(0)
    if (name === 'roll-up')
      expect((await page.pdf({ preferCSSPageSize: true, printBackground: true })).length).toBeGreaterThan(
        1000,
      )
  }
  await page.close()
})

test('the agent page offers the current Claude skill ZIP and installation docs', async ({
  page,
  request,
}) => {
  await page.goto('agents/')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download Claude skill (ZIP)' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('ng-sos-design.zip')
  const files = unzipSync(await readFile(await download.path()))
  expect(Object.keys(files)).toEqual(['ng-sos-design/SKILL.md'])
  const skill = await request.get('SKILL.md')
  expect(skill.ok()).toBe(true)
  expect(Buffer.from(files['ng-sos-design/SKILL.md'])).toEqual(await skill.body())
  await expect(page.getByRole('link', { name: 'Claude skills documentation' })).toHaveAttribute(
    'href',
    'https://support.claude.com/en/articles/12512180-use-skills-in-claude',
  )
  await expect(page.getByRole('link', { name: 'Codex skills documentation' })).toHaveAttribute(
    'href',
    'https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills',
  )
})

test('the public core leads an agent to a separate application guide', async ({ request, baseURL }) => {
  const read = async (path: string) => {
    const response = await request.get(new URL(path, baseURL).href)
    expect(response.ok(), path).toBeTruthy()
    return response.text()
  }
  const index = await read('llms.txt')
  const guide = await read('design-system.md')
  const skill = await read('SKILL.md')
  const template = await read('application-guide.md')
  for (const path of ['core-and-apps/', 'applications/', 'application-guide.md']) {
    expect(index).toContain('/' + path)
    expect(guide).toContain('/' + path)
    expect(skill).toContain('/' + path)
    expect((await read(path)).length).toBeGreaterThan(200)
  }
  for (const source of [guide, skill, index]) {
    expect(source).not.toMatch(
      /500\s*px|762\s*[×x]\s*551\s*px|93\s*px|portal-workspace--|Date from, Date to|For dispatcher tools start/i,
    )
  }
  for (const source of [guide, skill]) {
    expect(source).toContain('Identify the application')
    expect(source).toContain('The core governs fixed rules')
    expect(source).toContain('The application guide governs approved overrides')
  }
  for (const heading of ['Core version', 'Overrides', 'Local patterns', 'Exceptions'])
    expect(template).toContain('## ' + heading)
  const path = index.match(/\(([^)]+\/tokens\/v[\d.]+\/)app\.json\)/)?.[1]
  expect(path).toBeTruthy()
  const directory = 'tokens/' + path!.split('/tokens/')[1]
  for (const format of ['app.css', '_app.scss', 'app.json', 'app.ts'])
    expect(await read(directory + format)).toContain('#384951')
  const source = JSON.parse(await read(directory + 'ng-sos.tokens.json'))
  for (const [key, token] of Object.entries(source.app)) {
    if (key.startsWith('$')) continue
    const level = (token as { $extensions: Record<string, { override: string }> }).$extensions['dev.ng-sos']
      .override
    const line = guide.split('\n').find((row) => row.includes('(`' + level + '`)'))
    expect(line).toContain('`app.' + key + '`')
  }
})

test('agents find the brand fonts and one authoritative Arial Word template', async ({ request }) => {
  const read = async (path: string) => {
    const response = await request.get(path)
    expect(response.ok(), path).toBe(true)
    return response.text()
  }
  const [index, guide, skill, page] = await Promise.all(
    ['llms.txt', 'design-system.md', 'SKILL.md', 'foundations/typography/'].map(read),
  )
  const canonical = page.match(/rel="canonical" href="([^"]+)"/)?.[1]
  expect(canonical).toBeTruthy()
  const root = new URL('../../', canonical)
  const fonts = 'downloads/type-lab/v1/'
  const kit = fonts + 'ng-sos-brand-fonts.zip'
  const template = 'type-examples/NG-SOS.dotx'
  const templateURL = new URL(template, root).href
  for (const text of [index, guide, skill]) {
    expect([...new Set(text.match(/https?:\/\/[^)\s]+\.do[ct]x/gi))]).toEqual([templateURL])
    expect(text).toContain('Czech A4 template')
    expect(text).toContain('Word styles')
    expect(text).toContain(canonical + '#documents')
    expect(text).toMatch(/Arial.*shared editable.*Microsoft 365/)
    expect(text).not.toContain('three-minute overview')
    expect(text).toContain(new URL(kit, root).href)
    for (const name of ['NG-SOS Sans', 'NG-SOS Signal', 'NG-SOS Compact', 'Space Mono']) {
      expect(text).toContain(name)
    }
    expect(text).toContain('Application typography follows the app theme')
    expect(text).toContain('approved SVG')
    expect(text).toContain('NG-SOS Office 0.920 is archived design research only')
  }
  const response = await request.get(template)
  expect(response.ok()).toBe(true)
  const files = unzipSync(await response.body())
  expect(strFromU8(files['[Content_Types].xml'])).toContain('wordprocessingml.template.main+xml')
  const styles = strFromU8(files['word/styles.xml'])
  for (const id of [
    'Normal',
    'Title',
    'Subtitle',
    'Heading1',
    'Heading2',
    'Heading3',
    'ListBullet',
    'ListNumber',
    'Caption',
    'NGSOSTable',
  ]) {
    expect(styles).toContain('w:styleId="' + id + '"')
  }
  expect(styles).toContain('w:ascii="Arial"')
  expect(styles).not.toMatch(/w:(ascii|hAnsi|cs|eastAsia)="(?!Arial")|w:(ascii|hAnsi)Theme=/)
  expect(Object.keys(files).some((path) => /vbaProject|word\/fonts\//i.test(path))).toBe(false)
  const footer = strFromU8(files['word/footer1.xml'])
  expect(footer).toContain('PAGE')
  expect(footer).toContain('NUMPAGES')
  expect(guide).toContain('NG-SOS Dispatch 0.100')
  const ids = ['try', 'letters', 'documents', 'portal', 'logotype', 'manual', 'downloads', 'get-fonts']
  for (const id of ids) {
    expect(guide).toContain(canonical + '#' + id)
    expect(page).toContain(`id="${id}"`)
  }
  const brand = await request.get(kit)
  expect(brand.ok()).toBe(true)
  const entries = unzipSync(await brand.body())
  for (const family of ['sans', 'signal', 'compact']) {
    const path = fonts + family + '/fonts.css'
    expect(guide).toContain(new URL(path, root).href)
    expect(guide).toContain('var(--ng-font-' + family + ')')
    expect(await read(path)).toBe(strFromU8(entries[family + '/fonts.css']))
  }
  expect(guide).toContain(new URL(fonts + 'ng-sos-type-lab.zip', root).href)
})

test('agent sources provide the same app defaults and a versioned shadcn adapter', async ({ request }) => {
  for (const name of ['llms.txt', 'SKILL.md', 'design-system.md']) {
    const text = await (await request.get(name)).text()
    expect(text).toContain('Reserve red buttons for destructive actions')
    expect(text).toContain('/core-and-apps/#appearance')
    expect(text).toContain('/tokens/v2.4.0/shadcn.css')
    expect(text).toContain('/tokens/v2.4.0/app.css')
    expect(text).toContain('/tokens/v2.4.0/shadcn-components.css')
  }
  const adapter = await (await request.get('tokens/v2.4.0/shadcn.css')).text()
  expect(adapter).toContain('--primary: var(--ng-app-action)')
  expect(adapter).toContain('--sidebar: var(--ng-app-navigation)')
  expect(adapter).toContain('--radius-xl: var(--ng-app-card-radius)')
  expect(adapter).not.toMatch(/#[0-9a-f]{6}/i)
})
