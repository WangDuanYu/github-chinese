import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const EMPTY_TEMPLATES = "There aren't any project templates yet"
const stackMenu =
  '<li id="copy" tabindex="0" role="menuitem" data-telemetry-action="pull_requests.stack.copy" ' +
  'data-component="ActionList.Item" aria-keyshortcuts="c"><div><span data-component="ActionList.Item--DividerContainer">' +
  '<span id="copy-label" class="prc-ActionList-ItemLabel-81ohH" data-component="ActionList.Item.Label">' +
  '<span id="copy-text">Copy stack link</span></span></span></div></li>'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    copy: '复制堆栈链接',
    copied: '链接已复制！',
    announced: '堆栈链接已复制',
    summary: (count: string) => '堆叠了 ' + count + ' 个拉取请求 目标分支为',
    targeting: '目标分支为',
    empty: '还没有任何项目模板'
  },
  {
    name: '繁体',
    bundle: zhTW,
    copy: '複製堆疊連結',
    copied: '已複製連結！',
    announced: '已複製堆疊連結',
    summary: (count: string) => '堆疊了 ' + count + ' 個拉取請求 目標分支為',
    targeting: '目標分支為',
    empty: '還沒有任何專案範本'
  }
])('堆栈导航反馈与组织项目模板（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = '/energy-models/datarecord/pull/197'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('堆栈复制菜单成功后继续翻译可见和读屏反馈，保留菜单节点、事件和快捷键', async () => {
    const t = start('<ul role="menu">' + stackMenu + '</ul>')
    const menuItem = $('#copy')
    const label = $('#copy-label')
    let copies = 0
    menuItem.addEventListener('click', () => copies++)
    expect($('#copy-text').textContent).toBe(locale.copy)
    ;(menuItem as HTMLElement).click()
    expect(copies).toBe(1)
    label.innerHTML =
      '<span id="copied" aria-hidden="true">Link copied!</span>' +
      '<span id="announced" class="prc-VisuallyHidden-VisuallyHidden-Q0qSB">Stack link copied</span>'
    await settle()
    expect($('#copied').textContent).toBe(locale.copied)
    expect($('#announced').textContent).toBe(locale.announced)
    expect($('#copy')).toBe(menuItem)
    expect($('#copy-label')).toBe(label)
    expect(menuItem.getAttribute('aria-keyshortcuts')).toBe('c')
    expect(menuItem.getAttribute('data-telemetry-action')).toBe('pull_requests.stack.copy')
    t.stop()
    expect($('#copied').textContent).toBe('Link copied!')
    expect($('#announced').textContent).toBe('Stack link copied')
  })

  it('同一复制标签重建和复用原文时仍可再次翻译，停用还原最新状态', async () => {
    const t = start('<ul role="menu">' + stackMenu + '</ul>')
    const label = $('#copy-label')
    label.innerHTML = '<span id="changing" aria-hidden="true">Link copied!</span>'
    await settle()
    expect($('#changing').textContent).toBe(locale.copied)
    const text = $('#changing').firstChild!
    text.textContent = 'Copy stack link'
    await settle()
    expect($('#changing').textContent).toBe(locale.copy)
    expect($('#changing').firstChild).toBe(text)
    t.stop()
    expect($('#changing').textContent).toBe('Copy stack link')
  })

  it('堆栈详情中目标分支前的原生片段翻译，动态数量与分支名和链接保持正确', async () => {
    const t = start(
      '<div class="Meta__IQaCH6"><span class="Avatars__DWdZ6t"></span>' +
        '<a id="author" class="AuthorLink__VbguLb" href="/coroa">coroa</a> ' +
        '<span id="summary">stacked <!-- -->6 pull requests<!-- --> targeting</span> ' +
        '<a id="branch" href="/energy-models/datarecord/tree/main" class="BranchName__rl1qXr prc-BranchName-BranchName-CMTaU" ' +
        'data-component="BranchName">main</a> <span aria-hidden="true">·</span> <span>Created</span> ' +
        '<relative-time datetime="2026-12-01T00:00:00Z">Dec 1, 2026</relative-time></div>',
      '/energy-models/datarecord/stack/190'
    )
    const summary = $('#summary')
    const branch = $('#branch')
    const count = summary.childNodes[2]!
    const targeting = summary.lastChild!
    expect(summary.textContent).toBe(locale.summary('6'))
    expect(targeting.textContent).toBe(' ' + locale.targeting)
    expect(branch.textContent).toBe('main')
    expect(branch.getAttribute('href')).toBe('/energy-models/datarecord/tree/main')
    expect($('#author').textContent).toBe('coroa')
    expect($('#author').getAttribute('href')).toBe('/coroa')
    count.textContent = '12 pull requests'
    branch.textContent = 'targeting'
    branch.setAttribute('href', '/energy-models/datarecord/tree/targeting')
    await settle()
    expect(summary.textContent).toBe(locale.summary('12'))
    expect(summary.childNodes[2]).toBe(count)
    expect(summary.lastChild).toBe(targeting)
    expect(branch.textContent).toBe('targeting')
    t.stop()
    expect(summary.textContent).toBe('stacked 12 pull requests targeting')
    expect(branch.textContent).toBe('targeting')
    expect(branch.getAttribute('href')).toBe('/energy-models/datarecord/tree/targeting')
  })

  it('组织项目模板列表的空状态按真实blankslate标题翻译，保留首尾空白与筛选条件', async () => {
    const t = start(
      '<input id="query" value="is:open is:template"><div id="results"></div>',
      '/orgs/FRESNA/projects?query=is%3Aopen+is%3Atemplate'
    )
    $('#results').innerHTML =
      '<div class="blankslate"><h2 id="empty" data-view-component="true" class="blankslate-heading"> ' + EMPTY_TEMPLATES + '\n</h2></div>'
    await settle()
    expect($('#empty').textContent).toBe(' ' + locale.empty + '\n')
    expect(($('#query') as HTMLInputElement).value).toBe('is:open is:template')
    expect(location.search).toBe('?query=is%3Aopen+is%3Atemplate')
    t.stop()
    expect($('#empty').textContent).toBe(' ' + EMPTY_TEMPLATES + '\n')
  })

  it('相同文案出现在正文、代码、其他菜单与普通文本时不误翻', () => {
    start(
      '<div class="markdown-body" id="body"><ul>' +
        stackMenu.replaceAll('id="', 'id="user-') +
        '</ul></div>' +
        '<pre id="code">Copy stack link</pre><p id="plain-targeting">targeting</p>' +
        '<p id="plain-copy">Link copied!</p><ul><li data-telemetry-action="pull_requests.other.copy">' +
        '<span id="other" data-component="ActionList.Item.Label">Copy stack link</span></li></ul>'
    )
    expect($('#user-copy-text').textContent).toBe('Copy stack link')
    expect($('#code').textContent).toBe('Copy stack link')
    expect($('#plain-targeting').textContent).toBe('targeting')
    expect($('#plain-copy').textContent).toBe('Link copied!')
    expect($('#other').textContent).toBe('Copy stack link')
  })

  it('项目名称和描述与空状态同文时保持用户内容', () => {
    start(
      '<div id="memexes-results"><a id="project_123" href="/orgs/FRESNA/projects/123">' +
        EMPTY_TEMPLATES +
        '</a>' +
        '<span id="description" class="text-normal">' +
        EMPTY_TEMPLATES +
        '</span></div>' +
        '<div class="markdown-body" id="body">' +
        EMPTY_TEMPLATES +
        '</div>',
      '/orgs/FRESNA/projects?query=is%3Aopen+is%3Atemplate'
    )
    expect($('#project_123').textContent).toBe(EMPTY_TEMPLATES)
    expect($('#project_123').getAttribute('href')).toBe('/orgs/FRESNA/projects/123')
    expect($('#description').textContent).toBe(EMPTY_TEMPLATES)
    expect($('#body').textContent).toBe(EMPTY_TEMPLATES)
  })
})
