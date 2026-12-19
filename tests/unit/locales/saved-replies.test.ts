// @vitest-environment-options { "url": "https://github.com/octocat/hello-world/issues/16" }
import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const DEFAULT_REPLY = Object.freeze({ name: 'Duplicate issue', content: 'Duplicate of #' })

/** 已保存回复菜单的实际结构；data-id 是列表索引，不代表内建项身份。 */
function reply(id: string, name: string = DEFAULT_REPLY.name, body: string = DEFAULT_REPLY.content, index = '0'): string {
  return (
    `<li id="${id}" role="option" data-id="${index}" class="prc-ActionList-ActionListItem-So4vC SavedReplies__sample" ` +
    `aria-labelledby="${id}-label" aria-describedby="${id}-body" data-value="${body}">` +
    `<span data-component="ActionList.Item.Label" id="${id}-label">${name}</span>` +
    `<span data-component="ActionList.Description" id="${id}-body">${body}</span>` +
    '<span data-component="ActionList.TrailingVisual"><kbd>Ctrl</kbd> + <kbd>1</kbd></span></li>'
  )
}

describe.each([
  { name: '简体', bundle: zhCN, title: '重复议题', preview: '重复于 #' },
  { name: '繁体', bundle: zhTW, title: '重複議題', preview: '重複於 #' }
])('已保存回复默认项（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  function start(): Translator {
    translator = createTranslator({
      matcher: createMatcher(locale.bundle),
      host: window,
      resolvePages: () => ['common', 'repository', 'issues']
    })
    translator.start()
    return translator
  }

  function expectDefault(id: string): void {
    expect($(`#${id}-label`).textContent).toBe(locale.title)
    expect($(`#${id}-body`).textContent).toBe(locale.preview)
  }

  function expectSource(id: string, title: string = DEFAULT_REPLY.name, body: string = DEFAULT_REPLY.content): void {
    expect($(`#${id}-label`).textContent).toBe(title)
    expect($(`#${id}-body`).textContent).toBe(body)
  }

  it('仅翻译默认项的名称和预览，保留快捷键、关联属性及插入源值，停用后完整还原', () => {
    document.body.innerHTML =
      `<ul role="listbox">${reply('default')}</ul>` +
      '<textarea id="comment"></textarea><input id="source" type="hidden" value="Duplicate of #">'
    const original = document.body.innerHTML
    const source = { ...DEFAULT_REPLY }
    const input = document.querySelector<HTMLTextAreaElement>('#comment')!
    // React 按闭包中的源回复内容插入，不读取已翻译的菜单 DOM。
    $('#default').addEventListener('click', () => {
      input.value = source.content
    })
    const t = start()
    expectDefault('default')
    expect($('#default').getAttribute('data-id')).toBe('0')
    expect($('#default').getAttribute('data-value')).toBe(DEFAULT_REPLY.content)
    expect($('#default').getAttribute('aria-labelledby')).toBe('default-label')
    expect($('#default').getAttribute('aria-describedby')).toBe('default-body')
    expect($('#default [data-component="ActionList.TrailingVisual"]').textContent).toBe('Ctrl + 1')
    expect(document.querySelector<HTMLInputElement>('#source')!.value).toBe(DEFAULT_REPLY.content)
    document.querySelector<HTMLElement>('#default')!.click()
    t.flush()
    expect(input.value).toBe(DEFAULT_REPLY.content)
    expect(source).toEqual(DEFAULT_REPLY)
    expectDefault('default')
    t.stop()
    expectSource('default')
    expect(document.body.innerHTML).toBe(original)
    expect(input.value).toBe(DEFAULT_REPLY.content)
  })

  it('列表索引不是身份标识：非零索引的完整默认元组也翻译，并保留原索引', () => {
    document.body.innerHTML = `<ul role="listbox">${reply('shifted', undefined, undefined, '7')}</ul>`
    const t = start()
    expectDefault('shifted')
    expect($('#shifted').getAttribute('data-id')).toBe('7')
    t.stop()
    expectSource('shifted')
    expect($('#shifted').getAttribute('data-id')).toBe('7')
  })

  it('索引为零但仅名称或预览相同的自定义回复保持原文', () => {
    document.body.innerHTML =
      `<ul role="listbox">${reply('same-name', DEFAULT_REPLY.name, 'A custom response')}` +
      reply('same-body', 'My custom reply', DEFAULT_REPLY.content) +
      reply('custom', 'My custom reply', 'A custom response') +
      '</ul>'
    start()
    expectSource('same-name', DEFAULT_REPLY.name, 'A custom response')
    expectSource('same-body', 'My custom reply', DEFAULT_REPLY.content)
    expectSource('custom', 'My custom reply', 'A custom response')
  })

  it('缺少任一名称槽位的项目与菜单外同词、正文、代码、输入框均保持原文', () => {
    document.body.innerHTML =
      '<span id="outside-name">Duplicate issue</span><span id="outside-body">Duplicate of #</span>' +
      `<div class="markdown-body">${reply('markdown')}</div><pre>${reply('code')}</pre>` +
      `<div translate="no">${reply('excluded')}</div>` +
      `<ul role="listbox">${reply('no-name')}${reply('no-body')}${reply('other-menu')}</ul>` +
      '<input id="text-input" value="Duplicate issue"><textarea id="existing-comment">Duplicate of #</textarea>'
    $('#no-name-label').remove()
    $('#no-body-body').remove()
    $('#other-menu').className = 'OtherPicker__sample'
    start()
    expect($('#outside-name').textContent).toBe(DEFAULT_REPLY.name)
    expect($('#outside-body').textContent).toBe(DEFAULT_REPLY.content)
    expectSource('markdown')
    expectSource('code')
    expectSource('excluded')
    expectSource('other-menu')
    expect($('#no-name-body').textContent).toBe(DEFAULT_REPLY.content)
    expect($('#no-body-label').textContent).toBe(DEFAULT_REPLY.name)
    expect(document.querySelector<HTMLInputElement>('#text-input')!.value).toBe(DEFAULT_REPLY.name)
    expect(document.querySelector<HTMLTextAreaElement>('#existing-comment')!.value).toBe(DEFAULT_REPLY.content)
  })

  it('动态打开及 React 替换后翻译，只改变另一槽位时同步恢复或补译', async () => {
    document.body.innerHTML = '<div id="portal"></div>'
    const t = start()
    $('#portal').innerHTML = `<ul role="listbox">${reply('dynamic')}</ul>`
    await settle()
    expectDefault('dynamic')
    $('#dynamic-label').firstChild!.textContent = 'My custom reply'
    await settle()
    expectSource('dynamic', 'My custom reply', DEFAULT_REPLY.content)
    $('#dynamic-label').firstChild!.textContent = DEFAULT_REPLY.name
    await settle()
    expectDefault('dynamic')
    $('#dynamic-body').firstChild!.textContent = 'A custom response'
    await settle()
    expectSource('dynamic', DEFAULT_REPLY.name, 'A custom response')
    $('#dynamic-body').firstChild!.textContent = DEFAULT_REPLY.content
    await settle()
    expectDefault('dynamic')
    $('#dynamic-label').outerHTML = '<span data-component="ActionList.Item.Label" id="dynamic-label">Duplicate issue</span>'
    $('#dynamic-body').outerHTML = '<span data-component="ActionList.Description" id="dynamic-body">Duplicate of #</span>'
    await settle()
    expectDefault('dynamic')
    t.stop()
    expectSource('dynamic')
  })
})
