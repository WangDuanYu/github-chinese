import { expect, FIXTURE_URL, offlineTest as test, repoTab } from './fixtures'

test('双语显示在真实内容脚本中切换，受限控件悬停并精确恢复', async ({ page, extension }, testInfo) => {
  await extension.setSettings({ bilingual: true, language: 'zh-CN' })
  await page.goto(FIXTURE_URL.repo)
  await expect(repoTab(page, 'issues')).toHaveText('议题')
  await page.evaluate(() => {
    const section = document.createElement('section')
    section.id = 'bilingual-fixture'
    section.innerHTML =
      '<p id="bilingual-prose">Pull requests</p><button id="bilingual-button" title="Copy">Copy</button>' +
      '<span id="bilingual-truncate" class="css-truncate-target" style="display:inline-block;max-width:44px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Issues</span>' +
      '<a id="bilingual-link-button" class="btn" style="display:inline-block;width:80px;overflow:hidden;white-space:nowrap">New issue</a>'
    document.querySelector('main')!.prepend(section)
  })
  const prose = page.locator('#bilingual-prose')
  const button = page.locator('#bilingual-button')
  await expect(prose).toHaveText('Pull requests 拉取请求')
  await expect(button).toHaveText('复制')
  await expect(button).toHaveAttribute('title', '复制')
  await expect(page.locator('#bilingual-truncate')).toHaveText('议题')
  await expect(page.locator('#bilingual-link-button')).toHaveText('新建议题')
  expect(await page.locator('#bilingual-truncate').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true)
  await button.hover()
  const tooltip = page.getByRole('tooltip')
  await expect(tooltip).toHaveText('Copy')
  const bounds = await tooltip.boundingBox()
  if (!bounds) throw new Error('原文提示未显示')
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, { steps: 12 })
  // 超过离开宿主的缓冲期后，移入提示框仍应保持可见。
  await page.waitForTimeout(220)
  await expect(tooltip).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('bilingual-tooltip.png') })
  await page.keyboard.press('Escape')
  await button.focus()
  await expect(page.getByRole('tooltip')).toHaveText(/Copy/)
  await page.mouse.move(1, 1)
  await page.waitForTimeout(220)
  await expect(button).toBeFocused()
  await expect(page.getByRole('tooltip')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await extension.setSettings({ bilingual: true, bilingualStyle: 'brackets', language: 'zh-TW' })
  await page.bringToFront()
  await expect(prose).toHaveText('拉取請求（Pull requests）')
  await extension.setSettings({ bilingual: true, translation: false })
  await page.bringToFront()
  await expect(prose).toHaveText('Pull requests')
  await expect(button).toHaveText('Copy')
  await expect(button).toHaveAttribute('title', 'Copy')
  await expect(page.locator('[data-gcn-bilingual-tooltip]')).toHaveCount(0)
})

test('双语设置保存后在浅色、深色和窄屏内完整显示', async ({ extension, extensionId }, testInfo) => {
  const options = extension.page
  await extension.setSettings({ uiLanguage: 'zh-CN', updateCheck: false })
  await options.goto(`chrome-extension://${extensionId}/options.html`)
  await options.getByRole('tab', { name: '增强设置', exact: true }).click()
  await options.getByRole('tab', { name: '中英对照', exact: true }).click()
  await options.getByRole('switch', { name: '中英对照', exact: true }).check()
  await expect.poll(() => extension.readSettings()).toMatchObject({ bilingual: true })
  await expect(options.locator('[data-test="bilingual-preview"]')).toContainText('Pull requests')
  for (const theme of ['light', 'dark'] as const) {
    await options.emulateMedia({ colorScheme: theme })
    await options.setViewportSize({ width: 1000, height: 900 })
    await options.screenshot({ path: testInfo.outputPath(`bilingual-${theme}.png`), fullPage: true })
  }
  await options.setViewportSize({ width: 360, height: 800 })
  await expect(options.getByRole('heading', { name: '对照样式' })).toBeVisible()
  expect(await options.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await options.screenshot({ path: testInfo.outputPath('bilingual-narrow.png'), fullPage: true })
})
