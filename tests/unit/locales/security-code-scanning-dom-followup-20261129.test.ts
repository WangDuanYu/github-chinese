import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ALERT_URL = 'https://github.com/octo-org/hello-world/security/code-scanning/29'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    expected: ['正在加载...', '没有跟踪链接', '仅显示应用程序代码中的警报', '位于分支', '误报', '安全', '漏洞']
  },
  {
    name: '繁体',
    bundle: zhTW,
    expected: ['正在載入...', '沒有追蹤連結', '僅顯示應用程式碼中的警示', '位於分支', '誤報', '安全', '漏洞']
  }
] as const)('代码扫描界面 DOM 补遗（$name）', ({ bundle, expected }) => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  it('翻译加载状态、规则筛选说明及警报详情中的固定标签，保留自定义议题标签', () => {
    history.replaceState({}, '', new URL(ALERT_URL).pathname)
    document.body.innerHTML =
      '<main>' +
      '<span id="loading">loading...</span>' +
      '<div role="option" id="no-tracking">has no tracking links</div>' +
      '<label id="application-code"><input type="checkbox">Only show alerts in application code</label>' +
      '<span id="branch">on branch </span><span id="false-positive">false positive</span>' +
      '<div class="MetadataSidebarContent__test" data-component="Text"><ul data-component="LabelGroup" class="prc-LabelGroup-Container-test">' +
      '<li><a data-component="Label" href="/octo-org/hello-world/security/code-scanning?query=tag%3Asecurity">security</a></li>' +
      '<li><a data-component="Label" href="/octo-org/hello-world/security/code-scanning?query=tag%3Avulnerability">vulnerability</a></li>' +
      '</ul></div>' +
      '<span class="IssueLabel" id="custom-security">security</span>' +
      '<span class="IssueLabel" id="custom-vulnerability">vulnerability</span>' +
      '<div class="markdown-body"><p id="user-content">false positive security vulnerability</p></div>' +
      '</main>'
    const pages = detectPages(new URL(ALERT_URL))
    expect(pages).toContain('security')
    translator = createTranslator({ matcher: createMatcher(bundle), host: window, resolvePages: () => pages })
    translator.start()

    expect(document.getElementById('loading')?.textContent).toBe(expected[0])
    expect(document.getElementById('no-tracking')?.textContent).toBe(expected[1])
    expect(document.getElementById('application-code')?.textContent).toContain(expected[2])
    expect(document.getElementById('branch')?.textContent).toBe(expected[3] + ' ')
    expect(document.getElementById('false-positive')?.textContent).toBe(expected[4])
    const labels = [...document.querySelectorAll('[data-component="LabelGroup"] a[data-component="Label"]')]
    expect(labels.map(label => label.textContent)).toEqual(expected.slice(5))
    expect(document.getElementById('custom-security')?.textContent).toBe('security')
    expect(document.getElementById('custom-vulnerability')?.textContent).toBe('vulnerability')
    expect(document.getElementById('user-content')?.textContent).toBe('false positive security vulnerability')

    translator.stop()
    expect(document.getElementById('loading')?.textContent).toBe('loading...')
    expect(document.getElementById('no-tracking')?.textContent).toBe('has no tracking links')
    expect(labels.map(label => label.textContent)).toEqual(['security', 'vulnerability'])
  })

  it('翻译警报详情代码样式中的固定标签，保留正文代码', () => {
    const alertUrl = new URL(ALERT_URL)
    alertUrl.pathname = alertUrl.pathname.replace(/\/29$/, '/25')
    history.replaceState({}, '', alertUrl.pathname)
    document.body.innerHTML =
      '<main><p>src/workers/battle_worker.ts:49 <code id="branch">on branch</code> <a>main</a></p>' +
      '<p id="nested-branch"><code>on branch <a class="branch-name" href="/octo-org/hello-world/tree/main">main</a></code></p>' +
      '<p>setube 将此警报关闭为 <code id="resolution">false_positive</code>、<code id="resolution-space">false positive</code>、<code id="wrapped-resolution"><span>false positive</span></code> 7 hours ago</p>' +
      '<div class="markdown-body"><p><code id="user-code">false_positive</code> <code id="user-code-space">false positive</code> <code id="user-nested-code"><span>false positive</span></code></p></div>' +
      '<pre><code id="code-block">false positive</code></pre></main>'
    const pages = detectPages(alertUrl)
    translator = createTranslator({ matcher: createMatcher(bundle), host: window, resolvePages: () => pages })
    translator.start()

    expect(document.getElementById('branch')?.textContent).toBe(expected[3])
    expect(document.getElementById('nested-branch')?.textContent).toBe(expected[3] + ' main')
    expect(document.getElementById('resolution')?.textContent).toBe(expected[4])
    expect(document.getElementById('resolution-space')?.textContent).toBe(expected[4])
    expect(document.getElementById('wrapped-resolution')?.textContent).toBe(expected[4])
    expect(document.getElementById('user-code')?.textContent).toBe('false_positive')
    expect(document.getElementById('user-code-space')?.textContent).toBe('false positive')
    expect(document.getElementById('user-nested-code')?.textContent).toBe('false positive')
    expect(document.getElementById('code-block')?.textContent).toBe('false positive')

    translator.stop()
    expect(document.getElementById('branch')?.textContent).toBe('on branch')
    expect(document.getElementById('resolution')?.textContent).toBe('false_positive')
    expect(document.getElementById('resolution-space')?.textContent).toBe('false positive')
    expect(document.getElementById('wrapped-resolution')?.textContent).toBe('false positive')
  })

  it('翻译代码扫描时间线中与文件位置同节点的 on branch，以及状态型 false positive', () => {
    const alertUrl = new URL(ALERT_URL)
    alertUrl.pathname = alertUrl.pathname.replace(/\/29$/, '/25')
    history.replaceState({}, '', alertUrl.pathname)
    document.body.innerHTML =
      '<div class="code-scanning-timeline">' +
      '<div class="TimelineItem"><div class="TimelineItem-body">' +
      '<span class="color-fg-default text-bold" id="location">\n        battle.worker.ts:497\n        on branch\n</span>' +
      '<span class="branch-name text-bold" id="dynamic-branch">main</span>' +
      '</div></div>' +
      '<div class="TimelineItem"><div class="TimelineItem-body">' +
      '<span id="dismissed">setube closed this as <span class="branch-name text-bold" id="false-positive">\n                false positive\n</span></span>' +
      '</div></div></div>'
    const pages = detectPages(alertUrl)
    translator = createTranslator({ matcher: createMatcher(bundle), host: window, resolvePages: () => pages })
    translator.start()

    expect(document.getElementById('location')?.textContent).toBe('\n        battle.worker.ts:497 ' + expected[3] + '\n')
    expect(document.getElementById('dynamic-branch')?.textContent).toBe('main')
    expect(document.getElementById('false-positive')?.textContent).toBe('\n                ' + expected[4] + '\n')

    translator.stop()
    expect(document.getElementById('location')?.textContent).toBe('\n        battle.worker.ts:497\n        on branch\n')
    expect(document.getElementById('false-positive')?.textContent).toBe('\n                false positive\n')
  })

  it('时间线位于通用 markdown 容器时仍只翻译扫描界面文字', () => {
    const alertUrl = new URL(ALERT_URL)
    alertUrl.pathname = alertUrl.pathname.replace(/\/29$/, '/25')
    history.replaceState({}, '', alertUrl.pathname)
    document.body.innerHTML =
      '<div class="markdown-body"><div class="code-scanning-timeline">' +
      '<span id="location">battle.worker.ts:497 on branch</span>' +
      '<span class="branch-name" id="branch">main</span>' +
      '<span class="branch-name" id="false-positive">false positive</span>' +
      '</div><div class="code-scanning-timeline" id="user-fake"><p>false positive on branch</p></div><p id="user-text">false positive on branch</p></div>'
    const pages = detectPages(alertUrl)
    translator = createTranslator({ matcher: createMatcher(bundle), host: window, resolvePages: () => pages })
    translator.start()

    expect(document.getElementById('location')?.textContent).toBe('battle.worker.ts:497 ' + expected[3])
    expect(document.getElementById('branch')?.textContent).toBe('main')
    expect(document.getElementById('false-positive')?.textContent).toBe(expected[4])
    expect(document.getElementById('user-fake')?.textContent).toBe('false positive on branch')
    expect(document.getElementById('user-text')?.textContent).toBe('false positive on branch')
  })

  it('在忽略的代码行容器内只重入扫描说明，包含普通文本、行内代码和异步插入', async () => {
    const alertUrl = new URL(ALERT_URL)
    alertUrl.pathname = alertUrl.pathname.replace(/\/29$/, '/25')
    history.replaceState({}, '', alertUrl.pathname)
    document.body.innerHTML =
      '<div class="js-file-line-container">' +
      '<pre><code id="source-code">on branch false positive</code></pre>' +
      '<aside class="code-scanning-alert-warning-message"><div class="cs-message code-scanning-font-size-inherit">' +
      '<span id="branch-text">on branch</span> <span id="false-positive-text">false positive</span> ' +
      '<code id="false-positive-code">false positive</code>' +
      '</div></aside></div>'
    const pages = detectPages(alertUrl)
    translator = createTranslator({ matcher: createMatcher(bundle), host: window, resolvePages: () => pages })
    translator.start()

    expect(document.getElementById('source-code')?.textContent).toBe('on branch false positive')
    expect(document.getElementById('branch-text')?.textContent).toBe(expected[3])
    expect(document.getElementById('false-positive-text')?.textContent).toBe(expected[4])
    expect(document.getElementById('false-positive-code')?.textContent).toBe(expected[4])

    const lateLabel = document.createElement('span')
    lateLabel.id = 'late-branch-label'
    lateLabel.textContent = 'on branch'
    document.querySelector('.cs-message')?.append(' ', lateLabel)
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(lateLabel.textContent).toBe(expected[3])

    translator.stop()
    expect(document.getElementById('branch-text')?.textContent).toBe('on branch')
    expect(document.getElementById('false-positive-text')?.textContent).toBe('false positive')
    expect(document.getElementById('false-positive-code')?.textContent).toBe('false positive')
    expect(lateLabel.textContent).toBe('on branch')
    expect(document.getElementById('source-code')?.textContent).toBe('on branch false positive')
  })
})
