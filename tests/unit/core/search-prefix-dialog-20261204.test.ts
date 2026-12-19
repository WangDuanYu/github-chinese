import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

// 2026-12-04 从 /search 的 prefixes 按钮打开后采集的官方 Dialog，包含真实查询首列。
const nativeDialog =
  '<div role="dialog" aria-labelledby="_r_5_" aria-describedby="_r_6_" aria-modal="true" data-position-narrow="center" data-position-regular="center" data-width="xlarge" data-height="auto" class="dialog__uPI0uX prc-Dialog-Dialog-G8cDF" data-component="Dialog" data-focus-trap="active"><span class="sentinel" tabindex="0" aria-hidden="true" style="position: absolute; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip: rect(0px, 0px, 0px, 0px); white-space: nowrap; border: 0px;"></span><div class="prc-Dialog-Header-f7Me-" data-component="Dialog.Header"><div class="prc-Dialog-HeaderInner-H-fFY"><div class="prc-Dialog-HeaderContent-mjAsn"><h1 class="prc-Dialog-Title-M-iPn" id="_r_5_" data-component="Dialog.Title">Search cheat sheet</h1></div><button data-component="Dialog.CloseButton" type="button" class="prc-Button-ButtonBase-9n-Xk prc-Button-IconButton-fyge7" data-loading="false" data-no-visuals="true" data-size="medium" data-variant="invisible" aria-labelledby="_r_7_"><svg data-component="Octicon" aria-hidden="true" focusable="false" class="octicon octicon-x" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.749.749 0 0 1 1.275.326.749.749 0 0 1-.215.734L9.06 8l3.22 3.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L8 9.06l-3.22 3.22a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"></path></svg></button><span class="prc-TooltipV2-Tooltip-tLeuB" data-direction="s" data-component="Tooltip" aria-hidden="true" id="_r_7_" popover="auto">Close</span></div></div><div class="prc-ScrollableRegion-ScrollableRegion--xtjK prc-Dialog-DialogOverflowWrapper-JvHzz" data-component="ScrollableRegion" aria-labelledby="_r_5_" role="region" tabindex="0"><div class="prc-Dialog-Body-bB903" data-component="Dialog.Body"><div class="overflow-auto markdown-body dialogBody__RnMJky"><p>GitHub’s search supports a variety of different operations. Here’s a quick cheat sheet for some of the common searches.</p><p>For more information, visit our <a class="Link--inTextBlock" href="https://docs.github.com/articles/about-searching-on-github">search help section</a>.</p><h2>Basic search</h2><table><thead><tr><th>This search</th><th>Finds repositories with…</th></tr></thead><tbody><tr><td>cat stars:&gt;100</td><td>Find cat repositories with greater than 100 stars.</td></tr><tr><td>user:defunkt</td><td>Get all repositories from the user defunkt.</td></tr><tr><td>tom location:"San Francisco, CA"</td><td>Find all tom users in "San Francisco, CA".</td></tr><tr><td>join extension:coffee</td><td>Find all instances of join in code with coffee extension.</td></tr><tr><td>NOT cat</td><td>Excludes all results containing cat.</td></tr></tbody></table><hr><h2>Repository search<a href="https://docs.github.com/articles/searching-repositories"><svg data-component="Octicon" focusable="false" aria-label="Help" class="octicon octicon-link-external helpIcon__y9cU8o" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z"></path></svg></a></h2><p>Repository search looks through the projects you have access to on GitHub. You can also filter the results:</p><table><thead><tr><th>This search</th><th>Finds repositories with…</th></tr></thead><tbody><tr><td>cat stars:&gt;100</td><td>Find cat repositories with greater than 100 stars.</td></tr><tr><td>user:defunkt</td><td>Get all repositories from the user defunkt.</td></tr><tr><td>pugs pushed:&gt;2013-01-28</td><td>Pugs repositories pushed to since Jan 28, 2013.</td></tr><tr><td>node.js forks:&lt;200</td><td>Find all node.js repositories with less than 200 forks.</td></tr><tr><td>jquery size:1024..4089</td><td>Find jquery repositories between the sizes 1024 and 4089 kB.</td></tr><tr><td>gitx fork:true</td><td>Repository search includes forks of gitx.</td></tr><tr><td>gitx fork:only</td><td>Repository search returns only forks of gitx.</td></tr></tbody></table><hr><h2>Code search<a href="https://docs.github.com/articles/searching-code"><svg data-component="Octicon" focusable="false" aria-label="Help" class="octicon octicon-link-external helpIcon__y9cU8o" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z"></path></svg></a></h2><p>Code search looks through the files hosted on GitHub. You can also filter the results:</p><table><thead><tr><th>This search</th><th>Finds repositories with…</th></tr></thead><tbody><tr><td>install repo:charles/privaterepo</td><td>Find all instances of install in code from the repository charles/privaterepo.</td></tr><tr><td>shogun user:heroku</td><td>Find references to shogun from all public heroku repositories.</td></tr><tr><td>join extension:coffee</td><td>Find all instances of join in code with coffee extension.</td></tr><tr><td>system size:&gt;1000</td><td>Find all instances of system in code of file size greater than 1000kbs.</td></tr><tr><td>examples path:/docs/</td><td>Find all examples in the path /docs/.</td></tr><tr><td>replace fork:true</td><td>Search replace in the source code of forks.</td></tr></tbody></table><hr><h2>Issue search<a href="https://docs.github.com/articles/searching-issues"><svg data-component="Octicon" focusable="false" aria-label="Help" class="octicon octicon-link-external helpIcon__y9cU8o" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z"></path></svg></a></h2><p>Issue search looks through issues and pull requests on GitHub. You can also filter the results:</p><table><thead><tr><th>This search</th><th>Finds issues…</th></tr></thead><tbody><tr><td>encoding user:heroku</td><td>Encoding issues across the Heroku organization.</td></tr><tr><td>cat is:open</td><td>Find cat issues that are open.</td></tr><tr><td>strange comments:&gt;42</td><td>Issues with more than 42 comments.</td></tr><tr><td>hard label:bug</td><td>Hard issues labeled as a bug.</td></tr><tr><td>author:mojombo</td><td>All issues authored by mojombo.</td></tr><tr><td>mentions:tpope</td><td>All issues mentioning tpope.</td></tr><tr><td>assignee:rtomayko</td><td>All issues assigned to rtomayko.</td></tr><tr><td>exception created:&gt;2012-12-31</td><td>Created since the beginning of 2013.</td></tr><tr><td>exception updated:&lt;2013-01-01</td><td>Last updated before 2013.</td></tr></tbody></table><hr><h2>User search<a href="https://docs.github.com/articles/searching-users"><svg data-component="Octicon" focusable="false" aria-label="Help" class="octicon octicon-link-external helpIcon__y9cU8o" role="img" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" display="inline-block" overflow="visible" style="vertical-align: text-bottom;"><path d="M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z"></path></svg></a></h2><p>User search finds users with an account on GitHub. You can also filter the results:</p><table><thead><tr><th>This search</th><th>Finds repositories with…</th></tr></thead><tbody><tr><td>fullname:"Linus Torvalds"</td><td>Find users with the full name "Linus Torvalds".</td></tr><tr><td>tom location:"San Francisco, CA"</td><td>Find all tom users in "San Francisco, CA".</td></tr><tr><td>chris followers:100..200</td><td>Find all chris users with followers between 100 and 200.</td></tr><tr><td>ryan repos:&gt;10</td><td>Find all ryan users with more than 10 repositories.</td></tr></tbody></table></div></div></div><span class="sentinel" tabindex="0" aria-hidden="true" style="position: absolute; width: 1px; height: 1px; padding: 0px; margin: -1px; overflow: hidden; clip: rect(0px, 0px, 0px, 0px); white-space: nowrap; border: 0px;"></span></div>'
