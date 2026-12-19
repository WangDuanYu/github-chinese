import { expect, FIXTURE_URL, offlineTest as test, repoTab, waitForSimulation } from './fixtures'

test('社区 SVG 翻译数字日期和重绘内容，并保留用户图表及 Markdown 原文', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(FIXTURE_URL.repo)
  await waitForSimulation(page)
  await page.evaluate(() => {
    history.pushState({}, '', '/octo-org/hello-world/graphs/community')
    const panel = document.createElement('section')
    panel.innerHTML = `
      <community-contributions-graph>
        <div id="community-insights-contributions" data-target="community-contributions-graph.graph" data-graph-name="community-insights-contributions">
          <svg class="viz" width="394" height="180" style="font-family:Arial;font-size:12px;overflow:hidden">
            <text id="community-discussions" class="legend-text">discussions</text>
            <text id="community-issues" class="legend-text">issues</text>
            <text id="community-pulls" class="legend-text">pull requests</text>
            <text id="community-timeline" class="axis-label">Timeline</text>
            <text id="community-quantity" class="axis-label">Quantity</text>
            <g class="tick-labels-x">
              <g class="tick"><text id="community-date">10/29</text></g>
              <g class="tick"><text id="community-padded-date">11/04</text></g>
              <g class="tick"><text id="community-invalid-date">2/30</text></g>
              <g class="tick"><text id="community-edge-date" x="374" y="160" text-anchor="middle">11/28</text></g>
            </g>
          </svg>
        </div>
      </community-contributions-graph>
      <discussion-page-views-graph>
        <div id="discussion-page-views" class="graph-canvas js-graph">
          <svg class="viz">
            <text id="views-logged-in" class="legend-text">logged in</text>
            <text id="views-anonymous" class="legend-text">anonymous</text>
            <text id="views-timeline" class="axis-label">Timeline</text>
            <text id="views-quantity" class="axis-label">Quantity</text>
            <g class="tick-labels-x"><g class="tick"><text id="views-date">11/05</text></g></g>
          </svg>
        </div>
      </discussion-page-views-graph>
      <p id="non-axis-ratio">10/29</p>
      <svg id="user-svg" class="viz"><text class="legend-text">discussions</text><text class="axis-label">Timeline</text><g class="tick-labels-x"><text>10/29</text></g></svg>
      <div class="markdown-body"><svg id="markdown-svg" class="highcharts-root"><text class="highcharts-axis-title">Frequency</text><g class="highcharts-xaxis-labels"><text><title>Nov 29</title>N…</text><text>Nov</text></g></svg></div>
    `
    document.querySelector('main')!.replaceChildren(panel)
    // D3 的真实 tooltip 独立挂在 body 末端，日期与计数由 strong / br 分开。
    const tooltip = document.createElement('div')
    tooltip.id = 'community-tooltip'
    tooltip.className = 'svg-tip n'
    tooltip.innerHTML = '<strong id="community-tooltip-date">November 16 2026</strong><br>5 issues created'
    document.body.append(tooltip)
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
  })

  await expect(page.locator('#community-discussions')).toHaveText('讨论')
  await expect(page.locator('#community-issues')).toHaveText('议题')
  await expect(page.locator('#community-pulls')).toHaveText('拉取请求')
  await expect(page.locator('#community-timeline')).toHaveText('时间线')
  await expect(page.locator('#community-quantity')).toHaveText('数量')
  await expect(page.locator('#views-logged-in')).toHaveText('已登录')
  await expect(page.locator('#views-anonymous')).toHaveText('匿名')
  await expect(page.locator('#views-timeline')).toHaveText('时间线')
  await expect(page.locator('#views-quantity')).toHaveText('数量')
  await expect(page.locator('#views-date')).toHaveText('11月5')
  await expect(page.locator('#community-date')).toHaveText('10月29')
  await expect(page.locator('#community-padded-date')).toHaveText('11月4')
  await expect(page.locator('#community-edge-date')).toHaveText('11月28')
  await expect(page.locator('#community-tooltip-date')).toHaveText('2026年11月16日')
  await expect(page.locator('#community-tooltip')).toHaveText('2026年11月16日已创建 5 个议题')
  const edgeBounds = await page.locator('#community-edge-date').evaluate(element => ({
    textRight: element.getBoundingClientRect().right,
    svgRight: element.closest('svg')!.getBoundingClientRect().right
  }))
  expect(edgeBounds.textRight).toBeLessThanOrEqual(edgeBounds.svgRight)
  await expect(page.locator('#community-invalid-date')).toHaveText('2/30')
  await expect(page.locator('#non-axis-ratio')).toHaveText('10/29')
  await expect(page.locator('#user-svg')).toHaveText('discussionsTimeline10/29')
  await expect(page.locator('#markdown-svg')).toHaveText('FrequencyNov 29N…Nov')

  await page.evaluate(() => {
    // D3 既会改写已有 Text，也会在更新横轴时追加新 tick。
    document.querySelector('#community-date')!.firstChild!.textContent = '12/01'
    const tick = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    tick.setAttribute('class', 'tick')
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    text.id = 'community-new-date'
    text.textContent = '1/02'
    tick.append(text)
    document.querySelector('#community-insights-contributions .tick-labels-x')!.append(tick)
    document.querySelector('#community-timeline')!.textContent = 'Timeline'
    document.querySelector('#views-logged-in')!.textContent = 'logged in'
    document.querySelector('#views-quantity')!.textContent = 'Quantity'
    document.querySelector('#views-date')!.firstChild!.textContent = '12/01'
    document.querySelector('#community-tooltip-date')!.textContent = 'January 4 2027'
    document.querySelector('#community-tooltip')!.lastChild!.textContent = '1 pull requests created'
  })
  await expect(page.locator('#community-date')).toHaveText('12月1')
  await expect(page.locator('#community-new-date')).toHaveText('1月2')
  await expect(page.locator('#community-timeline')).toHaveText('时间线')
  await expect(page.locator('#views-logged-in')).toHaveText('已登录')
  await expect(page.locator('#views-quantity')).toHaveText('数量')
  await expect(page.locator('#views-date')).toHaveText('12月1')
  await expect(page.locator('#community-tooltip-date')).toHaveText('2027年1月4日')
  await expect(page.locator('#community-tooltip')).toHaveText('2027年1月4日已创建 1 个拉取请求')

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#community-discussions')).toHaveText('討論')
  await expect(page.locator('#community-timeline')).toHaveText('時間軸')
  await expect(page.locator('#community-quantity')).toHaveText('數量')
  await expect(page.locator('#views-logged-in')).toHaveText('已登入')
  await expect(page.locator('#views-anonymous')).toHaveText('匿名')
  await expect(page.locator('#views-timeline')).toHaveText('時間軸')
  await expect(page.locator('#views-quantity')).toHaveText('數量')
  await expect(page.locator('#community-date')).toHaveText('12月1')
  await expect(page.locator('#community-tooltip-date')).toHaveText('2027年1月4日')
  await expect(page.locator('#community-tooltip')).toHaveText('2027年1月4日已建立 1 個拉取請求')
  await expect(page.locator('#user-svg')).toHaveText('discussionsTimeline10/29')
  await expect(page.locator('#markdown-svg')).toHaveText('FrequencyNov 29N…Nov')

  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#community-discussions')).toHaveText('discussions')
  await expect(page.locator('#views-logged-in')).toHaveText('logged in')
  await expect(page.locator('#views-anonymous')).toHaveText('anonymous')
  await expect(page.locator('#views-timeline')).toHaveText('Timeline')
  await expect(page.locator('#views-quantity')).toHaveText('Quantity')
  await expect(page.locator('#views-date')).toHaveText('12/01')
  await expect(page.locator('#community-timeline')).toHaveText('Timeline')
  await expect(page.locator('#community-date')).toHaveText('12/01')
  await expect(page.locator('#community-new-date')).toHaveText('1/02')
  await expect(page.locator('#community-tooltip-date')).toHaveText('January 4 2027')
  await expect(page.locator('#community-tooltip')).toHaveText('January 4 20271 pull requests created')
})

