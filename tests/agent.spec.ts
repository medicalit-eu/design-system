import { expect, test } from '@playwright/test'

// Use only the HTML at the supplied URL. No site imports or page scripts.
test('an anonymous reader can discover the guide and adapt a page and a conference roll-up', async ({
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
  const fetchLink = async (suffix: string) => {
    const target = paths.find((url) => url.endsWith(suffix))
    expect(target, suffix).toBeTruthy()
    const result = await request.get(target!.replace(canonical!, base.href))
    expect(result.ok(), target).toBeTruthy()
    return result.text()
  }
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
    let source = await fetchLink('/' + name + '.html')
    source = source.replace(/<h1[^>]*>.*?<\/h1>/s, '<h1>Open<br>forum</h1>').replace('Studio B', 'Hall 2')
    await page.setContent(source)
    await expect(page.locator('h1')).toContainText('Open')
    if (name === 'roll-up') await expect(page.locator('main')).toContainText('Hall 2')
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