const bodySelector = '.markdown-body[class*="dialogBody__"]'
const firstColumns = 'table > tbody > tr > td:first-child'
const descriptions = 'table > tbody > tr > td:nth-child(2)'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    other: zhTW,
    title: '搜索速查表',
    otherTitle: '搜尋速查表',
    heading: '基本搜索',
    help: '搜索帮助',
    rows: [
      '查找星标数超过 100 的 cat 存储库。',
      '查找自 2013 年 1 月 28 日以来有推送的 Pugs 存储库。',
      '查找 charles/privaterepo 存储库代码中所有 install。',
      '查找所有分配给 rtomayko 的议题。',
      '查找全名为“Linus Torvalds”的用户。'
    ]
  },
  {
    name: '繁体',
    bundle: zhTW,
    other: zhCN,
    title: '搜尋速查表',
    otherTitle: '搜索速查表',
    heading: '基本搜尋',
    help: '搜尋說明',
    rows: [
      '尋找星號數超過 100 的 cat 儲存庫。',
      '尋找自 2013 年 1 月 28 日以來有推送的 Pugs 儲存庫。',
      '尋找 charles/privaterepo 儲存庫程式碼中所有 install。',
      '尋找所有指派給 rtomayko 的議題。',
      '尋找全名為「Linus Torvalds」的使用者。'
    ]
  }
])('搜索前缀原生速查弹窗（$name）', locale => {
  let translator: Translator | undefined

  function start(html = nativeDialog, path = '/search'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function texts(selector: string): string[] {
    return [...document.querySelectorAll(selector)].map(element => element.textContent ?? '')
  }

  it('真实弹窗的介绍、章节、表头及全部说明翻译，原生查询、链接和节点保持', () => {
    document.body.innerHTML = nativeDialog
    const queries = texts(firstColumns)
    const originalDescriptions = texts(descriptions)
    const links = [...document.querySelectorAll('a')].map(link => link.getAttribute('href'))
    const t = start()
    const body = $(bodySelector)
    const firstQueryNode = document.querySelector(firstColumns)!.firstChild
    expect($('[data-component="Dialog.Title"]').textContent).toBe(locale.title)
    expect(body.querySelector('h2')!.textContent).toBe(locale.heading)
    expect(body.querySelector('p')!.textContent).toMatch(/[一-鿿]/)
    expect(body.querySelector('p:nth-child(2) a')!.textContent).toBe(locale.help)
    expect(texts('th')).toHaveLength(10)
    for (const heading of texts('th')) expect(heading).toMatch(/[一-鿿]/)
    expect(originalDescriptions).toHaveLength(31)
    const translatedDescriptions = texts(descriptions)
    for (let index = 0; index < translatedDescriptions.length; index++) {
      expect(translatedDescriptions[index]).not.toBe(originalDescriptions[index])
      expect(translatedDescriptions[index]).toMatch(/[一-鿿]/)
    }
    for (const row of locale.rows) expect(translatedDescriptions).toContain(row)
    expect(texts(firstColumns)).toEqual(queries)
    expect([...document.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual(links)
    t.stop()
    expect(document.querySelector(firstColumns)!.firstChild).toBe(firstQueryNode)
    expect(texts(descriptions)).toEqual(originalDescriptions)
    expect($('[data-component="Dialog.Title"]').textContent).toBe('Search cheat sheet')
    expect(texts(firstColumns)).toEqual(queries)
  })

  it('延迟打开与关闭后重新打开均翻译，框内 React 重写原文后继续翻译', async () => {
    start('<main id="portal"></main>')
    $('#portal').innerHTML = nativeDialog
    await settle()
    expect($('[data-component="Dialog.Title"]').textContent).toBe(locale.title)
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
    const firstDescription = document.querySelector(descriptions)!
    firstDescription.replaceChildren(document.createTextNode('Find cat repositories with greater than 100 stars.'))
    await settle()
    expect(firstDescription.textContent).toBe(locale.rows[0])
    $('#portal').replaceChildren()
    await settle()
    $('#portal').innerHTML = nativeDialog
    await settle()
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
    expect(document.querySelector(descriptions)!.textContent).toBe(locale.rows[0])
  })

  it('表格裸文本查询即使与通用界面词条相同也保持原文，动态首列也受保护', async () => {
    start()
    const query = document.querySelector(firstColumns)!
    query.textContent = 'Search'
    await settle()
    expect(query.textContent).toBe('Search')
    query.innerHTML = '<span>Open</span> <code>Code search</code>'
    await settle()
    expect(query.textContent).toBe('Open Code search')
    const row = document.createElement('tr')
    row.id = 'added-row'
    const addedQuery = document.createElement('td')
    addedQuery.textContent = 'Repository search'
    const addedDescription = document.createElement('td')
    addedDescription.textContent = 'Find cat repositories with greater than 100 stars.'
    row.append(addedQuery, addedDescription)
    $(bodySelector + ' tbody').append(row)
    await settle()
    expect($('#added-row td:first-child').textContent).toBe('Repository search')
    expect($('#added-row td:nth-child(2)').textContent).toBe(locale.rows[0])
  })

  it('普通 Markdown、评论与代码中的相同文案保持原文', () => {
    start(
      '<article class="markdown-body"><h2 id="user-heading">Basic search</h2><p id="user-description">Find cat repositories with greater than 100 stars.</p></article>' +
        '<section class="comment-body"><p id="comment">Repository search</p></section>' +
        '<pre id="source">Find cat repositories with greater than 100 stars.</pre>' +
        nativeDialog
    )
    expect($('#user-heading').textContent).toBe('Basic search')
    expect($('#user-description').textContent).toBe('Find cat repositories with greater than 100 stars.')
    expect($('#comment').textContent).toBe('Repository search')
    expect($('#source').textContent).toBe('Find cat repositories with greater than 100 stars.')
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
  })

  it.each([
    ['dialog', 'data-component="Dialog"', 'data-component="OtherDialog"'],
    ['body', 'data-component="Dialog.Body"', 'data-component="OtherBody"'],
    ['class', 'dialogBody__RnMJky', 'userBody__example'],
    ['help', 'https://docs.github.com/articles/about-searching-on-github', 'https://example.com/articles/about-searching-on-github']
  ])('缺少原生 %s 标记的 Markdown 不放行', (_name, original, replacement) => {
    start(nativeDialog.replace(original, replacement))
    expect($('.markdown-body h2').textContent).toBe('Basic search')
    expect(document.querySelector(descriptions)!.textContent).toBe('Find cat repositories with greater than 100 stars.')
  })

  it('其他页面中相同外观的 Markdown 不放行', () => {
    start(nativeDialog, '/setube/github-chinese/issues/40')
    expect($(bodySelector + ' h2').textContent).toBe('Basic search')
    expect(document.querySelector(descriptions)!.textContent).toBe('Find cat repositories with greater than 100 stars.')
  })

  it.each([
    ['[role="dialog"]', 'aria-labelledby', '_r_5_', 'other-title'],
    ['[role="dialog"]', 'aria-modal', 'true', 'false'],
    ['[data-component="Dialog.Title"]', 'id', '_r_5_', 'other-title'],
    [
      'a[href="https://docs.github.com/articles/about-searching-on-github"]',
      'href',
      'https://docs.github.com/articles/about-searching-on-github',
      'https://example.com/articles/about-searching-on-github'
    ]
  ])('原生关联 %s 的 %s 晚加入、失效和恢复时重判正文边界', async (selector, attribute, original, invalid) => {
    document.body.innerHTML = nativeDialog
    $(selector).removeAttribute(attribute)
    const html = document.body.innerHTML
    start(html)
    const element = $(
      selector === 'a[href="https://docs.github.com/articles/about-searching-on-github"]' ? bodySelector + ' p:nth-child(2) a' : selector
    )
    expect($(bodySelector + ' h2').textContent).toBe('Basic search')
    element.setAttribute(attribute, original)
    await settle()
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
    element.setAttribute(attribute, invalid)
    await settle()
    expect($(bodySelector + ' h2').textContent).toBe('Basic search')
    element.setAttribute(attribute, original)
    await settle()
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
  })

  it('标题文本晚写入以及被外部替换后重判正文边界', async () => {
    start(nativeDialog.replace('>Search cheat sheet</h1>', '>Other sheet</h1>'))
    const title = $('[data-component="Dialog.Title"]')
    expect($(bodySelector + ' h2').textContent).toBe('Basic search')
    title.firstChild!.textContent = 'Search cheat sheet'
    await settle()
    expect(title.textContent).toBe(locale.title)
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
    title.firstChild!.textContent = 'Other sheet'
    await settle()
    expect($(bodySelector + ' h2').textContent).toBe('Basic search')
    title.replaceChildren(document.createTextNode('Search cheat sheet'))
    await settle()
    expect($(bodySelector + ' h2').textContent).toBe(locale.heading)
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])(
    '显式退出 %s 不会因官方说明重入而被越过',
    exit => {
      start('<section ' + exit + '>' + nativeDialog + '</section>')
      expect($(bodySelector + ' h2').textContent).toBe('Basic search')
      expect(document.querySelector(descriptions)!.textContent).toBe('Find cat repositories with greater than 100 stars.')
    }
  )

  it('切换语言与停用后恢复，查询首列始终保持原样', () => {
    const t = start()
    const queries = texts(firstColumns)
    t.setMatcher(createMatcher(locale.other))
    expect($('[data-component="Dialog.Title"]').textContent).toBe(locale.otherTitle)
    expect(texts(firstColumns)).toEqual(queries)
    for (const description of texts(descriptions)) expect(description).toMatch(/[一-鿿]/)
    t.stop()
    expect($('[data-component="Dialog.Title"]').textContent).toBe('Search cheat sheet')
    expect($(bodySelector + ' h2').textContent).toBe('Basic search')
    expect(texts(firstColumns)).toEqual(queries)
  })
})