test('Highcharts 截断日期保留原始宽度预算和完整标题，并随重绘与停用恢复', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.goto(FIXTURE_URL.repo)
  await waitForSimulation(page)
  await extension.setSettings({ language: 'zh-CN', translation: false, updateCheck: false })
  await expect(repoTab(page, 'pull-requests')).toHaveText('Pull requests')
  const originalWidth = await page.evaluate(() => {
    history.pushState({}, '', '/octo-org/hello-world/graphs/code-frequency')
    const panel = document.createElement('section')
    // 与 Highcharts 实际截断结构一致：title 之后只有一个可见 Text。
    panel.innerHTML =
      '<svg class="highcharts-root" width="720" height="180" style="font-family:Arial;font-size:12px"><text id="frequency-axis" class="highcharts-axis-title">Frequency</text><g class="highcharts-xaxis-labels"><text id="clipped-date" x="40" y="40"><title data-probe="original-title">Nov 29</title>N…</text></g></svg>'
    document.querySelector('main')!.replaceChildren(panel)
    document.dispatchEvent(new Event('soft-nav:success', { bubbles: true }))
    return (document.querySelector('#clipped-date') as unknown as SVGTextElement).getComputedTextLength()
  })
  const label = page.locator('#clipped-date')
  const visibleDate = (): Promise<string> =>
    label.evaluate(element =>
      Array.from(element.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join('')
    )
  const width = (): Promise<number> => label.evaluate((element: SVGTextElement) => element.getComputedTextLength())

  expect(originalWidth).toBeGreaterThan(0)
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await expect(page.locator('#frequency-axis')).toHaveText('频率')
  await expect(label.locator('title')).toHaveText('11月29日')
  await expect.poll(visibleDate).toMatch(/^[^A-Za-z]*…$/)
  expect(await width()).toBeLessThanOrEqual(originalWidth + 1)
  await expect(label.locator('title')).toHaveAttribute('data-probe', 'original-title')
  expect(await label.evaluate(element => element.childNodes.length)).toBe(2)

  await page.evaluate(() => {
    const text = document.querySelector('#clipped-date')!
    text.querySelector('title')!.textContent = 'Dec 1'
    text.lastChild!.textContent = 'D…'
  })
  await expect(label.locator('title')).toHaveText('12月1日')
  await expect.poll(visibleDate).toMatch(/^[^A-Za-z]*…$/)
  const redrawWidth = await page.evaluate(() => {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    probe.textContent = 'D…'
    const svg = document.querySelector('svg.highcharts-root')!
    svg.append(probe)
    const measured = probe.getComputedTextLength()
    probe.remove()
    return measured
  })
  expect(await width()).toBeLessThanOrEqual(redrawWidth + 1)

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#frequency-axis')).toHaveText('頻率')
  await expect(label.locator('title')).toHaveText('12月1日')
  await expect.poll(visibleDate).toMatch(/^[^A-Za-z]*…$/)
  expect(await width()).toBeLessThanOrEqual(redrawWidth + 1)

  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#frequency-axis')).toHaveText('Frequency')
  await expect(label.locator('title')).toHaveText('Dec 1')
  await expect.poll(visibleDate).toBe('D…')
  expect(await width()).toBeCloseTo(redrawWidth, 1)
})
