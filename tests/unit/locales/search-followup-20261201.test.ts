import { afterEach, describe, expect, it } from 'vitest'
import { IGNORE_SELECTORS } from '../../../src/core/ignore'
import { createMatcher } from '../../../src/core/matcher'
import { compileIgnoreIndex } from '../../../src/core/selectors'
import { createTranslator, type Translator } from '../../../src/core/translator'
import cnCommon from '../../../src/locales/zh-CN/common'
import cnCommonUi from '../../../src/locales/zh-CN/common-ui'
import cnSearch from '../../../src/locales/zh-CN/search'
import twCommon from '../../../src/locales/zh-TW/common'
import twCommonUi from '../../../src/locales/zh-TW/common-ui'
import twSearch from '../../../src/locales/zh-TW/search'

const bundles = {
  'zh-CN': [cnCommon, cnCommonUi, cnSearch],
  'zh-TW': [twCommon, twCommonUi, twSearch]
} as const

let translator: Translator | undefined

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
})

function start(html: string, language: keyof typeof bundles): void {
  const [common, commonUi, search] = bundles[language]
  document.body.innerHTML = html
  translator = createTranslator({
    host: window,
    matcher: createMatcher([
      ['common', common],
      ['common', commonUi],
      ['search', search]
    ]),
    resolvePages: () => ['common', 'search']
  })
  translator.start()
}

