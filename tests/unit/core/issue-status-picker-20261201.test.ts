import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

/** 真实议题状态菜单：同名的其他菜单项不能因此被翻译。 */
function option(name: string, id: string, source: 'lifecycle' | 'create' = 'lifecycle'): string {
  return (
    `<li role="menuitemradio" data-id="${id}" data-telemetry-action="issues.${source}.select_status">` +
    `<span data-component="ActionList.Item.Label" id="${id}">${name}</span></li>`
  )
}

/** 子议题创建弹窗：自定义状态图标只有 octicon 与模块状态类，没有 octicon-issue-* 类。 */
function selected(name: string, id: string, icon = 'open__wpS0Fj'): string {
  return (
    `<button type="button" aria-label="Status: ${name}"><div class="pickerContentContainer__14MPA8">` +
    `<div class="leadingIconContainer__oLy1O3"><svg class="octicon ${icon}" aria-hidden="true"><path d="M0 0"></path></svg></div>` +
    `<div class="title__tddXS3"><div class="prc-Truncate-Truncate-2G1eo" title="${name}" id="${id}">${name}</div></div>` +
    '</div></button>'
  )
}

/** 议题 #17 主标题与吸顶标题的已选状态，名称位于 StateLabel 的独立 span 内。 */
function headerSelected(name: string, id: string): string {
  return (
    `<button type="button" class="statusButton__igaeXP" aria-label="Status: ${name}" aria-haspopup="true" aria-expanded="false">` +
    '<span data-testid="header-state" class="prc-StateLabel-StateLabel-Iawzp stateLabel__opcfNS" data-component="StateLabel" data-status="open">' +
    '<svg class="octicon statusLabelIcon__ARJYXr" aria-hidden="true"><path d="M0 0"></path></svg>' +
    `<span id="${id}">${name}</span><svg class="octicon octicon-triangle-down statusCaret__cA6rOa" aria-hidden="true"></svg></span></button>`
  )
}

