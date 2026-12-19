import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const states = [
  ['Backlog', '待办池', '待辦清單'],
  ['Todo', '待办', '待辦'],
  ['In progress', '正在进行', '進行中'],
  ['In review', '审查中', '審查中']
] as const

// The classic hovercard is rendered in a portal even when the containing page is a pull request.
const status = (name: string, id = 'state') =>
  '<span class="State" data-view-component="true" title="Status: ' +
  name +
  '" data-status="open" id="' +
  id +
  '"><svg aria-hidden="true"><path d="M0 0"></path></svg><span>' +
  name +
  '</span></span>'

const card = (contents: string) => '<div class="js-hovercard-content" aria-label="Issue Hovercard">' + contents + '</div>'

// Classic hovercards use a standalone type badge immediately after the State component.
const issueType = (name: string, id = 'type') =>
  '<div class="mt-2 d-flex flex-wrap gap-2">' +
  status('Done') +
  '<span data-view-component="true" class="d-inline-flex flex-items-center v-align-text-top" id="' +
  id +
  '">' +
  name +
  '</span></div>'

const paths = [
  '/setube/github-chinese/pull/41',
  '/dashboard',
  '/setube/github-chinese/releases',
  '/setube/github-chinese/releases/tag/v1.8.6'
]

const duplicate = () =>
  '<span class="f6 lh-condensed color-fg-muted" id="duplicate">\nThis issue was marked as a duplicate\n of\n ' +
  '<a href="/setube/github-chinese/issues/23" id="duplicate-link">#23</a>\n</span>'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    column: 1,
    status: '状态：',
    duplicate: '此议题已被标记为 #23 的重复项',
    closes: '此拉取请求将关闭议题 #40。',
    assignedCommented: '你是此议题的受理人并发表了评论',
    types: ['功能', '任务', '缺陷']
  },
  {
    name: '繁体',
    bundle: zhTW,
    column: 2,
    status: '狀態：',
    duplicate: '此議題已被標示為 #23 的重複項目',
    closes: '此拉取請求將關閉議題 #40。',
    assignedCommented: '你是此議題的負責人並留言',
    types: ['功能', '任務', '錯誤']
  }
])('议题悬浮卡片生命周期（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = '/setube/github-chinese/pull/41'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, translateTime: false })
    translator.start()
    return translator
  }

  it.each(paths)('%s：状态标签与 title 一同翻译，保留原生图标和状态值', path => {
    const t = start(card(states.map(([name], i) => status(name, 'state-' + i)).join('')) + '<i title="Status: Done" id="done"></i>', path)
    const first = $('#state-0')
    const icon = first.querySelector('svg')!
    states.forEach((row, index) => {
      const element = $('#state-' + index)
      expect(element.querySelector('span')!.textContent).toBe(row[locale.column])
      expect(element.getAttribute('title')).toBe(locale.status + row[locale.column])
      expect(element.getAttribute('data-status')).toBe('open')
    })
    expect($('#done').getAttribute('title')).toBe(locale.status + '已完成')
    t.stop()
    expect($('#state-0')).toBe(first)
    expect(first.querySelector('svg')).toBe(icon)
    expect(first.textContent).toBe('Backlog')
    expect(first.getAttribute('title')).toBe('Status: Backlog')
  })

  it.each(paths)('%s：延迟插入、复用文本更新和整张卡片重建后继续汉化', async path => {
    const t = start('<div id="portal"></div>', path)
    $('#portal').innerHTML = card(status('Backlog'))
    await settle()
    for (const row of [...states, ...states]) {
      const element = $('#state')
      element.querySelector('span')!.firstChild!.textContent = row[0]
      element.setAttribute('title', 'Status: ' + row[0])
      await settle()
      expect(element.querySelector('span')!.textContent).toBe(row[locale.column])
      expect(element.getAttribute('title')).toBe(locale.status + row[locale.column])
      $('#portal').innerHTML = card(status(row[0]))
      await settle()
      expect($('#state > span').textContent).toBe(row[locale.column])
    }
    t.stop()
    expect($('#state > span').textContent).toBe('In review')
    expect($('#state').getAttribute('title')).toBe('Status: In review')
  })

  it.each(paths)('%s：关系提示和类型徽章覆盖异步弹出、原文更新与卡片重建', async path => {
    const t = start('<div id="portal"></div>', path)
    const relationship =
      '<span id="relationship" title="You are assigned to and commented on this issue">You are assigned to and commented on this issue</span>'
    for (const [index, type] of ['Feature', 'Task', 'Bug'].entries()) {
      $('#portal').innerHTML = card(issueType(type) + relationship)
      await settle()
      const badge = $('#type')
      expect(badge.textContent).toBe(locale.types[index])
      expect($('#relationship').textContent).toBe(locale.assignedCommented)
      expect($('#relationship').getAttribute('title')).toBe(locale.assignedCommented)
      badge.firstChild!.textContent = 'Feature'
      $('#relationship').firstChild!.textContent = 'You are assigned to and commented on this issue'
      $('#relationship').setAttribute('title', 'You are assigned to and commented on this issue')
      await settle()
      expect($('#type')).toBe(badge)
      expect(badge.textContent).toBe(locale.types[0])
      expect($('#relationship').textContent).toBe(locale.assignedCommented)
      expect($('#relationship').getAttribute('title')).toBe(locale.assignedCommented)
    }
    t.stop()
    expect($('#type').textContent).toBe('Feature')
    expect($('#relationship').textContent).toBe('You are assigned to and commented on this issue')
    expect($('#relationship').getAttribute('title')).toBe('You are assigned to and commented on this issue')
  })

  it('类型翻译保留用户标题、摘要、普通标签、代码和自定义名称', async () => {
    const t = start(
      card(
        issueType('Feature') +
          '<h4 class="dashboard-break-word markdown-title" id="type-title">Feature</h4>' +
          '<div class="markdown-body-short" id="type-summary">Feature</div>' +
          '<span class="IssueLabel" id="label">Feature</span>' +
          '<span data-view-component="true" class="d-inline-flex" id="other-badge">Feature</span>'
      ) +
        '<span id="outside-type">Feature</span>' +
        '<div class="markdown-body">' +
        card(issueType('Feature', 'body-type')) +
        '</div>' +
        '<pre>' +
        card(issueType('Feature', 'code-type')) +
        '</pre>',
      '/setube/github-chinese/releases'
    )
    for (const selector of ['#type-title', '#type-summary', '#label', '#other-badge', '#outside-type', '#body-type', '#code-type']) {
      expect($(selector).textContent).toBe('Feature')
    }
    expect($('#type').textContent).toBe(locale.types[0])
    $('#type').firstChild!.textContent = 'Release planning'
    await settle()
    expect($('#type').textContent).toBe('Release planning')
    $('#type').firstChild!.textContent = 'Feature'
    await settle()
    expect($('#type').textContent).toBe(locale.types[0])
    t.stop()
    expect($('#type').textContent).toBe('Feature')
  })

  it('重复标记按整句组织中文语序，保留关联议题链接及点击行为', async () => {
    const t = start(card(duplicate()))
    const link = $('#duplicate-link') as HTMLAnchorElement
    let clicks = 0
    link.addEventListener('click', event => {
      event.preventDefault()
      clicks++
    })
    expect($('#duplicate').textContent!.trim()).toBe(locale.duplicate)
    expect(link.getAttribute('href')).toBe('/setube/github-chinese/issues/23')
    link.click()
    expect(clicks).toBe(1)
    $('#duplicate').firstChild!.textContent = 'This issue was marked as a duplicate\n of\n '
    await settle()
    expect($('#duplicate').textContent!.trim()).toBe(locale.duplicate)
    expect($('#duplicate-link')).toBe(link)
    t.stop()
    expect($('#duplicate').textContent!.trim()).toBe('This issue was marked as a duplicate\n of\n #23')
  })

  it('关闭议题提示覆盖动态编号，GitHub 重写属性后仍能翻译', async () => {
    const t = start(card('<span id="closes" title="This pull request closes issue #40.">#40</span>'))
    expect($('#closes').getAttribute('title')).toBe(locale.closes)
    $('#closes').setAttribute('title', 'This pull request closes issue #4100.')
    await settle()
    expect($('#closes').getAttribute('title')).toBe(locale.closes.replace('#40', '#4100'))
    expect($('#closes').textContent).toBe('#40')
    t.stop()
    expect($('#closes').getAttribute('title')).toBe('This pull request closes issue #4100.')
  })

  it('保留用户标题、摘要、自定义状态和卡片外同名文字', async () => {
    const protectedWords = ['In review', 'Todo', 'Backlog']
    const t = start(
      card(
        '<h4 class="dashboard-break-word" id="title">In review</h4>' +
          '<div class="markdown-body-short" id="summary">Todo</div>' +
          status('Waiting for release') +
          '<div class="markdown-body-short">' +
          status('Backlog', 'user-state') +
          '</div>'
      ) + protectedWords.map((word, index) => '<span id="outside-' + index + '">' + word + '</span>').join('')
    )
    expect($('#title').textContent).toBe('In review')
    expect($('#summary').textContent).toBe('Todo')
    expect($('#user-state > span').textContent).toBe('Backlog')
    protectedWords.forEach((word, index) => expect($('#outside-' + index).textContent).toBe(word))
    expect($('#state > span').textContent).toBe('Waiting for release')
    expect($('#state').getAttribute('title')).toBe('Status: Waiting for release')
    $('#state > span').firstChild!.textContent = 'In review'
    $('#state').setAttribute('title', 'Status: In review')
    await settle()
    expect($('#state > span').textContent).toBe(states[3][locale.column])
    $('#state > span').firstChild!.textContent = 'Waiting for release'
    $('#state').setAttribute('title', 'Status: Waiting for release')
    await settle()
    expect($('#state > span').textContent).toBe('Waiting for release')
    t.stop()
    expect($('#state > span').textContent).toBe('Waiting for release')
  })
})
