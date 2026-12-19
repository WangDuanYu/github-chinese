import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

/** GitHub AI resource SearchResultsHeader 的可见标题与 sr-only 标题共用完整原文。 */
function resultHeader(): string {
  return (
    '<div class="prc-PageLayout-Content-xWL-A" data-width="xlarge">' +
    '<div id="results-header" class="ResultsHeader__Vct7D1">' +
    '<h2 class="sr-only prc-Heading-Heading-MtWFE" data-component="Heading" data-react-autofocus="true" ' +
    'id="search-results-count" tabindex="-1"></h2>' +
    '<span aria-hidden="true" class="ResultsHeading__WXAzrF"></span>' +
    '<span class="ResultsTime__R4y09z">(379 ms)</span></div>' +
    '<section aria-label="AI resource results"></section></div>'
  )
}

const headingSelector = '#search-results-count, #results-header > span[class*="ResultsHeading__"]'

describe.each([
  { name: '简体', bundle: zhCN, suffix: ' 的搜索结果', loading: '正在加载 ', resources: ' 的 AI 资源', count: '个结果' },
  { name: '繁体', bundle: zhTW, suffix: ' 的搜尋結果', loading: '正在載入 ', resources: ' 的 AI 資源', count: '項結果' }
])('AI 资源原生搜索标题（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  function start(source: string): Translator {
    history.replaceState(null, '', '/search?q=java+is%3Aprivate++is%3Afeatured&type=ai_resources')
    document.body.innerHTML = resultHeader() + '<div id="updates"></div>'
    for (const heading of document.querySelectorAll(headingSelector)) heading.textContent = source
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  function expectHeadings(expected: string): void {
    const headings = document.querySelectorAll(headingSelector)
    expect(headings).toHaveLength(2)
    for (const heading of headings) expect(heading.textContent).toBe(expected)
  }

  it('只翻译固定前缀，保留查询中的双空格、大小写、标点与首尾空白', () => {
    const query = '  Type is:private  is:featured Type:React\t"Copy code"  '
    start('Results for ' + query)
    expectHeadings(query + locale.suffix)
    expect($('#search-results-count').getAttribute('tabindex')).toBe('-1')
    expect(document.querySelector('.ResultsTime__R4y09z')!.textContent).toMatch(/379/)
  })

  it.each(['Type', 'Pages', 'java is:private  is:featured', 'Results for Type'])('查询后缀 %s 不再交给通用词典', query => {
    const source = 'Results for ' + query
    start(source)
    expectHeadings(query + locale.suffix)
    translator!.setMatcher(createMatcher(locale.bundle))
    expectHeadings(query + locale.suffix)
  })

  it.each(['Type', 'Pages', 'java is:private  is:featured'])('没有官方前缀的查询 %s 保持原文', source => {
    start(source)
    expectHeadings(source)
    translator!.setMatcher(createMatcher(locale.bundle))
    expectHeadings(source)
  })

  it.each([
    ['0', 'results'],
    ['1', 'result'],
    ['14', 'results'],
    ['1.2k', 'results']
  ])('带 %s %s 的标题保持查询原文', (count, kind) => {
    const query = 'java is:private  is:featured'
    start(`${count} ${kind} for ${query}`)
    expectHeadings(`${query} 的 ${count} ${locale.count}`)
  })

  it.each(['Results for', 'Loading AI resources for', '14 results for'])('模板 %s 保留查询中的替换标记字面量', template => {
    const query = '  $& {} $$ $1  Type  '
    start(template + ' ' + query)
    const expected =
      template === 'Results for'
        ? query + locale.suffix
        : template === 'Loading AI resources for'
          ? locale.loading + query + locale.resources
          : query + ' 的 14 ' + locale.count
    expectHeadings(expected)
    translator!.setMatcher(createMatcher(locale.bundle))
    expectHeadings(expected)
  })

  it('同一 Text 被 React 重绘及查询改变后重新翻译', async () => {
    start('Results for Type is:private  is:featured')
    const headings = [...document.querySelectorAll(headingSelector)]
    const nodes = headings.map(heading => heading.firstChild!)
    for (let index = 0; index < nodes.length; index++) nodes[index]!.textContent = 'Results for Pages  Type'
    await settle()
    expectHeadings('Pages  Type' + locale.suffix)
    for (let index = 0; index < headings.length; index++) expect(headings[index]!.firstChild).toBe(nodes[index])
  })

  it('加载、完成和空结果模板切换时始终保留原始查询', async () => {
    const query = 'java is:private  is:featured'
    start('Results for ' + query)
    for (const heading of document.querySelectorAll(headingSelector)) heading.firstChild!.textContent = 'Loading AI resources for ' + query
    await settle()
    expectHeadings(locale.loading + query + locale.resources)
    for (const heading of document.querySelectorAll(headingSelector)) heading.firstChild!.textContent = '14 results for ' + query
    await settle()
    expectHeadings(query + ' 的 14 ' + locale.count)
    for (const heading of document.querySelectorAll(headingSelector)) heading.firstChild!.textContent = '0 results for ' + query
    await settle()
    expectHeadings(query + ' 的 0 ' + locale.count)
  })

  it('标题和 Text 延迟插入及整体替换后均可翻译', async () => {
    const t = start('Results for Type')
    $('#results-header').parentElement!.remove()
    await settle()
    $('#updates').innerHTML = resultHeader()
    for (const heading of document.querySelectorAll(headingSelector)) heading.textContent = 'Results for Pages  Type'
    await settle()
    expectHeadings('Pages  Type' + locale.suffix)
    for (const heading of document.querySelectorAll(headingSelector)) heading.textContent = 'Results for React  Type'
    await settle()
    expectHeadings('React  Type' + locale.suffix)
    t.stop()
    expectHeadings('Results for React  Type')
  })

  it('节点失去及恢复原生身份时还原并重新判断', async () => {
    const source = 'Results for Type  Pages'
    start(source)
    const header = $('#results-header')
    header.className = 'ordinary-heading'
    await settle()
    expectHeadings(source)
    header.className = 'ResultsHeader__Vct7D1'
    await settle()
    expectHeadings('Type  Pages' + locale.suffix)
    const heading = $('#search-results-count')
    heading.id = 'ordinary-title'
    await settle()
    expect(heading.textContent).toBe(source)
    heading.id = 'search-results-count'
    await settle()
    expect(heading.textContent).toBe('Type  Pages' + locale.suffix)
  })

  it('bare query 的原生标记晚到时恢复被通用词条改写的原文', async () => {
    start('Type')
    const heading = $('#search-results-count')
    heading.id = 'ordinary-title'
    heading.textContent = 'Type'
    await settle()
    heading.id = 'search-results-count'
    await settle()
    expect(heading.textContent).toBe('Type')
  })

  it('移入正文的标题还原，正文内的同形结构保持原文', async () => {
    const source = 'Results for Type  Pages'
    start(source)
    $('#updates').innerHTML = '<div id="prose" class="markdown-body"></div>'
    $('#prose').append($('#results-header'))
    await settle()
    expectHeadings(source)
    document.body.append($('#results-header'))
    await settle()
    expectHeadings('Type  Pages' + locale.suffix)
  })

  it('普通正文与查询框不应用结果模板翻译', async () => {
    start('Results for Type')
    $('#updates').innerHTML =
      '<h2 id="ordinary">Results for Type  Pages</h2><div class="markdown-body" id="prose">Results for Type  Pages</div>' +
      '<input id="query" value="Results for Type  Pages"><div id="qb-input-query">Results for Type  Pages</div>'
    await settle()
    expect($('#ordinary').textContent).toBe('Results for Type  Pages')
    expect($('#prose').textContent).toBe('Results for Type  Pages')
    expect(($('#query') as HTMLInputElement).value).toBe('Results for Type  Pages')
    expect($('#qb-input-query').textContent).toBe('Results for Type  Pages')
  })

  it('同页查询与导航保留旧屏，离开搜索后还原标题', async () => {
    const source = 'Results for Type  Pages'
    const t = start(source)
    t.beginNavigation()
    history.replaceState(null, '', '/search?q=Pages&type=ai_resources')
    t.checkLocation()
    $('#updates').innerHTML = '<span>Loading...</span>'
    await settle()
    expectHeadings('Type  Pages' + locale.suffix)
    t.endNavigation()
    expectHeadings('Type  Pages' + locale.suffix)
    t.beginNavigation()
    history.replaceState(null, '', '/dashboard')
    t.checkLocation()
    $('#updates').innerHTML = '<span>Loading...</span>'
    await settle()
    expectHeadings('Type  Pages' + locale.suffix)
    t.endNavigation()
    expectHeadings(source)
  })

  it('语言切换与停止后仍可恢复完整原文，包括已分离节点', () => {
    const query = 'Type is:private  is:featured'
    const source = 'Results for ' + query
    const t = start(source)
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    expectHeadings(query + ' 的搜尋結果')
    t.setLocale(createMatcher(zhCN), 'zh-CN')
    expectHeadings(query + ' 的搜索结果')
    const detached = $('#results-header')
    detached.remove()
    t.stop()
    expect(detached.querySelector('h2')!.textContent).toBe(source)
    expect(detached.querySelector('.ResultsHeading__WXAzrF')!.textContent).toBe(source)
  })
})