describe.each([
  { name: '简体', bundle: zhCN, backlog: '待办池', todo: '待办', review: '审查中', done: '已完成', notPlanned: '未计划' },
  { name: '繁体', bundle: zhTW, backlog: '待辦清單', todo: '待辦', review: '審查中', done: '已完成', notPlanned: '不予處理' }
])('议题状态选择器（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(): Translator {
    history.replaceState({}, '', '/octocat/hello-world/issues/16')
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
    return translator
  }

  it('主标题和吸顶标题的预设状态同步翻译，保留按钮、图标和状态值，停用后还原', () => {
    const states = [
      ['Backlog', locale.backlog],
      ['Todo', locale.todo],
      ['In progress', locale.name === '简体' ? '正在进行' : '進行中'],
      ['In review', locale.review],
      ['Done', locale.done],
      ['Not planned', locale.notPlanned],
      ['Duplicate', locale.name === '简体' ? '重复' : '重複']
    ] as const
    document.body.innerHTML = states.map(([name], i) => headerSelected(name, `header-${i}`) + headerSelected(name, `sticky-${i}`)).join('')
    const original = document.body.innerHTML
    const button = $('#header-1').closest('button')!
    const icon = button.querySelector('svg')!
    const t = start()
    states.forEach(([, expected], i) => {
      expect($(`#header-${i}`).textContent).toBe(expected)
      expect($(`#sticky-${i}`).textContent).toBe(expected)
    })
    expect($('#header-1').closest('button')).toBe(button)
    expect(button.querySelector('svg')).toBe(icon)
    expect(button.getAttribute('aria-label')).toContain(locale.todo)
    expect($('#header-1').parentElement!.getAttribute('data-status')).toBe('open')
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('后插入和 React 改写的顶部状态继续翻译，自定义状态保持原文', async () => {
    document.body.innerHTML = '<main></main>'
    const t = start()
    $('main').innerHTML = headerSelected('Todo', 'header') + headerSelected('Todo', 'sticky')
    await settle()
    for (const id of ['header', 'sticky']) {
      expect($(`#${id}`).textContent).toBe(locale.todo)
      $(`#${id}`).firstChild!.textContent = 'Backlog'
      $(`#${id}`).closest('button')!.setAttribute('aria-label', 'Status: Backlog')
    }
    await settle()
    for (const id of ['header', 'sticky']) {
      expect($(`#${id}`).textContent).toBe(locale.backlog)
      expect($(`#${id}`).closest('button')!.getAttribute('aria-label')).toContain(locale.backlog)
      $(`#${id}`).firstChild!.textContent = 'Waiting for the release'
      $(`#${id}`).closest('button')!.setAttribute('aria-label', 'Status: Waiting for the release')
    }
    await settle()
    for (const id of ['header', 'sticky']) expect($(`#${id}`).textContent).toBe('Waiting for the release')
    t.stop()
    for (const id of ['header', 'sticky']) expect($(`#${id}`).textContent).toBe('Waiting for the release')
  })

  it.each(['lifecycle', 'create'] as const)('%s 菜单名称、子议题弹窗已选名称及 title 同时翻译，停用后完整还原', source => {
    document.body.innerHTML =
      `<ul role="menu">${option('Backlog', 'backlog', source)}${option('Todo', 'todo', source)}${option('In review', 'review', source)}</ul>` +
      selected('Backlog', 'selected-backlog') +
      selected('In review', 'selected-review') +
      selected('Done', 'selected-done', 'octicon-issue-closed done__9o13yx') +
      selected('Not planned', 'selected-not-planned', 'octicon-skip muted__xYepBu') +
      '<input name="issue[status]" type="hidden" value="Backlog">'
    const original = document.body.innerHTML
    const t = start()
    expect($('#backlog').textContent).toBe(locale.backlog)
    expect($('#todo').textContent).toBe(locale.todo)
    expect($('#review').textContent).toBe(locale.review)
    for (const [id, expected] of [
      ['selected-backlog', locale.backlog],
      ['selected-review', locale.review],
      ['selected-done', locale.done],
      ['selected-not-planned', locale.notPlanned]
    ]) {
      expect($(`#${id}`).textContent).toBe(expected)
      expect($(`#${id}`).getAttribute('title')).toBe(expected)
    }
    expect($('#selected-backlog').closest('button')!.getAttribute('aria-label')).toContain(locale.backlog)
    expect($('#backlog').closest('li')!.getAttribute('data-id')).toBe('backlog')
    expect($('#backlog').closest('li')!.getAttribute('data-telemetry-action')).toBe(`issues.${source}.select_status`)
    expect(document.querySelector<HTMLInputElement>('input')!.value).toBe('Backlog')
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each(['lifecycle', 'create'] as const)('%s 异步打开菜单、React 回写与已选状态变化继续翻译，自定义状态保持原文', async source => {
    document.body.innerHTML = '<main></main>'
    const t = start()
    $('main').innerHTML = `<ul role="menu">${option('Backlog', 'async-status', source)}</ul>${selected('Todo', 'async-selected')}`
    await settle()
    expect($('#async-status').textContent).toBe(locale.backlog)
    expect($('#async-selected').textContent).toBe(locale.todo)
    expect($('#async-selected').getAttribute('title')).toBe(locale.todo)
    $('#async-status').firstChild!.textContent = 'In review'
    $('#async-selected').firstChild!.textContent = 'Backlog'
    $('#async-selected').setAttribute('title', 'Backlog')
    await settle()
    expect($('#async-status').textContent).toBe(locale.review)
    expect($('#async-selected').textContent).toBe(locale.backlog)
    expect($('#async-selected').getAttribute('title')).toBe(locale.backlog)
    $('#async-status').firstChild!.textContent = 'Waiting for the release'
    $('#async-selected').firstChild!.textContent = 'Waiting for the release'
    $('#async-selected').setAttribute('title', 'Waiting for the release')
    await settle()
    expect($('#async-status').textContent).toBe('Waiting for the release')
    expect($('#async-selected').textContent).toBe('Waiting for the release')
    expect($('#async-selected').getAttribute('title')).toBe('Waiting for the release')
    t.stop()
    expect($('#async-status').textContent).toBe('Waiting for the release')
    expect($('#async-selected').textContent).toBe('Waiting for the release')
  })

  it('同名标签、类型、正文、议题标题及不相关选择器保持原文', () => {
    document.body.innerHTML =
      '<div class="markdown-body">' +
      `<p id="body">Backlog</p>${option('Todo', 'body-option')}${selected('In review', 'body-selected')}` +
      headerSelected('Todo', 'body-header') +
      '</div><h1 class="markdown-title" id="issue-title">Backlog</h1>' +
      '<span data-component="StateLabel"><span id="other-state">Todo</span></span>' +
      '<span data-testid="header-state"><span id="other-header">Todo</span></span>' +
      '<span class="IssueLabel" id="label">Todo</span>' +
      '<div class="issueTypeTokenContainer__test"><span class="prc-Token-TokenTextContainer-test" id="type">Todo</span></div>' +
      '<ul role="menu"><li role="menuitemradio"><span data-component="ActionList.Item.Label" id="other-menu">Backlog</span></li></ul>' +
      '<button><div class="pickerContentContainer__14MPA8"><div class="leadingIconContainer__oLy1O3">' +
      '<span class="issueTypeDot__test"></span></div><div class="title__tddXS3">' +
      '<div class="prc-Truncate-Truncate-2G1eo" id="other-picker" title="Backlog">Backlog</div></div></div></button>' +
      selected('Waiting for the release', 'custom')
    start()
    for (const [id, expected] of [
      ['body', 'Backlog'],
      ['body-option', 'Todo'],
      ['body-selected', 'In review'],
      ['body-header', 'Todo'],
      ['other-state', 'Todo'],
      ['other-header', 'Todo'],
      ['issue-title', 'Backlog'],
      ['label', 'Todo'],
      ['type', 'Todo'],
      ['other-menu', 'Backlog'],
      ['other-picker', 'Backlog'],
      ['custom', 'Waiting for the release']
    ]) {
      expect($(`#${id}`).textContent).toBe(expected)
    }
    expect($('#other-picker').getAttribute('title')).toBe('Backlog')
    expect($('#body-selected').getAttribute('title')).toBe('In review')
    expect($('#custom').getAttribute('title')).toBe('Waiting for the release')
  })
})
