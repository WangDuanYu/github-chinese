import { expect, FIXTURE_URL, offlineTest as test, waitForSimulation } from './fixtures'

const PULL_PATH = '/octo-org/hello-world/pull/1?overview=true'
const CHECK_HREF = '/octo-org/hello-world/pull/1/checks?check_run_id=123'
const CURSOR_NAME = 'Cursor Security Agent: Security Reviewer'
const CASTLE = 'Checking if your PR is in another castle…'
const COUNCIL = 'Consulting the commit council…'
const PIPELINES = 'Reticulating CI pipelines…'
const CLEAN_CODE = 'No new alerts in code changed by this pull request'

/** PR 概述的迷你状态、受保护检查标题和状态描述均沿用线上节点边界。 */
const PR_HTML = `
  <button id="checks-button" aria-label="7 workflow approvals pending, 18 required pending. Collapse checks"><span id="checks-summary">7 workflow approvals pending, 18 required pending</span></button>
  <span id="checks-sr" class="sr-only">18 required checks pending, 7 workflow approvals pending</span>
  <button id="comments-button" aria-label="3 unresolved. Expand comments"><span id="comments-summary">3 unresolved</span></button>
  <span id="comments-sr" class="sr-only">3 unresolved comments</span>
  <span id="scanning-summary">${CLEAN_CODE}</span>
  <div id="loading-castle" data-testid="for-you-item-title">${CASTLE}</div>
  <div id="loading-council" data-testid="for-you-item-title">${COUNCIL}</div>
  <div id="loading-pipelines" data-testid="for-you-item-title">${PIPELINES}</div>
  <div data-listview-component="items-list">
    <div data-listview-item-title-container="true">
      <h4 id="cursor-heading"><a id="cursor-link" href="${CHECK_HREF}" data-action="view_check_details"><span id="cursor-name">${CURSOR_NAME}</span></a></h4>
      <span id="cursor-description" class="titleDescription__0NyLaH"><span id="cursor-status">Successful in 8m</span> — ${CURSOR_NAME}</span>
    </div>
    <div data-listview-item-title-container="true">
      <h4><a href="${CHECK_HREF}" data-action="view_check_details"><span id="custom-check">Warning</span></a></h4>
      <span id="secrets-description" class="titleDescription__0NyLaH"><span id="secrets-status">Successful in 8m</span> — No secrets detected ✅</span>
    </div>
    <div data-listview-item-title-container="true">
      <h4><a href="${CHECK_HREF}" data-action="view_check_details"><span id="similar-check">${CURSOR_NAME} nightly</span></a></h4>
      <span id="cla-description" class="titleDescription__0NyLaH"><span id="cla-status">Successful in 8m</span> — All CLA requirements met.</span>
    </div>
  </div>
  <p id="outside-description">— No secrets detected ✅</p>
  <div class="markdown-body" id="user-body">
    <p id="user-summary">7 workflow approvals pending, 18 required pending</p>
    <div data-testid="for-you-item-title" id="user-loading">${CASTLE}</div>
    <div data-listview-component="items-list"><div data-listview-item-title-container="true"><h4><a href="${CHECK_HREF}" data-action="view_check_details"><span id="user-check">${CURSOR_NAME}</span></a></h4></div></div>
    <span class="titleDescription__0NyLaH" id="user-description">— No secrets detected ✅</span>
  </div>
`

