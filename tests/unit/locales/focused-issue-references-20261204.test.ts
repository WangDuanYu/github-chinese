import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    mentioned: '提及位置',
    expand: '展开提及位置',
    collapse: '折叠提及位置',
    closes: '关闭此议题',
    load: '加载更多提及',
    previous: '加载之前的活动',
    failure: '无法加载更多提及。请重试。',
    summary: '在 4 个拉取请求（3 个已合并）、2 个议题、3 个提交中被提及',
    updated: '在 1 个拉取请求、25 个议题中被提及',
    mentions: '5 次提及',
    actors: 'mkvlrn, alexr00, lramos15 和其他 2 人'
  },
  {
    name: '繁体',
    bundle: zhTW,
    mentioned: '提及位置',
    expand: '展開提及位置',
    collapse: '摺疊提及位置',
    closes: '關閉此議題',
    load: '載入更多提及',
    previous: '載入先前的活動',
    failure: '無法載入更多提及。請再試一次。',
    summary: '在 4 個拉取請求（3 個已合併）、2 個議題、3 個提交中被提及',
    updated: '在 1 個拉取請求、25 個議題中被提及',
    mentions: '5 次提及',
    actors: 'mkvlrn, alexr00, lramos15 和其他 2 人'
  }
])('聚焦议题时间线引用和活动面板（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  function start(html: string) {
    history.replaceState({}, '', '/microsoft/vscode/issues/519?panel=activity')
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('原生引用卡片翻译固定标题、折叠按钮和关闭标记，保留关联议题标题与链接', () => {
    const t = start(
      '<div><button id=toggle aria-label="Collapse Mentioned in" aria-expanded=true data-telemetry-action=issues.references.collapse></button>' +
        '<h2 id=heading>Mentioned in</h2><span>12+</span></div>' +
        '<section id=references aria-label="Mentioned in"><ul><li>' +
        '<a id=reference href=/microsoft/vscode/pull/123><span id=title class=markdown-title>Load more mentions</span> #123</a>' +
        '<span id=closes>Closes this issue</span></li></ul>' +
        '<button id=load data-telemetry-action=issues.references.load_more>Load more mentions</button></section>' +
        '<button id=previous>Load previous activity</button><span id=more>+ more</span>' +
        '<div role=status id=failure>Couldn’t load more mentions. Try again.</div>'
    )
    expect(element('heading').textContent).toBe(locale.mentioned)
    expect(element('toggle').getAttribute('aria-label')).toBe(locale.collapse)
    expect(element('references').getAttribute('aria-label')).toBe(locale.mentioned)
    expect(element('title').textContent).toBe('Load more mentions')
    expect(element('reference').getAttribute('href')).toBe('/microsoft/vscode/pull/123')
    expect(element('closes').textContent).toBe(locale.closes)
    expect(element('load').textContent).toBe(locale.load)
    expect(element('previous').textContent).toBe(locale.previous)
    expect(element('failure').textContent).toBe(locale.failure)
    expect(element('more').textContent).toBe('+ 更多')
    element('toggle').setAttribute('aria-label', 'Expand Mentioned in')
    element('toggle').setAttribute('aria-expanded', 'false')
    t.flush()
    expect(element('toggle').getAttribute('aria-label')).toBe(locale.expand)
    t.stop()
    expect(element('toggle').getAttribute('aria-label')).toBe('Expand Mentioned in')
    expect(element('heading').textContent).toBe('Mentioned in')
    expect(element('load').textContent).toBe('Load more mentions')
  })

  it('引用数量、合并数量、提及次数和参与者名单支持动态计数，保留用户名', () => {
    const source = 'Mentioned in 4 pull requests (3 merged), 2 issues and 3 commits'
    const t = start(
      '<span id=summary>' +
        source +
        '</span><button id=summaryLabel aria-label="' +
        source +
        '"></button>' +
        '<span id=mentions>5 mentions</span><span id=actors>mkvlrn, alexr00, lramos15 and 2 others</span>'
    )
    expect(element('summary').textContent).toBe(locale.summary)
    expect(element('summaryLabel').getAttribute('aria-label')).toBe(locale.summary)
    expect(element('mentions').textContent).toBe(locale.mentions)
    expect(element('actors').textContent).toBe(locale.actors)
    element('summary').textContent = 'Mentioned in 1 pull request and 25 issues'
    element('summaryLabel').setAttribute('aria-label', 'Mentioned in 1 pull request and 25 issues')
    element('mentions').textContent = '987 mentions'
    element('actors').textContent = 'octocat and 17 others'
    t.flush()
    expect(element('summary').textContent).toBe(locale.updated)
    expect(element('summaryLabel').getAttribute('aria-label')).toBe(locale.updated)
    expect(element('mentions').textContent).toBe('987 次提及')
    expect(element('actors').textContent).toBe('octocat 和其他 17 人')
    t.stop()
    expect(element('summary').textContent).toBe('Mentioned in 1 pull request and 25 issues')
    expect(element('summaryLabel').getAttribute('aria-label')).toBe('Mentioned in 1 pull request and 25 issues')
    expect(element('actors').textContent).toBe('octocat and 17 others')
  })

  it('不翻译用户 Markdown、标题、代码及用户名，也不接受任意自然语言摘要', () => {
    const prose = 'Mentioned in 2 issues'
    const actors = 'mkvlrn, alexr00, lramos15 and 2 others'
    start(
      '<div id=prose class=markdown-body>' +
        prose +
        '<span id=bodyActors>' +
        actors +
        '</span></div>' +
        '<a href=/microsoft/vscode/issues/123><span id=title class=markdown-title>Closes this issue</span></a>' +
        '<pre id=code>' +
        prose +
        '</pre><span id=user data-hovercard-type=user>Collapse</span>' +
        '<span id=unknown>Mentioned in 2 issues and important discussions</span>'
    )
    expect(element('prose').firstChild!.textContent).toBe(prose)
    expect(element('bodyActors').textContent).toBe(actors)
    expect(element('title').textContent).toBe('Closes this issue')
    expect(element('code').textContent).toBe(prose)
    expect(element('user').textContent).toBe('Collapse')
    expect(element('unknown').textContent).toBe('Mentioned in 2 issues and important discussions')
    expect(matcher.translate('+ more', ['common', 'repository'])).toBeUndefined()
  })
})
