import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

describe.each([
  { name: '简体', bundle: zhCN, count: '个 AI 资源' },
  { name: '繁体', bundle: zhTW, count: '個 AI 資源' }
])('搜索筛选提示与 AI 资源计数（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string): Translator {
    history.replaceState({}, '', '/search?q=java+is%3Aprivate&type=code')
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, translateTime: false })
    translator.start()
    return translator
  }

  it('真实侧栏排除提示汉化并保留语言、关联按钮及筛选查询', async () => {
    const href = '/search?q=java+is%3Aprivate+language%3AMarkdown&type=code'
    const t = start(
      '<ul data-testid="filter-groups"><li data-component="ActionList.Item" data-has-trailing-action="true">' +
        '<a data-component="Link" href="' +
        href +
        '"><span class="languageCircle__example"></span>' +
        '<span data-component="ActionList.Item.Label"><div id="language" title="Markdown">Markdown</div></span></a>' +
        '<span data-component="ActionList.TrailingAction"><button id="exclude-button" data-component="IconButton" aria-labelledby="exclude-tip"></button>' +
        '<span id="exclude-tip" data-component="Tooltip" aria-hidden="true" popover="auto">Exclude Markdown</span></span></li></ul>'
    )
    const button = $('#exclude-button') as HTMLButtonElement
    const tip = $('#exclude-tip')
    const link = document.querySelector('a')!
    expect(tip.textContent).toBe('排除 Markdown')
    expect(button.getAttribute('aria-labelledby')).toBe(tip.id)
    expect($('#language').textContent).toBe('Markdown')
    expect($('#language').getAttribute('title')).toBe('Markdown')
    expect(link.getAttribute('href')).toBe(href)
    for (const value of ['HTML', 'C++', 'setube/github-chinese', 'src/code/']) {
      tip.firstChild!.textContent = 'Exclude ' + value
      await settle()
      expect(tip.textContent).toBe('排除 ' + value)
    }
    tip.replaceChildren(document.createTextNode('Exclude Markdown'))
    await settle()
    expect(tip.textContent).toBe('排除 Markdown')
    expect($('#exclude-button')).toBe(button)
    expect(link.getAttribute('href')).toBe(href)
    t.stop()
    expect(tip.textContent).toBe('Exclude Markdown')
  })

  it('空结果页的 AI 资源替代链接处理单复数和动态数量，保留跳转查询', async () => {
    const href = '/search?q=000000004161a61d++is%3Aprivate&type=ai_resources'
    const t = start(
      '<p class="description__example">However we found <a id="ai-count" data-component="Link" href="' +
        href +
        '">' +
        '1 ai resource</a> that matched your search query. Alternatively try one of the tips below.</p>'
    )
    const link = $('#ai-count')
    expect(link.textContent).toBe('1 ' + locale.count)
    expect(link.getAttribute('href')).toBe(href)
    for (const count of ['2', '1,234', '1.2k']) {
      link.replaceChildren(...[count, ' ai resources'].map(text => document.createTextNode(text)))
      await settle()
      expect(link.textContent).toBe(count + ' ' + locale.count)
    }
    t.stop()
    expect(link.textContent).toBe('1.2k ai resources')
    expect(link.getAttribute('href')).toBe(href)
  })

  it('用户查询、结果标题与摘要、代码不因界面规则被改写', () => {
    start(
      '<input id="query" value="Exclude Markdown"><span id="qb-input-query">1 ai resource</span>' +
        '<div data-testid="results-list"><h3 class="search-title"><a id="title">Exclude Markdown</a></h3>' +
        '<div class="Content__example" id="summary">1 ai resource</div></div>' +
        '<pre id="code">Exclude Markdown</pre>'
    )
    expect(($('#query') as HTMLInputElement).value).toBe('Exclude Markdown')
    expect($('#qb-input-query').textContent).toBe('1 ai resource')
    expect($('#title').textContent).toBe('Exclude Markdown')
    expect($('#summary').textContent).toBe('1 ai resource')
    expect($('#code').textContent).toBe('Exclude Markdown')
  })
})
