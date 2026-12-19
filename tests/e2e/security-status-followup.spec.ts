import type { Page } from '@playwright/test'
import { expect, offlineTest as test } from './fixtures'

const REPOSITORY = 'https://github.com/octo-org/hello-world'
const EDITOR_URL = `${REPOSITORY}/new/main?filename=.github%2Fworkflows%2Fcodeql.yml`
const SOURCE = 'You have unsaved changes. Do you want to discard them?'
const HTML =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Editor fixture</title></head><body class="logged-in"><main><h1>File name</h1></main></body></html>'

async function confirmMessage(page: Page, source = SOURCE, accept = false): Promise<string> {
  const dialogPromise = page.waitForEvent('dialog')
  const resultPromise = page.evaluate(message => window.confirm(message), source)
  const dialog = await dialogPromise
  const message = dialog.message()
  if (accept) await dialog.accept()
  else await dialog.dismiss()
  expect(await resultPromise).toBe(accept)
  return message
}

test('工作流编辑器的原生确认框跟随简繁、开关和路径，保留接受和取消结果', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(`${REPOSITORY}/**`, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML }))
  await page.goto(EDITOR_URL)
  await expect(page.locator('h1')).toHaveText('文件名')
  expect(await confirmMessage(page)).toBe('有未保存的更改。是否放弃？')
  expect(await confirmMessage(page, SOURCE, true)).toBe('有未保存的更改。是否放弃？')
  expect(await confirmMessage(page, 'Keep custom confirmation unchanged.')).toBe('Keep custom confirmation unchanged.')

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('h1')).toHaveText('檔案名稱')
  expect(await confirmMessage(page)).toBe('有未儲存的變更。要捨棄嗎？')

  await extension.setSettings({ translation: false, updateCheck: false })
  await expect(page.locator('h1')).toHaveText('File name')
  expect(await confirmMessage(page)).toBe(SOURCE)
  await extension.setSettings({ translation: true, language: 'zh-CN', updateCheck: false })
  await expect(page.locator('h1')).toHaveText('文件名')
  expect(await confirmMessage(page)).toBe('有未保存的更改。是否放弃？')

  await extension.setSettings({ language: 'zh-CN', excludedPaths: ['/octo-org/hello-world/new'], updateCheck: false })
  await expect.poll(async () => (await extension.status(page.url()))?.excluded).toBe(true)
  expect(await confirmMessage(page)).toBe(SOURCE)
  // 同标签页切换到不排除的编辑路径，确认框应同步读取新 pathname。
  await page.evaluate(() => history.pushState({}, '', '/octo-org/hello-world/edit/feature/branch/README.md'))
  expect(await confirmMessage(page)).toBe('有未保存的更改。是否放弃？')
  await expect(page.locator('h1')).toHaveText('文件名')
  await extension.setSettings({ enabled: false, language: 'zh-CN', updateCheck: false })
  await expect(page.locator('h1')).toHaveText('File name')
  expect(await confirmMessage(page)).toBe(SOURCE)
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await expect(page.locator('h1')).toHaveText('文件名')

  await page.goto(`${REPOSITORY}/issues`)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toContain('issues')
  expect(await confirmMessage(page)).toBe(SOURCE)
})

test('CodeQL无句点加载提示、已解决状态和动态展开按钮在构建产物中译出', async ({ page, extension }) => {
  const url = `${REPOSITORY}/security/code-scanning/tools/CodeQL/status`
  const body =
    '<main><p id="loading">Loading scanned files information <span>.</span></p><h2>All alerts are resolved.</h2><message-list><button><span class="Button-label">Show <span id="more" data-target="message-list.more">2 more</span><span id="less" data-target="message-list.less" hidden>less</span></span></button></message-list></main>'
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(url, route =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML.replace(/<main>.*<\/main>/, body) })
  )
  await page.goto(url)
  await expect(page.locator('#loading')).toHaveText('正在加载已扫描文件的信息 .')
  await expect(page.locator('h2')).toHaveText('所有警报均已解决。')
  await expect(page.locator('#more')).toHaveText('另外 2 项')
  await page.locator('#more').evaluate(element => {
    element.textContent = '2 more'
  })
  await expect(page.locator('#more')).toHaveText('另外 2 项')
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#loading')).toHaveText('正在載入已掃描檔案的資訊 .')
  await expect(page.locator('h2')).toHaveText('所有警示皆已解決。')
  await expect(page.locator('#more')).toHaveText('另外 2 項')
})

test('CodeQL设置的真实span链接说明与Dependabot筛选建议在构建产物中译出', async ({ page, extension }) => {
  const settingsUrl = `${REPOSITORY}/settings/code-scanning/default-setup`
  const snippets =
    '<main><span id="custom-build" class="sectionFieldDescription__UGN4E5" data-testid="custom-build-configuration-info">* These languages may <a data-component="Link" data-inline="true" href="https://docs.github.com/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/codeql-code-scanning-for-compiled-languages">require a custom build configuration</a> for a successful setup.</span><span id="queries" class="sectionFieldDescription__UiFW57">Select the <a data-component="Link" data-inline="true" href="https://docs.github.com/code-security/code-scanning/managing-your-code-scanning-configuration/codeql-query-suites">group of CodeQL queries</a> to run against your code</span><span id="threat" class="threatModelDescription__Md6CEE">Select the sources of <a data-component="Link" data-inline="true" href="https://docs.github.com/code-security/code-scanning/managing-your-code-scanning-configuration/editing-your-configuration-of-default-setup#including-local-sources-of-tainted-data-in-default-setup">tainted data</a> that may pose a risk to this application.</span></main>'
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(settingsUrl, route =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML.replace(/<main>.*<\/main>/, snippets) })
  )
  await page.goto(settingsUrl)
  await expect(page.locator('#custom-build')).not.toContainText('These languages')
  await expect(page.locator('#queries')).not.toContainText('Select the')
  await expect(page.locator('#threat')).not.toContainText('Select the')
  await expect(page.locator('#queries a')).toHaveAttribute(
    'href',
    'https://docs.github.com/code-security/code-scanning/managing-your-code-scanning-configuration/codeql-query-suites'
  )

  const dependabotUrl = `${REPOSITORY}/security/dependabot?q=is%3Aclosed`
  const suggestions =
    '<main><ul role="listbox"><li id="qualifier" role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="Topic, Filter, Filter by repository topic"><span data-component="ActionList.Item.Label"><span>Topic</span></span></li><li id="package" role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="Topic, 3 alerts, Package"><span data-component="ActionList.Item.Label"><span>Topic</span></span></li><li id="exclude" role="option" data-component="ActionList.Item" data-telemetry-action="shared.filter.select_suggestion" aria-label="Exclude"><svg class="octicon octicon-no-entry"></svg><span data-component="ActionList.Item.Label"><span>Exclude</span></span></li></ul></main>'
  await page.route(dependabotUrl, route =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML.replace(/<main>.*<\/main>/, suggestions) })
  )
  await page.goto(dependabotUrl)
  await expect(page.locator('#qualifier')).toHaveText('主题')
  await expect(page.locator('#qualifier')).not.toHaveAttribute('aria-label', 'Topic, Filter, Filter by repository topic')
  await expect(page.locator('#package')).toHaveText('Topic')
  await expect(page.locator('#package')).toHaveAttribute('aria-label', 'Topic, 3 alerts, Package')
  await expect(page.locator('#exclude')).toHaveText('排除')
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#qualifier')).toHaveText('主題')
  await expect(page.locator('#exclude')).toHaveText('排除')
  await expect(page.locator('#package')).toHaveText('Topic')
})
