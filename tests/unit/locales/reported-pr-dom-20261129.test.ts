import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PULL = '/crewAIInc/crewAI/pull/9928'
const CHECK = `${PULL}/checks?check_run_id=141245275455`
const NAME = 'Cursor Security Agent: Security Reviewer'

/** PR 概述检查列表的真实结构：整个 h4 被 items-list 的标题保护规则忽略。 */
function checks(name = NAME, href = CHECK, action = 'view_check_details'): string {
  return `<main><div data-listview-component="items-list">
    <div data-listview-item-title-container="true">
      <h4 id="check-heading"><a id="check-details" href="${href}" data-action="${action}"><span id="check-name">${name}</span></a></h4>
    </div>
  </div></main>`
}

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    translated: 'Cursor 安全智能体：安全审查者',
    otherBundle: zhTW,
    other: 'Cursor 安全性代理：安全性審查者',
    lang: 'zh-TW'
  },
  {
    name: '繁体',
    bundle: zhTW,
    translated: 'Cursor 安全性代理：安全性審查者',
    otherBundle: zhCN,
    other: 'Cursor 安全智能体：安全审查者',
    lang: 'zh-CN'
  }
])('真实 PR 检查列表标题：$name', locale => {
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(html: string, path = PULL): void {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
  }

  function title(): HTMLElement {
    return document.getElementById('check-name')!
  }

  function expected(cn: string, tw: string): string {
    return locale.name === '简体' ? cn : tw
  }

  it.each([
    ['Checking if your PR is in another castle…', '正在检查你的 PR 是否在另一座城堡…', '正在檢查你的 PR 是否在另一座城堡…'],
    ['Consulting the commit council…', '正在征询提交顾问团…', '正在徵詢提交顧問團…'],
    ['Reticulating CI pipelines…', '正在梳理 CI 流水线…', '正在整理 CI 管線…']
  ])('新增真实 PR 加载提示保留 Unicode 省略号：%s', (source, cn, tw) => {
    start(
      `<div role="status"><span id="loading" class="color-fg-muted">${source}</span></div><div class="markdown-body" id="user-loading">${source}</div>`
    )
    expect(document.getElementById('loading')?.textContent).toBe(expected(cn, tw))
    expect(document.getElementById('user-loading')?.textContent).toBe(source)
    translator?.stop()
    expect(document.getElementById('loading')?.textContent).toBe(source)
  })

  it('新增迷你检查摘要的可见组合、反序读屏说明与折叠操作同时译出', () => {
    const visible = '7 workflow approvals pending, 18 required pending'
    const accessible = '18 required checks pending, 7 workflow approvals pending. Collapse checks'
    start(`<button aria-label="${accessible}" id="summary-button"><span id="check-summary">${visible}</span></button>`)
    expect(document.getElementById('check-summary')?.textContent).toBe(
      expected('7 个工作流等待批准、18 个必需检查挂起', '7 個工作流程等待核准、18 個必要檢查待處理')
    )
    expect(document.getElementById('summary-button')?.getAttribute('aria-label')).toBe(
      expected('18 个必需检查挂起、7 个工作流等待批准。折叠检查', '18 個必要檢查待處理、7 個工作流程等待核准。摺疊檢查')
    )
    translator?.stop()
    expect(document.getElementById('check-summary')?.textContent).toBe(visible)
    expect(document.getElementById('summary-button')?.getAttribute('aria-label')).toBe(accessible)
  })

  it('新增未解决评论计数、读屏操作和无新告警摘要按完整节点译出', () => {
    start(`<button id="comments" aria-label="3 unresolved. Expand comments"><span>3 unresolved</span></button>
      <span id="scanning-summary">No new alerts in code changed by this pull request</span>`)
    expect(document.getElementById('comments')?.textContent).toBe(expected('3 条未解决的评论', '3 則未解決的留言'))
    expect(document.getElementById('comments')?.getAttribute('aria-label')).toBe(
      expected('3 条未解决的评论。展开评论', '3 則未解決的留言。展開留言')
    )
    expect(document.getElementById('scanning-summary')?.textContent).toBe(
      expected('此拉取请求更改的代码中没有新警报', '此拉取請求變更的程式碼中沒有新警示')
    )
  })

  it('新增真实检查描述译出机密、CLA 和 Cursor，保留相邻状态节点及描述容器', () => {
    const descriptions = [
      ['No secrets detected ✅', '未检测到机密 ✅', '未偵測到機密 ✅'],
      ['All CLA requirements met.', '已满足所有 CLA 要求。', '已滿足所有 CLA 要求。'],
      [NAME, 'Cursor 安全智能体：安全审查者', 'Cursor 安全性代理：安全性審查者']
    ] as const
    const html = descriptions
      .map(
        ([source], index) =>
          `<span class="titleDescription__0NyLaH" id="description-${index}"><span id="status-${index}">Successful in 8m</span> — ${source}</span>`
      )
      .join('')
    start(
      `${checks()}${html}<div class="markdown-body" id="user-description">— No secrets detected ✅</div><p id="unrelated-description">— No secrets detected ✅</p>`
    )
    const statuses = descriptions.map((_, index) => document.getElementById(`status-${index}`))
    const containers = descriptions.map((_, index) => document.getElementById(`description-${index}`))
    descriptions.forEach(([_source, cn, tw], index) => {
      expect(containers[index]?.lastChild?.textContent).toBe(` — ${expected(cn, tw)}`)
      expect(document.getElementById(`status-${index}`)).toBe(statuses[index])
    })
    expect(title().textContent).toBe(locale.translated)
    expect(document.getElementById('user-description')?.textContent).toBe('— No secrets detected ✅')
    expect(document.getElementById('unrelated-description')?.textContent).toBe('— No secrets detected ✅')
    translator?.stop()
    descriptions.forEach(([source], index) => {
      expect(document.getElementById(`description-${index}`)).toBe(containers[index])
      expect(containers[index]?.lastChild?.textContent).toBe(` — ${source}`)
      expect(statuses[index]?.textContent).toBe('Successful in 8m')
    })
  })

  it.each([PULL, `${PULL}?overview=true`, `${PULL}?overview=false`, `${PULL}/checks`, CHECK])(
    '%s 初次加载时译出完整白名单检查名称',
    path => {
      start(checks(), path)
      expect(title().textContent).toBe(locale.translated)
      expect(document.getElementById('check-details')?.getAttribute('href')).toBe(CHECK)
    }
  )

  it('动态追加完整检查列表后同步 flush 译出，保留 heading、链接和文字节点', () => {
    start('')
    document.body.insertAdjacentHTML('beforeend', checks())
    const heading = document.getElementById('check-heading')!
    const link = document.getElementById('check-details')!
    const name = title()
    const node = name.firstChild
    translator?.flush()

    expect(name.textContent).toBe(locale.translated)
    expect(document.getElementById('check-heading')).toBe(heading)
    expect(document.getElementById('check-details')).toBe(link)
    expect(title()).toBe(name)
    expect(name.firstChild).toBe(node)
    expect(link.getAttribute('href')).toBe(CHECK)
    translator?.stop()
    expect(name.textContent).toBe(NAME)
  })

  it.each(['characterData', 'textContent', 'replaceChildren'])('检查名称通过 %s 在白名单与任意名称间更新时及时重判', mode => {
    start(checks('Warning'))
    const name = title()
    const update = (text: string): void => {
      if (mode === 'characterData') (name.firstChild as Text).data = text
      else if (mode === 'textContent') name.textContent = text
      else name.replaceChildren(document.createTextNode(text))
      translator?.flush()
    }
    expect(name.textContent).toBe('Warning')
    update(NAME)
    expect(name.textContent).toBe(locale.translated)
    update('Run unit tests')
    expect(name.textContent).toBe('Run unit tests')
    update(NAME)
    expect(name.textContent).toBe(locale.translated)
    translator?.stop()
    expect(name.textContent).toBe(NAME)
  })

  it('整体替换被保护标题内的 span 后译出，停用后恢复最新原文', () => {
    start(checks('Custom security check'))
    const replacement = document.createElement('span')
    replacement.id = 'check-name'
    replacement.textContent = NAME
    title().replaceWith(replacement)
    translator?.flush()
    expect(title()).toBe(replacement)
    expect(replacement.textContent).toBe(locale.translated)
    translator?.stop()
    expect(replacement.textContent).toBe(NAME)
  })

  it('切换简繁后基于原文重译，停用时恢复完整名称和原始节点', () => {
    start(checks())
    const name = title()
    const link = document.getElementById('check-details')!
    translator?.setLocale(createMatcher(locale.otherBundle), locale.lang)
    expect(title()).toBe(name)
    expect(name.textContent).toBe(locale.other)
    expect(document.getElementById('check-details')).toBe(link)
    expect(link.getAttribute('href')).toBe(CHECK)
    translator?.stop()
    expect(name.textContent).toBe(NAME)
  })

  it.each([
    '<div class="markdown-body">',
    '<div class="comment-body">',
    '<pre>',
    '<code>',
    '<div class="blob-code-inner">',
    '<div class="js-file-line-container">',
    '<div translate="no">',
    '<div class="notranslate">',
    '<div data-gcn-ignore>',
    '<div contenteditable="true">'
  ])('用户正文、代码与显式退出边界保持原文：%s', opening => {
    const tag = /^<([a-z]+)/.exec(opening)![1]
    start(`${opening}${checks()}</${tag}>`)
    expect(title().textContent).toBe(NAME)
  })

  it.each(['check-heading', 'check-details', 'check-name'])('检查标题节点自身的显式退出标记保持原文：%s', id => {
    start(checks().replace(`id="${id}"`, `id="${id}" translate="no"`))
    expect(title().textContent).toBe(NAME)
  })

  it('检查名称动态设置显式退出标记后还原，移除后按白名单重新翻译', () => {
    start(checks())
    const name = title()
    expect(name.textContent).toBe(locale.translated)
    name.setAttribute('translate', 'no')
    translator?.flush()
    expect(name.textContent).toBe(NAME)
    name.removeAttribute('translate')
    translator?.flush()
    expect(name.textContent).toBe(locale.translated)
  })

  it.each(['Warning', 'Expected', 'Security Reviewer', 'Run unit tests', `${NAME} nightly`, `Custom ${NAME}`])(
    '任意检查名和白名单子串保持原文：%s',
    name => {
      start(checks(name))
      expect(title().textContent).toBe(name)
    }
  )

  it.each([
    '/crewAIInc/other/pull/9928/checks?check_run_id=141245275455',
    '/crewAIInc/crewAI/pull/9929/checks?check_run_id=141245275455',
    `${PULL}/files?check_run_id=141245275455`,
    `${PULL}/checks`,
    `${PULL}/checks?check_run_id=0`,
    `${PULL}/checks?check_run_id=not-a-number`,
    `${CHECK}&check_run_id=141245275456`,
    `https://example.com${CHECK}`
  ])('检查详情链接不属于当前 PR 或参数无效时保持原文：%s', href => {
    start(checks(NAME, href))
    expect(title().textContent).toBe(NAME)
  })

  it('同源绝对检查链接仍能识别，href 保持原样', () => {
    const href = `${location.origin}${CHECK}`
    start(checks(NAME, href))
    expect(title().textContent).toBe(locale.translated)
    expect(document.getElementById('check-details')?.getAttribute('href')).toBe(href)
  })

  it('同名其他列表项目不会触发检查标题例外', () => {
    start(checks(NAME, CHECK, 'view_issue_details'))
    expect(title().textContent).toBe(NAME)
  })

  it.each(['/another/repository/pull/9928/checks?check_run_id=141245275455', `${PULL}/checks`, `${PULL}/checks?check_run_id=0`])(
    '动态链接失配后还原名称，恢复有效检查链接后重新翻译：%s',
    href => {
      start(checks())
      const link = document.getElementById('check-details')!
      expect(title().textContent).toBe(locale.translated)
      link.setAttribute('href', href)
      translator?.flush()
      expect(title().textContent).toBe(NAME)
      link.setAttribute('href', CHECK)
      translator?.flush()
      expect(title().textContent).toBe(locale.translated)
    }
  )

  it('动态更换列表项目 action 后还原名称，恢复检查 action 后重新翻译', () => {
    start(checks())
    const link = document.getElementById('check-details')!
    link.setAttribute('data-action', 'view_issue_details')
    translator?.flush()
    expect(title().textContent).toBe(NAME)
    link.setAttribute('data-action', 'view_check_details')
    translator?.flush()
    expect(title().textContent).toBe(locale.translated)
  })

  it('标题已译出后追加自定义元素立即还原原始名称', () => {
    start(checks())
    const custom = document.createElement('em')
    custom.textContent = 'Custom'
    document.getElementById('check-details')!.append(custom)
    translator?.flush()
    expect(title().textContent).toBe(NAME)
    expect(custom.textContent).toBe('Custom')
    expect(document.getElementById('check-details')?.lastElementChild).toBe(custom)
  })

  it.each([
    ['#check-heading', '.markdown-body'],
    ['#check-heading', 'pre'],
    ['#check-heading', '[translate="no"]'],
    ['[data-listview-item-title-container]', '.markdown-body'],
    ['[data-listview-item-title-container]', 'pre'],
    ['[data-listview-item-title-container]', '[translate="no"]']
  ])('已译检查标题搬入保护区域还原，移回后重新翻译：%s → %s', (selector, boundary) => {
    start(checks())
    const moved = document.querySelector(selector)!
    const originalParent = moved.parentElement!
    const originalNext = moved.nextSibling
    const name = title()
    const text = name.firstChild
    const link = document.getElementById('check-details')!
    expect(name.textContent).toBe(locale.translated)

    const protectedRegion = document.createElement(boundary === 'pre' ? 'pre' : 'div')
    if (boundary === '.markdown-body') protectedRegion.className = 'markdown-body'
    else if (boundary !== 'pre') protectedRegion.setAttribute('translate', 'no')
    document.body.append(protectedRegion)
    translator?.flush()

    protectedRegion.append(moved)
    translator?.flush()
    expect(name.textContent).toBe(NAME)
    expect(name.firstChild).toBe(text)
    expect(document.getElementById('check-details')).toBe(link)
    expect(link.getAttribute('href')).toBe(CHECK)

    originalParent.insertBefore(moved, originalNext)
    translator?.flush()
    expect(moved.parentElement).toBe(originalParent)
    expect(name.textContent).toBe(locale.translated)
    expect(name.firstChild).toBe(text)
    expect(link.getAttribute('href')).toBe(CHECK)
  })

  it.each([
    '/crewAIInc/crewAI/issues/9928',
    `${PULL}/files`,
    `${PULL}/commits`,
    '/crewAIInc/crewAI/actions/runs/141245275455',
    `${PULL}/checks/extra`
  ])('非 PR 主视图或检查页面保持原文：%s', path => {
    start(checks(), path)
    expect(title().textContent).toBe(NAME)
  })

  it.each([
    [
      '额外的标题文字',
      `<h4 id="check-heading">Custom <a id="check-details" href="${CHECK}" data-action="view_check_details"><span id="check-name">${NAME}</span></a></h4>`
    ],
    [
      '额外的链接文字',
      `<h4 id="check-heading"><a id="check-details" href="${CHECK}" data-action="view_check_details">Custom <span id="check-name">${NAME}</span></a></h4>`
    ],
    [
      '额外的名称元素',
      `<h4 id="check-heading"><a id="check-details" href="${CHECK}" data-action="view_check_details"><span id="check-name">${NAME}</span><span>Custom</span></a></h4>`
    ],
    [
      '名称内含自定义元素',
      `<h4 id="check-heading"><a id="check-details" href="${CHECK}" data-action="view_check_details"><span id="check-name"><strong>${NAME}</strong></span></a></h4>`
    ]
  ])('自定义标题结构不触发完整检查名称翻译：%s', (_label, heading) => {
    start(`<div data-listview-component="items-list"><div data-listview-item-title-container="true">${heading}</div></div>`)
    expect(title().textContent).toBe(NAME)
  })
})
