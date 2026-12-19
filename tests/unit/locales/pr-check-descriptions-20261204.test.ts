import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    missing: '未找到',
    finished: '已完成',
    paused: '审查已暂停',
    waiting: '正在等待运行此检查...',
    docs: 'Read the Docs 构建成功！',
    project: '项目报告：成功',
    deployment: '部署已完成',
    feedback: '没有未解决的反馈',
    packages: '软件包：新增 0，移除 0，更改 1 — 重新构建：linux 1，darwin 1',
    changedPackages: '软件包：新增 1,234，移除 5，更改 67 — 重新构建：linux 89，darwin 0',
    merged: '找到 j-loreaux 的 97 个已合并拉取请求。',
    changedMerged: '找到 automation[bot] 的 1,234 个已合并拉取请求。',
    alerts: '拉取请求 #253 警报：已跳过',
    included: '包含于',
    protectedRef: '无法更新此受保护的引用。',
    empty: '暂无内容'
  },
  {
    name: '繁体',
    bundle: zhTW,
    missing: '找不到',
    finished: '已完成',
    paused: '審查已暫停',
    waiting: '正在等待執行此檢查...',
    docs: 'Read the Docs 建置成功！',
    project: '專案報告：成功',
    deployment: '部署已完成',
    feedback: '沒有未解決的意見回饋',
    packages: '套件：新增 0，移除 0，變更 1 — 重新建置：linux 1，darwin 1',
    changedPackages: '套件：新增 1,234，移除 5，變更 67 — 重新建置：linux 89，darwin 0',
    merged: '找到 j-loreaux 的 97 個已合併拉取請求。',
    changedMerged: '找到 automation[bot] 的 1,234 個已合併拉取請求。',
    alerts: '拉取請求 #253 警示：已跳過',
    included: '包含於',
    protectedRef: '無法更新此受保護的參照。',
    empty: '沒有可顯示的內容'
  }
])('PR 原生提示与检查结果描述（$name）', locale => {
  let translator: Translator | undefined

  function start(html: string, path = '/wtn/spinel/pull/294') {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('操作失败横幅中的 Not Found 被翻译，标题和用户正文不受影响', () => {
    const t = start(
      '<div role="alert" data-variant="critical"><h2 data-banner-title>Failed to update description</h2>' +
        '<span id="error">Not Found</span></div>' +
        '<h1 id="title">Not Found</h1><div class="markdown-body" id="body">Not Found</div>'
    )
    expect(element('error').textContent).toBe(locale.missing)
    expect(element('title').textContent).toBe('Not Found')
    expect(element('body').textContent).toBe('Not Found')
    t.stop()
    expect(element('error').textContent).toBe('Not Found')
  })

  it('按真实检查行结构翻译结果，保留同名检查和状态时间节点', () => {
    const samples = [
      ['Finished', locale.finished],
      ['Review paused', locale.paused],
      ['Waiting to run this check...', locale.waiting],
      ['Read the Docs build succeeded!', locale.docs],
      ['Project Report: Success', locale.project]
    ] as const
    const t = start(
      '<div data-listview-component="items-list">' +
        samples
          .map(
            ([source], index) =>
              `<div data-listview-item-title-container><h4 id="name-${index}">${source}</h4>` +
              `<span class="titleDescription__0NyLaH" id="description-${index}"><span id="time-${index}">Skipped ` +
              '<relative-time datetime="2026-12-03T18:02:21Z">Dec 3, 2026</relative-time></span> ' +
              `— ${source}</span></div>`
          )
          .join('') +
        '</div>'
    )
    for (const [index, [source, expected]] of samples.entries()) {
      expect(element(`description-${index}`).lastChild!.textContent!.trim()).toBe(`— ${expected}`)
      expect(element(`name-${index}`).textContent).toBe(source)
      expect(element(`time-${index}`).querySelector('relative-time')?.textContent).toBe('Dec 3, 2026')
    }
    t.stop()
    expect(element('description-1').lastChild!.textContent!.trim()).toBe('— Review paused')
  })

  it('延迟展开的 Vercel 检查按真实分隔符和成功图标翻译，并处理原位回写', async () => {
    const t = start('<div id="checks"></div>', '/llfisher932/SIOS/pull/18')
    element('checks').innerHTML =
      '<div data-listview-item-title-container><h4 id="deployment-name">Vercel</h4>' +
      '<span class="titleDescription__0NyLaH" id="deployment"><span></span> — Deployment has completed</span></div>' +
      '<div data-listview-item-title-container><h4 id="feedback-name">Vercel Preview Comments</h4>' +
      '<span class="titleDescription__0NyLaH" id="feedback"><span></span> — ✅ No unresolved feedback</span></div>' +
      '<div data-listview-item-title-container><h4 id="custom-name">— Deployment has completed</h4></div>' +
      '<div class="markdown-body" id="user-description">— ✅ No unresolved feedback</div>'
    await settle()
    expect(element('deployment').textContent).toBe(' — ' + locale.deployment)
    expect(element('feedback').textContent).toBe(' — ✅ ' + locale.feedback)
    const feedbackNode = element('feedback').lastChild!
    feedbackNode.textContent = ' — No unresolved feedback'
    await settle()
    expect(element('feedback').textContent).toBe(' — ' + locale.feedback)
    feedbackNode.textContent = ' — ✅ No unresolved feedback'
    await settle()
    expect(element('feedback').lastChild).toBe(feedbackNode)
    expect(element('feedback').textContent).toBe(' — ✅ ' + locale.feedback)
    expect(element('deployment-name').textContent).toBe('Vercel')
    expect(element('feedback-name').textContent).toBe('Vercel Preview Comments')
    expect(element('custom-name').textContent).toBe('— Deployment has completed')
    expect(element('user-description').textContent).toBe('— ✅ No unresolved feedback')
    t.stop()
    expect(element('deployment').textContent).toBe(' — Deployment has completed')
    expect(element('feedback').textContent).toBe(' — ✅ No unresolved feedback')
  })

  it('第三方检查的数量、用户名与编号使用动态模板，支持原位重绘和恢复', () => {
    const t = start(
      '<span class="titleDescription__0NyLaH" id="package"><span></span> — Package: added 0, removed 0, changed 1 — Rebuild: linux 1, darwin 1</span>' +
        '<span class="titleDescription__0NyLaH" id="merged">Found 97 merged PRs by j-loreaux.</span>' +
        '<span class="titleDescription__0NyLaH" id="alerts">— Pull Request #253 Alerts: Skipped</span>'
    )
    const packageNode = element('package').lastChild!
    expect(element('package').textContent!.trim()).toBe('— ' + locale.packages)
    expect(element('merged').textContent).toBe(locale.merged)
    expect(element('alerts').textContent).toBe('— ' + locale.alerts)
    packageNode.textContent = 'Package: added 1,234, removed 5, changed 67 — Rebuild: linux 89, darwin 0'
    element('merged').firstChild!.textContent = 'Found 1,234 merged PRs by automation[bot].'
    element('alerts').firstChild!.textContent = 'Pull Request #98765 Alerts: Skipped'
    t.flush()
    expect(element('package').lastChild).toBe(packageNode)
    expect(element('package').textContent).toBe(locale.changedPackages)
    expect(element('merged').textContent).toBe(locale.changedMerged)
    expect(element('alerts').textContent).toBe(locale.alerts.replace('253', '98765'))
    t.stop()
    expect(element('package').textContent).toBe('Package: added 1,234, removed 5, changed 67 — Rebuild: linux 89, darwin 0')
    expect(element('merged').textContent).toBe('Found 1,234 merged PRs by automation[bot].')
  })

  it('不放开用户 Markdown、源码或自定义检查名称', () => {
    const source = 'Found 97 merged PRs by j-loreaux.'
    start(
      '<div data-listview-component="items-list"><div data-listview-item-title-container>' +
        `<h4 id="name">${source}</h4></div></div>` +
        `<div class="markdown-body" id="body"><span class="titleDescription__0NyLaH">${source}</span></div>` +
        '<pre id="code">Package: added 0, removed 0, changed 1 — Rebuild: linux 1, darwin 1</pre>' +
        '<p id="custom">Read the Docs build succeeded! (custom output)</p>'
    )
    expect(element('name').textContent).toBe(source)
    expect(element('body').textContent).toBe(source)
    expect(element('code').textContent).toBe('Package: added 0, removed 0, changed 1 — Rebuild: linux 1, darwin 1')
    expect(element('custom').textContent).toBe('Read the Docs build succeeded! (custom output)')
  })

  it('固定结果标题只在检查描述区域翻译，其他页面和自定义标题保持原文', () => {
    start(
      '<p id="outside">Review paused</p><span class="titleDescription__0NyLaH" id="description">Finished</span>',
      '/wtn/spinel/issues/294'
    )
    expect(element('outside').textContent).toBe('Review paused')
    expect(element('description').textContent).toBe('Finished')
  })

  it('包含关系和保护引用错误完整翻译', () => {
    start('<span id="included">Included in</span><div id="protected">Cannot update this protected ref.</div>')
    expect(element('included').textContent).toBe(locale.included)
    expect(element('protected').textContent).toBe(locale.protectedRef)
  })

  it('比较页异步插入的空状态沿用通用翻译', () => {
    const t = start('<div id="content"></div>', '/cambra-dev/cambra/compare/dmills/settled-requirements...main?stack=1')
    element('content').innerHTML = '<div data-component="Blankslate"><h2 id="empty">Nothing to show</h2></div>'
    t.flush()
    expect(element('empty').textContent).toBe(locale.empty)
  })
})
