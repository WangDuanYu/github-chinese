import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const NAMES = ['cautious space xylophone', 'fluffy-space-waffle', '工作空间 alpha_42'] as const
const source = (name: string): string =>
  `The codespace "${name}" is not in a stoppable state. Try again later or delete the codespace instead.`

describe.each([
  { language: '简体', bundle: zhCN, translated: (name: string) => `代码空间“${name}”当前无法停止。请稍后重试，或改为删除此代码空间。` },
  {
    language: '繁体',
    bundle: zhTW,
    translated: (name: string) => `程式碼空間「${name}」目前無法停止。請稍後再試，或改為刪除此程式碼空間。`
  }
])('代码空间无法停止的动态提示（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  let originalHref: string

  beforeEach(() => {
    originalHref = location.href
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalHref)
  })

  function start(path = '/codespaces'): void {
    history.replaceState(null, '', path)
    translator = createTranslator({ host: window, matcher })
    translator.start()
  }

  it.each(NAMES)('正式语言包保留动态名称 %s', name => {
    expect(matcher.translate(source(name), ['common', 'codespaces'])).toBe(locale.translated(name))
  })

  it('完整提示才命中，空名称与非代码空间范围不匹配', () => {
    const message = source(NAMES[0])
    for (const text of [source(''), 'Prefix: ' + message, message + ' Extra text.', message.slice(0, -1)]) {
      expect(matcher.translate(text, ['common', 'codespaces'])).toBeUndefined()
    }
    expect(matcher.translate(message, ['common', 'repository'])).toBeUndefined()
    expect(matcher.translate(message, ['common', 'settings'])).toBeUndefined()
    document.body.innerHTML = '<div role="alert" id="message"></div>'
    $('#message').textContent = message
    start('/settings/profile')
    expect($('#message').textContent).toBe(message)
  })

  it('异步插入和同一文本节点更新均翻译，停用还原最新原文', async () => {
    document.body.innerHTML = '<main id="messages"></main>'
    start()
    const alert = document.createElement('div')
    alert.className = 'flash flash-error'
    alert.setAttribute('role', 'alert')
    const node = document.createTextNode(source(NAMES[0]))
    alert.append(node)
    $('#messages').append(alert)
    await settle()
    expect(alert.textContent).toBe(locale.translated(NAMES[0]))
    expect(alert.firstChild).toBe(node)
    node.data = source(NAMES[1])
    await settle()
    expect(alert.textContent).toBe(locale.translated(NAMES[1]))
    expect(alert.firstChild).toBe(node)
    translator!.stop()
    expect(alert.textContent).toBe(source(NAMES[1]))
    expect(alert.firstChild).toBe(node)
  })

  it('界面提示翻译，代码、Markdown 和用户输入保持原文', () => {
    const message = source(NAMES[0])
    document.body.innerHTML =
      '<div class="flash" role="alert" id="ui"></div><pre><code id="code"></code></pre><div class="markdown-body" id="markdown"></div><input id="input"><textarea id="textarea"></textarea>'
    for (const id of ['ui', 'code', 'markdown']) $('#' + id).textContent = message
    const input = $('#input') as HTMLInputElement
    const textarea = $('#textarea') as HTMLTextAreaElement
    input.value = message
    textarea.value = message
    start()
    expect($('#ui').textContent).toBe(locale.translated(NAMES[0]))
    expect($('#code').textContent).toBe(message)
    expect($('#markdown').textContent).toBe(message)
    expect(input.value).toBe(message)
    expect(textarea.value).toBe(message)
    translator!.stop()
    expect($('#ui').textContent).toBe(message)
  })
})