test('PR 实际状态变体经软导航和动态重绘译出简繁，保留检查名称边界并还原最新原文', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(FIXTURE_URL.repo)
  await waitForSimulation(page)
  await page.evaluate(
    ({ html, path }) => {
      history.pushState({}, '', path)
      const panel = document.createElement('section')
      panel.innerHTML = html
      document.querySelector('main')!.replaceChildren(panel)
      document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
    },
    { html: PR_HTML, path: PULL_PATH }
  )
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'pulls'])
  const originalNodes = await page.evaluateHandle(() => ({
    heading: document.querySelector('#cursor-heading'),
    link: document.querySelector('#cursor-link'),
    name: document.querySelector('#cursor-name'),
    summary: document.querySelector('#checks-summary'),
    description: document.querySelector('#cursor-description'),
    status: document.querySelector('#cursor-status')
  }))
  const description = (id: string): Promise<string | null | undefined> =>
    page.locator(`#${id}`).evaluate(element => element.lastChild?.textContent)

  await expect(page.locator('#checks-summary')).toHaveText('7 个工作流等待批准、18 个必需检查挂起')
  await expect(page.locator('#checks-button')).toHaveAttribute('aria-label', '7 个工作流等待批准、18 个必需检查挂起。折叠检查')
  await expect(page.locator('#checks-sr')).toHaveText('18 个必需检查挂起、7 个工作流等待批准')
  await expect(page.locator('#comments-summary')).toHaveText('3 条未解决的评论')
  await expect(page.locator('#comments-button')).toHaveAttribute('aria-label', '3 条未解决的评论。展开评论')
  await expect(page.locator('#comments-sr')).toHaveText('3 条未解决的评论')
  await expect(page.locator('#scanning-summary')).toHaveText('此拉取请求更改的代码中没有新警报')
  await expect(page.locator('#loading-castle')).toHaveText('正在检查你的 PR 是否在另一座城堡…')
  await expect(page.locator('#loading-council')).toHaveText('正在征询提交顾问团…')
  await expect(page.locator('#loading-pipelines')).toHaveText('正在梳理 CI 流水线…')
  await expect(page.locator('#cursor-name')).toHaveText('Cursor 安全智能体：安全审查者')
  await expect.poll(() => description('cursor-description')).toBe(' — Cursor 安全智能体：安全审查者')
  await expect.poll(() => description('secrets-description')).toBe(' — 未检测到机密 ✅')
  await expect.poll(() => description('cla-description')).toBe(' — 已满足所有 CLA 要求。')
  await expect(page.locator('#cursor-status')).toHaveText('成功用时 8分钟')

  await page.evaluate(
    ({ name, castle, council, pipelines }) => {
      document.querySelector('#checks-summary')!.firstChild!.textContent = '2 workflow approvals pending, 5 required pending'
      document
        .querySelector('#checks-button')!
        .setAttribute('aria-label', '2 workflow approvals pending, 5 required pending. Expand checks')
      document.querySelector('#checks-sr')!.textContent = '5 required checks pending, 2 workflow approvals pending'
      document.querySelector('#comments-summary')!.textContent = '1 unresolved'
      document.querySelector('#comments-button')!.setAttribute('aria-label', '1 unresolved. Collapse comments')
      document.querySelector('#comments-sr')!.textContent = '1 unresolved comment'
      document.querySelector('#loading-castle')!.textContent = council
      document.querySelector('#loading-council')!.textContent = pipelines
      document.querySelector('#loading-pipelines')!.textContent = castle
      document.querySelector('#cursor-name')!.textContent = name
      document.querySelector('#cursor-description')!.lastChild!.textContent = ` — ${name}`
      document.querySelector('#secrets-description')!.lastChild!.textContent = ' — No secrets detected ✅'
      document.querySelector('#cla-description')!.lastChild!.textContent = ' — All CLA requirements met.'
    },
    { name: CURSOR_NAME, castle: CASTLE, council: COUNCIL, pipelines: PIPELINES }
  )
  await expect(page.locator('#checks-summary')).toHaveText('2 个工作流等待批准、5 个必需检查挂起')
  await expect(page.locator('#checks-button')).toHaveAttribute('aria-label', '2 个工作流等待批准、5 个必需检查挂起。展开检查')
  await expect(page.locator('#checks-sr')).toHaveText('5 个必需检查挂起、2 个工作流等待批准')
  await expect(page.locator('#comments-summary')).toHaveText('1 条未解决的评论')
  await expect(page.locator('#comments-button')).toHaveAttribute('aria-label', '1 条未解决的评论。折叠评论')
  await expect(page.locator('#comments-sr')).toHaveText('1 条未解决的评论')
  await expect(page.locator('#loading-castle')).toHaveText('正在征询提交顾问团…')
  await expect(page.locator('#loading-council')).toHaveText('正在梳理 CI 流水线…')
  await expect(page.locator('#loading-pipelines')).toHaveText('正在检查你的 PR 是否在另一座城堡…')
  await expect(page.locator('#cursor-name')).toHaveText('Cursor 安全智能体：安全审查者')
  await expect.poll(() => description('cursor-description')).toBe(' — Cursor 安全智能体：安全审查者')
  await expect.poll(() => description('secrets-description')).toBe(' — 未检测到机密 ✅')
  await expect.poll(() => description('cla-description')).toBe(' — 已满足所有 CLA 要求。')

  // 同一个受保护标题被 React 写成任意检查名后保持原文，再写回精确白名单名称时重新翻译。
  await page.locator('#cursor-name').evaluate(element => {
    element.textContent = 'Warning'
  })
  await expect(page.locator('#cursor-name')).toHaveText('Warning')
  await page.locator('#cursor-name').evaluate((element, name) => {
    element.textContent = name
  }, CURSOR_NAME)
  await expect(page.locator('#cursor-name')).toHaveText('Cursor 安全智能体：安全审查者')

  // 整个标题搬入代码区域时恢复原文，回到检查列表后重新翻译。
  await page.locator('#cursor-heading').evaluate(heading => {
    const code = document.createElement('pre')
    code.id = 'relocated-check'
    document.querySelector('main')!.append(code)
    code.append(heading)
  })
  await expect(page.locator('#cursor-name')).toHaveText(CURSOR_NAME)
  await page.locator('#cursor-heading').evaluate(heading => {
    document.querySelector('#cursor-description')!.parentElement!.prepend(heading)
    document.querySelector('#relocated-check')!.remove()
  })
  await expect(page.locator('#cursor-name')).toHaveText('Cursor 安全智能体：安全审查者')

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#checks-summary')).toHaveText('2 個工作流程等待核准、5 個必要檢查擱置中')
  await expect(page.locator('#checks-button')).toHaveAttribute('aria-label', '2 個工作流程等待核准、5 個必要檢查擱置中。展開檢查')
  await expect(page.locator('#checks-sr')).toHaveText('5 個必要檢查擱置中、2 個工作流程等待核准')
  await expect(page.locator('#comments-summary')).toHaveText('1 則未解決的留言')
  await expect(page.locator('#comments-button')).toHaveAttribute('aria-label', '1 則未解決的留言。摺疊留言')
  await expect(page.locator('#comments-sr')).toHaveText('1 則未解決的留言')
  await expect(page.locator('#scanning-summary')).toHaveText('此拉取請求變更的程式碼中沒有新警示')
  await expect(page.locator('#loading-castle')).toHaveText('正在徵詢提交顧問團…')
  await expect(page.locator('#loading-council')).toHaveText('正在整理 CI 管線…')
  await expect(page.locator('#loading-pipelines')).toHaveText('正在檢查你的 PR 是否在另一座城堡…')
  await expect(page.locator('#cursor-name')).toHaveText('Cursor 安全性代理：安全性審查者')
  await expect.poll(() => description('cursor-description')).toBe(' — Cursor 安全性代理：安全性審查者')
  await expect.poll(() => description('secrets-description')).toBe(' — 未偵測到機密 ✅')
  await expect.poll(() => description('cla-description')).toBe(' — 已滿足所有 CLA 要求。')
  await expect(page.locator('#cursor-status')).toHaveText('8 分鐘內成功')
  await expect(page.locator('#custom-check')).toHaveText('Warning')
  await expect(page.locator('#similar-check')).toHaveText(`${CURSOR_NAME} nightly`)
  await expect(page.locator('#outside-description')).toHaveText('— No secrets detected ✅')
  await expect(page.locator('#user-summary')).toHaveText('7 workflow approvals pending, 18 required pending')
  await expect(page.locator('#user-loading')).toHaveText(CASTLE)
  await expect(page.locator('#user-check')).toHaveText(CURSOR_NAME)
  await expect(page.locator('#user-description')).toHaveText('— No secrets detected ✅')

  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#checks-summary')).toHaveText('2 workflow approvals pending, 5 required pending')
  await expect(page.locator('#checks-button')).toHaveAttribute(
    'aria-label',
    '2 workflow approvals pending, 5 required pending. Expand checks'
  )
  await expect(page.locator('#checks-sr')).toHaveText('5 required checks pending, 2 workflow approvals pending')
  await expect(page.locator('#comments-summary')).toHaveText('1 unresolved')
  await expect(page.locator('#comments-button')).toHaveAttribute('aria-label', '1 unresolved. Collapse comments')
  await expect(page.locator('#comments-sr')).toHaveText('1 unresolved comment')
  await expect(page.locator('#scanning-summary')).toHaveText(CLEAN_CODE)
  await expect(page.locator('#loading-castle')).toHaveText(COUNCIL)
  await expect(page.locator('#loading-council')).toHaveText(PIPELINES)
  await expect(page.locator('#loading-pipelines')).toHaveText(CASTLE)
  await expect(page.locator('#cursor-name')).toHaveText(CURSOR_NAME)
  await expect.poll(() => description('cursor-description')).toBe(` — ${CURSOR_NAME}`)
  await expect.poll(() => description('secrets-description')).toBe(' — No secrets detected ✅')
  await expect.poll(() => description('cla-description')).toBe(' — All CLA requirements met.')
  await expect(page.locator('#cursor-status')).toHaveText('Successful in 8m')
  await expect(page.locator('#cursor-link')).toHaveAttribute('href', CHECK_HREF)
  expect(
    await page.evaluate(
      nodes =>
        nodes.heading === document.querySelector('#cursor-heading') &&
        nodes.link === document.querySelector('#cursor-link') &&
        nodes.name === document.querySelector('#cursor-name') &&
        nodes.summary === document.querySelector('#checks-summary') &&
        nodes.description === document.querySelector('#cursor-description') &&
        nodes.status === document.querySelector('#cursor-status'),
      originalNodes
    )
  ).toBe(true)
  await originalNodes.dispose()
})

