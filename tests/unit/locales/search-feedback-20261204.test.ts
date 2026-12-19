import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const emptyTips = [
  ['Try one of the tips below to find more discussions', '可尝试以下提示查找更多讨论', '嘗試以下提示以找到更多討論'],
  ['Try one of the tips below to find more issues', '可尝试以下提示查找更多议题', '嘗試以下提示以找到更多議題'],
  ['Try searching for repositories instead?', '改为搜索存储库？', '改為搜尋儲存庫？']
] as const

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    column: 1,
    hidden: '已隐藏 12 个内容相同的文件。',
    all: '显示所有文件',
    status: '状态：429 消息：',
    grouped: '内容相同的文件已归为一组。',
    hide: '改为隐藏这些重复文件',
    more: '+1 个内容相同的文件',
    inside: '位于',
    remove: '（按退格键或删除键移除）'
  },
  {
    name: '繁体',
    bundle: zhTW,
    column: 2,
    hidden: '已隱藏 12 個內容相同的檔案。',
    all: '顯示所有檔案',
    status: '狀態：429 訊息：',
    grouped: '內容相同的檔案已歸為一組。',
    hide: '改為隱藏這些重複檔案',
    more: '+1 個內容相同的檔案',
    inside: '位於',
    remove: '（按 Backspace 或 Delete 鍵移除）'
  }
])('搜索反馈动态界面（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string): Translator {
    history.replaceState({}, '', '/search?q=language%3ATypeScript&type=code')
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, translateTime: false })
    translator.start()
    return translator
  }

  it('空结果提示与切换搜索类型链接在延迟加载和重建后仍翻译', async () => {
    const t = start('<main id="empty"></main>')
    $('#empty').innerHTML =
      emptyTips
        .slice(0, 2)
        .map(([source], index) => '<p id="tip-' + index + '">' + source + '</p>')
        .join('') + '<a id="switch" href="/search?q=foo&type=repositories">Try searching for repositories instead?</a>'
    await settle()
    emptyTips.slice(0, 2).forEach((row, index) => expect($('#tip-' + index).textContent).toBe(row[locale.column]))
    expect($('#switch').textContent).toBe(emptyTips[2][locale.column])
    expect($('#switch').getAttribute('href')).toBe('/search?q=foo&type=repositories')
    $('#tip-0').replaceChildren(document.createTextNode(emptyTips[1][0]))
    await settle()
    expect($('#tip-0').textContent).toBe(emptyTips[1][locale.column])
    t.stop()
    expect($('#tip-0').textContent).toBe(emptyTips[1][0])
    expect($('#switch').textContent).toBe(emptyTips[2][0])
  })

  it('同内容文件隐藏数支持拆分数字和动态更新，显示全部按钮保留原生行为', async () => {
    const t = start('<div id="group"><span id="hidden"></span><button id="all">Show all files</button></div>')
    const hidden = $('#hidden')
    const button = $('#all') as HTMLButtonElement
    let clicks = 0
    button.addEventListener('click', () => clicks++)
    hidden.append(...['Hiding ', '12', ' files with identical content.'].map(text => document.createTextNode(text)))
    await settle()
    expect(hidden.textContent).toBe(locale.hidden)
    expect(button.textContent).toBe(locale.all)
    button.click()
    expect(clicks).toBe(1)
    hidden.replaceChildren(...['Hiding ', '1,234', ' files with identical content.'].map(text => document.createTextNode(text)))
    await settle()
    expect(hidden.textContent).toBe(locale.hidden.replace('12', '1,234'))
    expect($('#all')).toBe(button)
    t.stop()
    expect(hidden.textContent).toBe('Hiding 1,234 files with identical content.')
    expect(button.textContent).toBe('Show all files')
  })

  it('实际分组提示条的图标与原生链接不变，切换隐藏状态后重新翻译', async () => {
    const t = start(
      '<div class="duplicateInfoBar__example"><span class="fgMuted__example" id="group-info"><svg aria-hidden="true"><path d="M0 0"></path></svg>' +
        'Files with identical content are grouped together. <button data-component="Link" data-inline="true" href="#" id="group-toggle">Hide these extra files instead</button></span></div>'
    )
    const info = $('#group-info')
    const button = $('#group-toggle') as HTMLButtonElement
    const icon = info.querySelector('svg')!
    const message = [...info.childNodes].find(node => node.nodeType === Node.TEXT_NODE)!
    expect(message.textContent!.trim()).toBe(locale.grouped)
    expect(button.textContent).toBe(locale.hide)
    message.textContent = 'Hiding 12 files with identical content. '
    button.firstChild!.textContent = 'Show all files'
    await settle()
    expect(message.textContent!.trim()).toBe(locale.hidden)
    expect(button.textContent).toBe(locale.all)
    expect(info.querySelector('svg')).toBe(icon)
    expect($('#group-toggle')).toBe(button)
    expect(button.getAttribute('href')).toBe('#')
    t.stop()
    expect(message.textContent).toBe('Hiding 12 files with identical content. ')
    expect(button.textContent).toBe('Show all files')
  })

  it('展开同内容文件按钮覆盖单复数和拆成独立文本节点的 with', async () => {
    const t = start('<button><span data-component="text" class="prc-Button-Label-FWkx3" id="more-files"></span></button>')
    const label = $('#more-files')
    for (const count of ['1', '3', '1,234']) {
      label.replaceChildren(
        ...['+', count, ' more ', count === '1' ? 'file' : 'files', ' ', 'with', ' the same content'].map(text =>
          document.createTextNode(text)
        )
      )
      await settle()
      expect(label.textContent).toBe(locale.more.replace('1', count))
    }
    t.stop()
    expect(label.textContent).toBe('+1,234 more files with the same content')
  })

  it('存储库范围令牌中的 in 汉化并保留存储库名称、路径和查询原文', async () => {
    const t = start(
      '<span class="resultCountWrapper__example"><span class="filterTokenWrapper__example" id="range-token">in' +
        '<span data-is-remove-btn="true"><a class="prc-Token-TokenTextContainer" href="/lanedirt/OGameX" id="range-repo">lanedirt/OGameX' +
        '<span class="prc-src-InternalVisuallyHidden" id="remove-hint"> (press backspace or delete to remove)</span></a></span></span></span>' +
        '<input id="query" value="repo:lanedirt/OGameX in:file"><p id="outside">in</p><code id="operator">in</code>'
    )
    const token = $('#range-token')
    const repo = $('#range-repo')
    expect(token.firstChild!.textContent).toBe(locale.inside)
    expect(repo.firstChild!.textContent).toBe('lanedirt/OGameX')
    expect(repo.getAttribute('href')).toBe('/lanedirt/OGameX')
    expect($('#remove-hint').textContent!.trim()).toBe(locale.remove)
    expect(($('#query') as HTMLInputElement).value).toBe('repo:lanedirt/OGameX in:file')
    expect($('#outside').textContent).toBe('in')
    expect($('#operator').textContent).toBe('in')
    token.firstChild!.textContent = 'in'
    await settle()
    expect(token.firstChild!.textContent).toBe(locale.inside)
    t.stop()
    expect(token.firstChild!.textContent).toBe('in')
    expect(repo.getAttribute('href')).toBe('/lanedirt/OGameX')
    expect($('#remove-hint').textContent!.trim()).toBe('(press backspace or delete to remove)')
  })

  it('真实 Blankslate 段落翻译错误前缀，服务端消息中的词条和特殊字符保持原样', async () => {
    // RouterErrorBoundary 的 Blankslate.Description 是包含整段插值消息的普通段落。
    const message = 'Too many requests; query="Show all files" & path=src/example.ts'
    const t = start(
      '<div data-component="Blankslate"><p data-component="Blankslate.Description" class="prc-Blankslate-Description-sample" id="error">' +
        'Status: 429 Message: Too many requests; query="Show all files" &amp; path=src/example.ts</p></div>'
    )
    const error = $('#error')
    expect(error.textContent).toBe(locale.status + ' ' + message)
    const nextMessage = 'Service unavailable: <retry-after> & message="Show all files"'
    error.firstChild!.textContent = 'Status: 503 Message: ' + nextMessage
    await settle()
    expect(error.textContent).toBe(locale.status.replace('429', '503') + ' ' + nextMessage)
    expect(error.firstElementChild).toBeNull()
    t.stop()
    expect(error.textContent).toBe('Status: 503 Message: ' + nextMessage)
  })

  it('错误前缀与动态消息拆成多个文本节点后继续翻译并兼容空消息', async () => {
    const t = start('<div data-component="Blankslate"><p class="prc-Blankslate-Description-sample" id="error"></p></div>')
    const error = $('#error')
    error.append(...['Status: ', '429', ' Message:'].map(text => document.createTextNode(text)))
    await settle()
    expect(error.textContent).toBe(locale.status)
    error.replaceChildren(
      ...['Status: ', '404', ' Message: ', 'Repository ', 'owner/example', ' not found'].map(text => document.createTextNode(text))
    )
    await settle()
    expect(error.textContent).toBe(locale.status.replace('429', '404') + ' Repository owner/example not found')
    error.replaceChildren(...['Status: ', '503', ' Message:'].map(text => document.createTextNode(text)))
    await settle()
    expect(error.textContent).toBe(locale.status.replace('429', '503'))
    t.stop()
    expect(error.textContent).toBe('Status: 503 Message:')
  })

  it('结果正文、代码片段和用户查询保留原文', () => {
    const source = 'Hiding 12 files with identical content.'
    const t = start(
      '<div data-testid="results-list"><h3 class="search-title"><a href="/octocat/example" id="title">Show all files</a></h3>' +
        '<div class="Content__sample" id="description">' +
        source +
        '</div></div>' +
        '<pre id="code">Status: 429 Message:</pre><code id="inline-code">Show all files</code>' +
        '<input id="query" value="Hiding 12 files with identical content.">'
    )
    expect($('#description').textContent).toBe(source)
    expect($('#code').textContent).toBe('Status: 429 Message:')
    expect($('#inline-code').textContent).toBe('Show all files')
    expect($('#title').textContent).toBe('Show all files')
    expect(($('#query') as HTMLInputElement).value).toBe(source)
    t.stop()
    expect($('#description').textContent).toBe(source)
  })
})
