import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const labels = [
  ['Reopen issue as', '重新打开议题并设为', '重新開啟議題並設為'],
  ['Reopen as backlog', '重新打开为待办池', '重新開啟為待辦清單'],
  ['Reopen as todo', '重新打开为待办', '重新開啟為待辦'],
  ['Reopen as in progress', '重新打开为正在进行', '重新開啟為進行中'],
  ['Reopen as in review', '重新打开为审查中', '重新開啟為審查中'],
  ['Close as done', '以已完成关闭', '關閉並標示為完成']
] as const

const statusNames = [
  ['Backlog', '待办池', '待辦清單'],
  ['Todo', '待办', '待辦'],
  ['In progress', '正在进行', '進行中'],
  ['In review', '审查中', '審查中']
] as const

// Live issue #40: default status labels are inside the lifecycle action list,
// with a separate reopening group heading and an aria-label on its group.
const menu = () =>
  '<div role="menu"><span class="prc-ActionList-GroupHeading-STzxi" id="heading">Reopen issue as</span>' +
  '<ul role="group" aria-label="Reopen issue as" id="reopen-group">' +
  statusNames
    .map(
      ([name], index) =>
        '<li role="menuitemradio" data-telemetry-action="issues.lifecycle.select_status" data-id="' +
        index +
        '"><span data-component="ActionList.Item.Label" id="status-' +
        index +
        '">' +
        name +
        '</span></li>'
    )
    .join('') +
  '</ul></div>'

describe.each([
  { name: '简体', bundle: zhCN, column: 1 },
  { name: '繁体', bundle: zhTW, column: 2 }
])('议题重复状态后的生命周期菜单（$name）', locale => {
  let translator: Translator | undefined
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html = menu()): void {
    history.replaceState({}, '', '/setube/github-chinese/issues/40')
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
  }

  function assertMenu(): void {
    expect($('#heading').textContent).toBe(labels[0][locale.column])
    expect($('#reopen-group').getAttribute('aria-label')).toBe(labels[0][locale.column])
    statusNames.forEach((row, index) => expect($('#status-' + index).textContent).toBe(row[locale.column]))
  }

  it('翻译重新打开分组和所有默认状态操作，保留原生菜单节点', () => {
    start()
    assertMenu()
    const heading = $('#heading')
    translator!.stop()
    expect($('#heading')).toBe(heading)
    expect(heading.textContent).toBe('Reopen issue as')
    statusNames.forEach(([source], index) => expect($('#status-' + index).textContent).toBe(source))
  })

  it('重复状态之后延迟重建菜单，以及连续切换状态重绘时都保持译文', async () => {
    start('<main id="portal"></main>')
    for (const state of ['duplicate', 'backlog', 'todo', 'in-progress', 'in-review', 'done']) {
      $('#portal').innerHTML = menu()
      $('#portal').setAttribute('data-current-status', state)
      await settle()
      assertMenu()
      statusNames.forEach(([source], index) => {
        $('#status-' + index).firstChild!.textContent = source
      })
      await settle()
      assertMenu()
    }
  })

  it('主按钮在选择不同重新打开和关闭状态后重绘，保留按钮与事件绑定', async () => {
    start('<button id="primary"><span id="primary-label">Reopen as backlog</span></button>')
    const button = $('#primary') as HTMLButtonElement
    let clicks = 0
    button.addEventListener('click', () => clicks++)
    for (const [source, cn, tw] of [...labels.slice(1), ...labels.slice(1)]) {
      $('#primary-label').firstChild!.textContent = source
      button.setAttribute('aria-label', source)
      await settle()
      const expected = locale.column === 1 ? cn : tw
      expect($('#primary-label').textContent).toBe(expected)
      expect(button.getAttribute('aria-label')).toBe(expected)
      expect($('#primary')).toBe(button)
      button.click()
    }
    expect(clicks).toBe(10)
    translator!.stop()
    expect($('#primary-label').textContent).toBe('Close as done')
    expect(button.getAttribute('aria-label')).toBe('Close as done')
  })

  it('正文中的相同句子保持原文', () => {
    start('<div class="markdown-body" id="prose">' + labels.map(([source]) => source).join('\n') + '</div>')
    expect($('#prose').textContent).toBe(labels.map(([source]) => source).join('\n'))
  })
})
