import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

/** PR #9928 的真实反应工具栏结构；React 技术名词不作通用翻译。 */
const TOOLBAR =
  '<div role="toolbar" aria-label="Reactions for the description"><button type="button" aria-label="React to the description" aria-haspopup="true" aria-expanded="false" aria-describedby="reaction-tooltip"><svg class="octicon octicon-smiley"></svg></button><span id="reaction-tooltip" data-component="Tooltip" role="tooltip" popover="auto">React</span></div>'
const COMMUNITY_PATH = '/octo-org/hello-world/graphs/community'
const PR_PATH = '/octo-org/hello-world/pull/8'
const ORIGINAL_URL = location.href

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    other: zhTW,
    lang: 'zh-TW' as const,
    react: '添加反应',
    toolbar: '对描述的反应',
    button: '为描述添加反应',
    otherReact: '新增表情回應',
    count: '已创建 1 个拉取请求',
    nextCount: '已创建 12 个拉取请求',
    source: '源',
    sourceLabel: '标签：源'
  },
  {
    name: '繁体',
    bundle: zhTW,
    other: zhCN,
    lang: 'zh-CN' as const,
    react: '新增表情回應',
    toolbar: '對描述的表情回應',
    button: '為描述新增表情回應',
    otherReact: '添加反应',
    count: '已建立 1 個拉取請求',
    nextCount: '已建立 12 個拉取請求',
    source: '來源',
    sourceLabel: '標籤：來源'
  }
])('本轮补报的社区计数、PR 反应提示与代码路径标签（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState(null, '', ORIGINAL_URL)
  })

  function start(html: string, path: string): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
    return translator
  }

  it.each(['1 pull request created', '1 pull requests created'])('社区图浮层 %s 翻译计数且跟随重绘', async original => {
    const t = start(
      '<div class="svg-tip n"><strong>November 16 2026</strong><br><span id="count">' + original + '</span></div>',
      COMMUNITY_PATH
    )
    const count = document.getElementById('count')!
    expect(count.textContent).toBe(locale.count)
    count.firstChild!.textContent = '12 pull requests created'
    await settle()
    expect(count.textContent).toBe(locale.nextCount)
    t.stop()
    expect(count.textContent).toBe('12 pull requests created')
  })

  it.each([PR_PATH, PR_PATH + '?overview=true', PR_PATH + '/files'])('PR %s 反应提示限定在笑脸按钮工具栏', async path => {
    const t = start(
      TOOLBAR +
        '<p id="library">React</p><span id="other-tooltip" data-component="Tooltip" role="tooltip">React</span>' +
        '<button id="other-button" aria-label="React to the description"></button>',
      path
    )
    const tooltip = document.getElementById('reaction-tooltip')!
    const button = document.querySelector('button')!
    const toolbar = button.closest('[role="toolbar"]')!
    expect(toolbar.getAttribute('aria-label')).toBe(locale.toolbar)
    expect(button.getAttribute('aria-label')).toBe(locale.button)
    expect(document.getElementById('other-button')?.getAttribute('aria-label')).toBe('React to the description')
    expect(tooltip.textContent).toBe(locale.react)
    expect(document.getElementById('library')!.textContent).toBe('React')
    expect(document.getElementById('other-tooltip')!.textContent).toBe('React')
    expect(button.getAttribute('aria-describedby')).toBe('reaction-tooltip')
    tooltip.firstChild!.textContent = 'React'
    await settle()
    expect(tooltip.textContent).toBe(locale.react)
    t.setLocale(createMatcher(locale.other), locale.lang)
    expect(tooltip.textContent).toBe(locale.otherReact)
    expect(toolbar.getAttribute('aria-label')).toBe(locale.lang === 'zh-TW' ? '對描述的表情回應' : '对描述的反应')
    expect(document.querySelector('button')).toBe(button)
    t.stop()
    expect(tooltip.textContent).toBe('React')
    expect(toolbar.getAttribute('aria-label')).toBe('Reactions for the description')
    expect(button.getAttribute('aria-label')).toBe('React to the description')
  })

  it('动态插入真实反应工具栏后翻译提示', async () => {
    start('<section id="comments"></section>', PR_PATH)
    document.getElementById('comments')!.innerHTML = TOOLBAR
    await settle()
    expect(document.getElementById('reaction-tooltip')!.textContent).toBe(locale.react)
  })

  it('同工具栏中其他按钮的 React 提示保持原文', () => {
    start(
      TOOLBAR.replace(
        '</div>',
        '<button aria-haspopup="true">Library</button><span id="library-tooltip" data-component="Tooltip" role="tooltip">React</span></div>'
      ),
      PR_PATH
    )
    expect(document.getElementById('reaction-tooltip')!.textContent).toBe(locale.react)
    expect(document.getElementById('library-tooltip')!.textContent).toBe('React')
  })

  it.each(['pre', '.markdown-body', '[translate="no"]'])('已译工具栏移入 %s 后恢复，移回后重新翻译', async selector => {
    const t = start(
      '<main id="ui">' + TOOLBAR + '</main><pre></pre><div class="markdown-body"></div><section translate="no"></section>',
      PR_PATH
    )
    const toolbar = document.querySelector('[role="toolbar"]')!
    const tooltip = document.getElementById('reaction-tooltip')!
    const originalNode = tooltip.firstChild
    document.querySelector(selector)!.append(toolbar)
    await settle()
    expect(tooltip.textContent).toBe('React')
    document.getElementById('ui')!.append(toolbar)
    await settle()
    expect(tooltip.textContent).toBe(locale.react)
    expect(tooltip.firstChild).toBe(originalNode)
    t.stop()
    expect(tooltip.textContent).toBe('React')
  })

  it('笑脸按钮移除后恢复提示原文', async () => {
    start(TOOLBAR, PR_PATH)
    const button = document.querySelector('button')!
    const tooltip = document.getElementById('reaction-tooltip')!
    button.remove()
    await settle()
    expect(tooltip.textContent).toBe('React')
  })

  it('按钮弹出菜单资格变化后恢复提示，页面改写原文后保留新文字', async () => {
    start(TOOLBAR, PR_PATH)
    const button = document.querySelector('button')!
    const tooltip = document.getElementById('reaction-tooltip')!
    button.setAttribute('aria-haspopup', 'false')
    await settle()
    expect(tooltip.textContent).toBe('React')
    tooltip.firstChild!.textContent = 'A user supplied title'
    await settle()
    expect(tooltip.textContent).toBe('A user supplied title')
  })

  it('代码扫描路径 Source 的文字和原生标题同时翻译并恢复', async () => {
    const t = start(
      '<dialog open><span id="source" title="Label: Source" data-view-component="true" class="Label Label--secondary">Source</span></dialog>',
      '/octo-org/hello-world/security/code-scanning/22'
    )
    const source = document.getElementById('source')!
    expect(source.textContent).toBe(locale.source)
    expect(source.getAttribute('title')).toBe(locale.sourceLabel)
    source.setAttribute('title', 'Label: Source')
    await settle()
    expect(source.getAttribute('title')).toBe(locale.sourceLabel)
    t.stop()
    expect(source.textContent).toBe('Source')
    expect(source.getAttribute('title')).toBe('Label: Source')
  })

  it('正文、代码和显式退出区中的相同计数或反应控件保持原文', () => {
    start(
      '<div class="markdown-body">' +
        TOOLBAR +
        '<p>1 pull requests created</p></div><pre>React 1 pull requests created</pre><section translate="no">' +
        TOOLBAR.replace('reaction-tooltip', 'ignored-tooltip') +
        '</section>',
      COMMUNITY_PATH
    )
    expect(document.querySelector('.markdown-body [role="tooltip"]')!.textContent).toBe('React')
    expect(document.querySelector('.markdown-body p')!.textContent).toBe('1 pull requests created')
    expect(document.querySelector('pre')!.textContent).toBe('React 1 pull requests created')
    expect(document.querySelector('[translate="no"] [role="tooltip"]')!.textContent).toBe('React')
  })
})
