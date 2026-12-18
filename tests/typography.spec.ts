import { expect, test } from '@playwright/test'

test('the three exact styles can be checked locally without sending results', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('foundations/typography/#check-fonts')
  const panel = page.locator('#check-fonts')
  const check = panel.getByRole('button', { name: 'Check local fonts' })
  await expect(check).toBeVisible()
  await expect(panel.getByText('Unchecked')).toHaveCount(3)
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await context.setOffline(true)
  await check.press('Enter')
  await expect(panel.getByRole('status')).toContainText(/^[0-3] of 3 styles detected/)
  await expect(panel.getByText(/^(Available|Undetected)$/)).toHaveCount(3)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  expect(requests).toEqual([])
})

test('the font check distinguishes individual styles and handles reactivation', async ({ page }) => {
  await page.addInitScript(() => {
    let calls = 0
    FontFace.prototype.load = async function () {
      if (this.family === 'LocalArticulatCheck' && ++calls === 2) throw new Error('test missing face')
      return this
    }
  })
  await page.goto('foundations/typography/')
  const panel = page.locator('#check-fonts')
  const check = panel.getByRole('button', { name: 'Check local fonts' })
  await check.click()
  await expect(panel.locator('[data-face="ArticulatCF-Medium"]')).toContainText('Undetected')
  await expect(panel.getByRole('status')).toContainText('2 of 3')
  await check.click()
  await expect(panel.getByRole('status')).toContainText('3 of 3')
})