describe('搜索页面反馈 2026-12-01', () => {
  it.each([
    ['zh-CN', 'AI 资源搜索结果', 'AI 资源', '资源类型', 'MCP 服务器', '插件'],
    ['zh-TW', 'AI 資源搜尋結果', 'AI 資源', '資源類型', 'MCP 伺服器', '外掛程式']
  ] as const)('AI 资源侧栏与页面标题翻译，查询词和结果内容保持原文：%s', (language, title, resources, types, mcp, plugin) => {
    document.title = 'AI resource search results · octocat'
    start(
      '<h1 id="heading" class="sr-only">ai_resources Search Results · org:octo-org mcp</h1>' +
        '<nav><a id="resources" href="/search?q=org%3Aocto-org&amp;type=ai_resources">AI resources</a></nav>' +
        '<aside><h2 id="types">Resource types</h2><button id="mcp">MCP Server</button><button id="plugin">Plugin</button></aside>' +
        '<div data-testid="results-list"><h3 class="search-title"><a href="/octocat/sample">Plugin</a></h3>' +
        '<div class="Content__sample">AI resources</div></div>',
      language
    )
    expect(document.title).toBe(`${title} · octocat`)
    expect(document.querySelector('#heading')?.textContent).toBe(`${title} · org:octo-org mcp`)
    expect(document.querySelector('#resources')?.textContent).toBe(resources)
    expect(document.querySelector('#types')?.textContent).toBe(types)
    expect(document.querySelector('#mcp')?.textContent).toBe(mcp)
    expect(document.querySelector('#plugin')?.textContent).toBe(plugin)
    expect(document.querySelector('.search-title')?.textContent).toBe('Plugin')
    expect(document.querySelector('[class^="Content__"]')?.textContent).toBe('AI resources')
  })

  it.each([
    ['zh-CN', '没有与搜索匹配的 AI 资源', '可尝试以下提示查找更多 AI 资源', 'org:octo-org label:bug 的 1.2k 个结果'],
    ['zh-TW', '沒有與搜尋相符的 AI 資源', '可嘗試以下提示尋找更多 AI 資源', 'org:octo-org label:bug 的 1.2k 項結果']
  ] as const)('AI 资源空结果和拆分数量翻译：%s', (language, heading, tip, count) => {
    start(
      '<h2 id="empty">Your search did not match any AI resources</h2>' +
        '<p id="tip">Try one of the tips below to find more AI resources</p>' +
        '<p id="typo">Try one of the tips below to find more Al resources</p><h2 id="count"></h2>',
      language
    )
    expect(document.querySelector('#empty')?.textContent).toBe(heading)
    expect(document.querySelector('#tip')?.textContent).toBe(tip)
    expect(document.querySelector('#typo')?.textContent).toBe(tip)
    const countElement = document.querySelector('#count')!
    countElement.append(...['1.2k', ' results for ', 'org:octo-org label:bug'].map(text => document.createTextNode(text)))
    translator!.flush()
    expect(countElement.textContent).toBe(count)
  })

  it.each([
    ['zh-CN', '搜索市场时不支持 label 限定符。', '搜索存储库时不支持 assignee 限定符。改为搜索议题？', '搜索 Wiki 时不支持 label 限定符。'],
    ['zh-TW', '搜尋市集時不支援 label 限定符。', '搜尋儲存庫時不支援 assignee 限定符。改為搜尋議題？', '搜尋 Wiki 時不支援 label 限定符。']
  ] as const)('限定符提示覆盖带冠词的市场及议题建议：%s', (language, marketplace, repositories, wiki) => {
    start(
      '<p id="marketplace">The label qualifier is not supported when searching the marketplace.</p>' +
        '<p id="repositories">The assignee qualifier is not supported when searching repositories. Try searching for issues instead?</p>' +
        '<p id="wiki">The label qualifier is not supported when searching wikis.</p>' +
        '<input id="query" value="label:bug assignee:octocat">',
      language
    )
    expect(document.querySelector('#marketplace')?.textContent).toBe(marketplace)
    expect(document.querySelector('#repositories')?.textContent).toBe(repositories)
    expect(document.querySelector('#wiki')?.textContent).toBe(wiki)
    expect(document.querySelector<HTMLInputElement>('#query')?.value).toBe('label:bug assignee:octocat')
  })

  it.each([
    ['zh-CN', '排除已存档', '搜索整个 GitHub'],
    ['zh-TW', '排除已封存', '搜尋整個 GitHub']
  ] as const)('已收录的侧栏和快速搜索提示不被忽略：%s', (language, archived, all) => {
    // 侧栏采用当前页面的 Truncate 结构；快速搜索建议只忽略查询名称，尾部界面说明正常处理。
    start(
      '<aside><div id="archived" class="prc-Truncate-Truncate-2G1eo" title="Exclude archived" style="--truncate-max-width:100%">Exclude archived</div></aside>' +
        '<ul role="listbox"><li role="none"><a id="qs-option-search-plain-Settings" data-testid="quick-search-suggestion" role="option" href="/search?q=Settings">' +
        '<span id="query-name" class="suggestionName__sample">Settings</span><span id="search-all" class="trailing__sample">Search all of GitHub</span></a></li></ul>',
      language
    )
    const search = bundles[language][2]
    const index = compileIgnoreIndex([...IGNORE_SELECTORS, ...(search.ignore ?? [])], document.createElement('div'))
    expect(document.querySelector('#archived')?.closest(index.selector)).toBeNull()
    expect(document.querySelector('#search-all')?.closest(index.selector)).toBeNull()
    expect(document.querySelector('#query-name')?.closest(index.selector)).not.toBeNull()
    expect(document.querySelector('#archived')?.textContent).toBe(archived)
    expect(document.querySelector('#archived')?.getAttribute('title')).toBe(archived)
    expect(document.querySelector('#search-all')?.textContent).toBe(all)
    expect(document.querySelector('#query-name')?.textContent).toBe('Settings')
  })

  it.each([
    {
      language: 'zh-CN',
      code: '代码',
      repositories: '存储库',
      resources: 'AI 资源',
      archived: '排除已存档',
      tip: '改为搜索议题？',
      next: '下一页',
      previous: '上一页'
    },
    {
      language: 'zh-TW',
      code: '程式碼',
      repositories: '儲存庫',
      resources: 'AI 資源',
      archived: '排除已封存',
      tip: '改為搜尋議題？',
      next: '下一頁',
      previous: '上一頁'
    }
  ] as const)('language 查询只保护真正的语言名称，导航与分页仍翻译：$language', locale => {
    const href = (type: string, suffix = '') => `/search?q=rust+label%3A+label%3A+language%3AMarkdown${suffix}&type=${type}&l=Markdown`
    const item = (id: string, label: string, type: string) =>
      `<li data-component="ActionList.Item"><a id="${id}" data-component="Link" href="${href(type)}"><span data-component="ActionList.LeadingVisual"><svg></svg></span><span data-component="ActionList.Item.Label">${label}</span></a></li>`
    const languageItem = (name: string) =>
      `<li data-component="ActionList.Item"><a id="language-${name}" data-component="Link" href="${href('code')}"><span data-component="ActionList.LeadingVisual"><div class="languageCircle__eF82_7"></div></span><span data-component="ActionList.Item.Label"><span class="prc-Truncate-Truncate-2G1eo" title="${name}">${name}</span></span></a></li>`
    const sourceCode = 'let message = "Next"; // Exclude archived'
    start(
      '<ul data-testid="filter-groups" id="facets">' +
        item('code', 'Code', 'code') +
        item('repositories', 'Repositories', 'repositories') +
        item('resources', 'AI resources', 'ai_resources') +
        `<li data-component="ActionList.Item"><a id="archived-link" data-component="Link" href="${href('code', '+NOT+is%3Aarchived')}"><span data-component="ActionList.LeadingVisual"><svg></svg></span><span data-component="ActionList.Item.Label"><div id="archived-label" class="prc-Truncate-Truncate-2G1eo" title="Exclude archived">Exclude archived</div></span></a></li>` +
        languageItem('Text') +
        '</ul>' +
        `<p><a id="tip-link" href="${href('issues')}">Try searching for issues instead?</a></p>` +
        `<nav><a id="previous" rel="prev" href="${href('code')}&p=1">Previous</a><a id="next" rel="next" href="${href('code')}&p=3">Next</a></nav>` +
        '<input id="query" value="rust label: label: language:Markdown">' +
        `<table><tbody><tr><td class="blob-code" id="code-content">${sourceCode}</td></tr></tbody></table>`,
      locale.language
    )
    for (const [id, expected] of [
      ['code', locale.code],
      ['repositories', locale.repositories],
      ['resources', locale.resources],
      ['archived-label', locale.archived],
      ['tip-link', locale.tip],
      ['next', locale.next],
      ['previous', locale.previous]
    ]) {
      expect(document.getElementById(id!)?.textContent).toBe(expected)
    }
    expect(document.querySelector('#archived-label')?.getAttribute('title')).toBe(locale.archived)
    expect(document.querySelector('#language-Text')?.textContent).toBe('Text')
    expect(document.querySelector('#language-Text [title]')?.getAttribute('title')).toBe('Text')
    expect(document.querySelector<HTMLInputElement>('#query')?.value).toBe('rust label: label: language:Markdown')
    expect(document.querySelector('#code-content')?.textContent).toBe(sourceCode)
    for (const [id, target] of [
      ['code', href('code')],
      ['repositories', href('repositories')],
      ['resources', href('ai_resources')],
      ['archived-link', href('code', '+NOT+is%3Aarchived')],
      ['tip-link', href('issues')],
      ['next', `${href('code')}&p=3`],
      ['previous', `${href('code')}&p=1`]
    ]) {
      expect(document.getElementById(id!)?.getAttribute('href')).toBe(target)
    }
    document.querySelector('#facets')!.insertAdjacentHTML('beforeend', languageItem('Reason') + item('later', 'Code', 'code'))
    translator!.flush()
    expect(document.querySelector('#later')?.textContent).toBe(locale.code)
    expect(document.querySelector('#language-Reason')?.textContent).toBe('Reason')
    expect(document.querySelector('#language-Reason [title]')?.getAttribute('title')).toBe('Reason')
    translator!.stop()
    for (const [id, source] of [
      ['code', 'Code'],
      ['repositories', 'Repositories'],
      ['resources', 'AI resources'],
      ['archived-label', 'Exclude archived'],
      ['tip-link', 'Try searching for issues instead?'],
      ['next', 'Next'],
      ['previous', 'Previous'],
      ['later', 'Code']
    ]) {
      expect(document.getElementById(id!)?.textContent).toBe(source)
    }
    expect(document.querySelector('#archived-label')?.getAttribute('title')).toBe('Exclude archived')
    expect(document.querySelector('#code-content')?.textContent).toBe(sourceCode)
  })
})
