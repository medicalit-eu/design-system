import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

const edges = { top: 59, right: 21, bottom: 34, left: 13 }
const css = readFileSync('packages/design-tokens/shadcn-components.css', 'utf8')
const px = (value: number) => value + 'px'

/** The browser leaves out the rules that only Tailwind understands. Those of the shadcn/ui parts are plain CSS. */
const page = (body: string) => `
  <style>
    @layer components, utilities;
    ${css}
    :root {
      --safe-top: ${px(edges.top)}; --safe-right: ${px(edges.right)};
      --safe-bottom: ${px(edges.bottom)}; --safe-left: ${px(edges.left)};
    }
    @layer utilities {
      .cross { position: absolute; top: 12px; right: 12px; padding: 0; border: 0; width: 28px; height: 28px; }
      .sheet { position: fixed; box-sizing: border-box; width: 300px; height: 300px; }
      .list { height: 900px; --available-height: 500px; }
    }
  </style>
  ${body}`

const sides = {
  top: {
    inset: '0 auto auto 0',
    padding: [edges.top, edges.right, 0, edges.left],
    cross: [edges.top, edges.right],
  },
  right: {
    inset: '0 0 auto auto',
    padding: [edges.top, edges.right, edges.bottom, 0],
    cross: [edges.top, edges.right],
  },
  bottom: {
    inset: 'auto auto 0 0',
    padding: [0, edges.right, edges.bottom, edges.left],
    cross: [0, edges.right],
  },
  left: { inset: '0 auto auto 0', padding: [edges.top, 0, edges.bottom, edges.left], cross: [edges.top, 0] },
}

for (const [side, { inset, padding, cross }] of Object.entries(sides))
  test(`a sheet at the ${side} keeps its content and its cross away from the edges that it touches`, async ({
    page: tab,
  }) => {
    await tab.setContent(
      page(`<div class="sheet" style="inset: ${inset}" data-slot="sheet-content" data-side="${side}">
        <button class="cross" data-slot="sheet-close"></button></div>`),
    )
    const sheet = tab.locator('.sheet')
    await expect(sheet).toHaveCSS('padding', padding.map(px).join(' '))
    const outer = (await sheet.boundingBox())!
    const inner = (await tab.locator('.cross').boundingBox())!
    expect([inner.y - outer.y, outer.x + outer.width - inner.x - inner.width]).toEqual(
      cross.map((edge) => edge + 12),
    )
  })

for (const slot of ['dropdown-menu', 'dropdown-menu-sub', 'context-menu', 'combobox'])
  test(`a long list of ${slot} ends above the home indicator`, async ({ page: tab }) => {
    await tab.setContent(page(`<div class="list" data-slot="${slot}-content" data-side="bottom"></div>`))
    const list = tab.locator('.list')
    await expect(list).toHaveCSS('margin-bottom', px(edges.bottom))
    expect((await list.boundingBox())!.height).toBe(500 - edges.bottom)
  })