test('PR 表情工具栏的 React 提示随动态加载和语言切换翻译，正文技术名词保持原文', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(FIXTURE_URL.repo)
  await waitForSimulation(page)
  await page.evaluate(() => {
    history.pushState({}, '', '/octo-org/hello-world/pull/8?overview=true')
    document.querySelector('main')!.innerHTML = '<p id="framework">React</p><section id="reaction-area"></section>'
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
  })
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'pulls'])
  await page.evaluate(() => {
    document.querySelector('#reaction-area')!.innerHTML =
      '<div role="toolbar" aria-label="Reactions for the description"><button type="button" aria-label="React to the description" aria-haspopup="true" aria-describedby="react-tip"><svg class="octicon octicon-smiley"></svg></button><span id="react-tip" data-component="Tooltip" role="tooltip" popover="auto">React</span></div><span id="library-tip" data-component="Tooltip" role="tooltip">React</span>'
  })
  await expect(page.locator('#react-tip')).toHaveText('添加反应')
  await expect(page.locator('#framework')).toHaveText('React')
  await expect(page.locator('#library-tip')).toHaveText('React')
  await expect(page.locator('#reaction-area button')).toHaveAttribute('aria-describedby', 'react-tip')
  await page.evaluate(() => {
    const late = document.createElement('div')
    late.setAttribute('role', 'toolbar')
    late.id = 'late-toolbar'
    late.innerHTML = '<span id="late-tip" data-component="Tooltip" role="tooltip">React</span>'
    document.querySelector('main')!.append(late)
  })
  await expect(page.locator('#late-tip')).toHaveText('React')
  await page.evaluate(() => {
    const button = document.createElement('button')
    button.setAttribute('aria-haspopup', 'true')
    button.innerHTML = '<svg class="octicon octicon-smiley"></svg>'
    document.querySelector('#late-toolbar')!.prepend(button)
  })
  await expect(page.locator('#late-tip')).toHaveText('添加反应')
  // happy-dom 的 :has() 相邻兄弟缓存无法可靠模拟同节点移除后重插，这里用 Chrome 验证。
  const button = await page.locator('#reaction-area button').elementHandle()
  await button!.evaluate(element => element.remove())
  await expect(page.locator('#react-tip')).toHaveText('React')
  await button!.evaluate(element => document.querySelector('#react-tip')!.parentElement!.prepend(element))
  await expect(page.locator('#react-tip')).toHaveText('添加反应')
  await page.locator('#reaction-area svg').evaluate(element => element.setAttribute('class', 'octicon octicon-code'))
  await expect(page.locator('#react-tip')).toHaveText('React')
  await page.locator('#reaction-area svg').evaluate(element => element.setAttribute('class', 'octicon octicon-smiley'))
  await expect(page.locator('#react-tip')).toHaveText('添加反应')
  await button!.dispose()
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#react-tip')).toHaveText('新增表情回應')
  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#react-tip')).toHaveText('React')
  await expect(page.locator('#framework')).toHaveText('React')
})
