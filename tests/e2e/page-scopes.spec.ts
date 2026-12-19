import { expect, offlineTest as test } from './fixtures'

const PROJECT_URL = 'https://github.com/orgs/octo-org/projects/989/views/4'
const PROJECT_PANE_URL = `${PROJECT_URL}?pane=issue&itemId=45353671&issue=octo-org%7Chello-world%7C737`
const REPOSITORY_URL = 'https://github.com/octo-org/hello-world'
const INSIGHTS_URL = `${REPOSITORY_URL}/insights`

/** 固定节点保留在 DOM 中，只改地址以模拟 Projects 通过查询参数切换议题侧栏。 */
const PROJECT_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Priority Table · Fixture project</title></head>
<body class="logged-in"><main><projects-v2 id="memex-root">
  <div class="topBar__fixture"><h1 class="SanitizedHtml__fixture" id="project-name">No milestone</h1></div>
  <span class="viewNameText__3zlGDN selectedViewNameText__N_-MJJ" id="view-name">Priority Table</span>
  <span class="viewNameText__fixture" id="custom-view-name">Not subscribed</span>
  <section aria-label="Issue pane">
    <h1 class="markdown-title" id="issue-title">No milestone</h1>
    <div class="markdown-body" id="user-body">Not subscribed</div>
    <h3 class="SectionHeaderTitle__dackeX headingReadonly__Oqs48-" id="relationships">Relationships</h3>
    <span class="issueFieldValueText__AruN-Y hasValue__08-mQf" id="no-date">No date</span>
    <button id="subscription">Not subscribed</button>
    <h3 class="remainingItemsHeading__DW2RIn" id="remaining"><span>37</span><span> remaining <span>items</span></span></h3>
  </section>
</projects-v2></main></body></html>`

/** Quantity 在 insights 内是图表轴标题；用户正文中的同形文字照旧不译。 */
const INSIGHTS_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Fixture repository</title></head>
<body class="logged-in"><main>
  <h2 id="insights-probe">Quantity</h2>
  <div class="markdown-body" id="insights-user-body">Quantity</div>
</main></body></html>`

/** 在真实历史导航的 popstate 后逐帧取样，检查目标作用域的译文不会短暂闪回原文。 */
async function captureTraversalText(page: import('@playwright/test').Page, selector: string): Promise<void> {
  await page.evaluate(targetSelector => {
    const target = window as Window & { __gcnTraversalFrames?: string[] }
    target.__gcnTraversalFrames = []
    window.addEventListener(
      'popstate',
      () => {
        let count = 0
        const sample = (): void => {
          target.__gcnTraversalFrames?.push(document.querySelector(targetSelector)?.textContent?.trim() ?? '')
          if (++count < 10) requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      },
      { once: true }
    )
  }, selector)
}

async function traversalFrames(page: import('@playwright/test').Page): Promise<string[]> {
  await page.waitForTimeout(200)
  return page.evaluate(() => (window as Window & { __gcnTraversalFrames?: string[] }).__gcnTraversalFrames ?? [])
}

test('Projects 仅查询参数切换议题作用域，前进后退与翻译开关均保留用户自定义名称', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', uiLanguage: 'zh-CN', updateCheck: false })
  let documentRequests = 0
  await page.route(`${PROJECT_URL}*`, route => {
    documentRequests++
    return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: PROJECT_HTML })
  })
  await page.goto(PROJECT_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'organization', 'projects'])
  await expect(page.locator('#subscription')).toHaveText('Not subscribed')
  await expect(page.locator('#no-date')).toHaveText('No date')

  // 不插入、替换或改写任何节点：查询参数变化本身必须让真实内容脚本重算作用域。
  await page.evaluate(url => {
    history.pushState({}, '', url)
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
  }, PROJECT_PANE_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'organization', 'projects', 'issues'])
  await expect(page.locator('#subscription')).toHaveText('未订阅')
  await expect(page.locator('#relationships')).toHaveText('关系')
  await expect(page.locator('#no-date')).toHaveText('无日期')
  await expect(page.locator('#remaining')).toHaveText('还有 37 项')
  await expect(page.locator('#project-name')).toHaveText('No milestone')
  await expect(page.locator('#view-name')).toHaveText('Priority Table')
  await expect(page.locator('#custom-view-name')).toHaveText('Not subscribed')
  await expect(page.locator('#issue-title')).toHaveText('No milestone')
  await expect(page.locator('#user-body')).toHaveText('Not subscribed')

  await extension.setSettings({ language: 'zh-CN', translation: false, updateCheck: false })
  await expect(page.locator('#subscription')).toHaveText('Not subscribed')
  await expect(page.locator('#remaining')).toHaveText('37 remaining items')
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await expect(page.locator('#subscription')).toHaveText('未订阅')
  await expect(page.locator('#remaining')).toHaveText('还有 37 项')

  await page.evaluate(url => {
    history.pushState({}, '', url)
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
  }, PROJECT_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'organization', 'projects'])
  await expect(page.locator('#subscription')).toHaveText('Not subscribed')
  await expect(page.locator('#no-date')).toHaveText('No date')
  await captureTraversalText(page, '#subscription')
  await page.goBack()
  await expect(page).toHaveURL(PROJECT_PANE_URL)
  await expect(page.locator('#subscription')).toHaveText('未订阅')
  expect(await traversalFrames(page)).toEqual(Array(10).fill('未订阅'))
  await captureTraversalText(page, '#subscription')
  await page.goForward()
  await expect(page).toHaveURL(PROJECT_URL)
  await expect(page.locator('#subscription')).toHaveText('Not subscribed')
  expect(await traversalFrames(page)).toEqual(Array(10).fill('Not subscribed'))
  await expect(page.locator('#view-name')).toHaveText('Priority Table')
  await expect(page.locator('#custom-view-name')).toHaveText('Not subscribed')
  expect(documentRequests).toBe(1)
})

test('仓库 /insights 启用洞察词典，软导航离开后恢复原文且正文始终不译', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(INSIGHTS_URL, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: INSIGHTS_HTML }))
  await page.goto(INSIGHTS_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'insights'])
  await expect(page.locator('#insights-probe')).toHaveText('数量')
  await expect(page.locator('#insights-user-body')).toHaveText('Quantity')

  await page.evaluate(url => {
    history.pushState({}, '', url)
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
  }, REPOSITORY_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'code'])
  await expect(page.locator('#insights-probe')).toHaveText('Quantity')
  await page.goBack()
  await expect(page.locator('#insights-probe')).toHaveText('数量')
  await expect(page.locator('#insights-user-body')).toHaveText('Quantity')
})
