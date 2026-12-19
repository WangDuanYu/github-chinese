import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ORIGINAL = 'No description provided.'
const TRANSLATED = '未提供描述。'
const HINT_CLASS = 'MarkdownViewerHelpText__R_GkoY'
const region = (content = `<span id=hint class="${HINT_CLASS}">${ORIGINAL}</span>`): string =>
  `<div id=description class="markdown-body" data-testid="markdown-body">${content}</div>`
const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  { name: '简体', bundle: zhCN },
  { name: '繁体', bundle: zhTW }
])('议题原生空描述占位（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, route = '/octo-org/hello-world/issues/28'): Translator {
    document.body.innerHTML = html
    history.replaceState({}, '', route)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it('只翻译原生帮助文字，保留节点及属性并在停用后完整恢复', () => {
    const t = start(region())
    const description = element('description')
    const hint = element('hint')
    const text = hint.firstChild
    expect(hint.textContent).toBe(TRANSLATED)
    expect(description.firstChild).toBe(hint)
    expect(hint.firstChild).toBe(text)
    expect(hint.className).toBe(HINT_CLASS)
    t.stop()
    expect(hint.textContent).toBe(ORIGINAL)
    expect(hint.firstChild).toBe(text)
  })

  it('空描述区域分批插入帮助 span 和原文后立即译出', () => {
    const t = start(region(''))
    const hint = document.createElement('span')
    hint.className = HINT_CLASS
    element('description').append(hint)
    t.flush()
    expect(hint.textContent).toBe('')
    hint.append(ORIGINAL)
    t.flush()
    expect(hint.textContent).toBe(TRANSLATED)
  })

  it('识别新版 IssueMarkdownViewer CSS 模块类名，保留原生帮助节点', () => {
    const t = start(region('<span id="hint" class="IssueMarkdownViewer-module_xbCTAa_MarkdownViewerHelpText">No description provided.</span>'))
    const hint = element('hint')
    expect(hint.textContent).toBe(TRANSLATED)
    hint.removeAttribute('class')
    t.flush()
    expect(hint.textContent).toBe(ORIGINAL)
  })

  it('已加载页面后插入完整占位区域也译出', () => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML = region()
    t.flush()
    expect(element('hint').textContent).toBe(TRANSLATED)
  })

  it('React 复用占位节点写入用户文字时保留新内容，改回空占位可再次翻译', () => {
    const t = start(region())
    const text = element('hint').firstChild!
    text.textContent = 'Security'
    t.flush()
    expect(element('hint').textContent).toBe('Security')
    text.textContent = ORIGINAL
    t.flush()
    expect(element('hint').textContent).toBe(TRANSLATED)
    t.stop()
    expect(element('hint').textContent).toBe(ORIGINAL)
  })

  it.each(['class', 'data-testid'])('已译后失去区域的 %s 语义时恢复原文', attribute => {
    const t = start(region())
    if (attribute === 'class') element('hint').removeAttribute('class')
    else element('description').removeAttribute('data-testid')
    t.flush()
    expect(element('hint').textContent).toBe(ORIGINAL)
  })

  it('连续刷新仍保持语境追踪，随后移入用户正文时恢复原文', () => {
    const t = start(region() + '<div id=user class="markdown-body"></div>')
    document.body.append(document.createElement('hr'))
    t.flush()
    document.body.append(document.createElement('hr'))
    t.flush()
    element('user').append(element('hint'))
    t.flush()
    expect(element('hint').textContent).toBe(ORIGINAL)
  })

  it('原生区域标识移除并重新恢复后可重译，不留下旧原文或译文', () => {
    const t = start(region())
    element('description').removeAttribute('data-testid')
    t.flush()
    expect(element('hint').textContent).toBe(ORIGINAL)
    element('description').setAttribute('data-testid', 'markdown-body')
    t.flush()
    expect(element('hint').textContent).toBe(TRANSLATED)
    t.stop()
    expect(element('hint').textContent).toBe(ORIGINAL)
  })

  it('原生区域后来加上退出标记时恢复原文，移除标记后显式重译可恢复占位翻译', () => {
    const t = start(region())
    element('description').setAttribute('translate', 'no')
    t.flush()
    expect(element('hint').textContent).toBe(ORIGINAL)
    element('description').removeAttribute('translate')
    t.flush()
    // 退出标记移除遵循引擎原有约定：不补译，直到显式重译或原生内容再次渲染。
    expect(element('hint').textContent).toBe(ORIGINAL)
    t.setMatcher(createMatcher(locale.bundle))
    expect(element('hint').textContent).toBe(TRANSLATED)
  })

  it('原生占位后插入普通正文时恢复原文并保护后续文字', () => {
    const t = start(region())
    element('description').insertAdjacentHTML('beforeend', '<p id=user>Security</p>')
    t.flush()
    expect(element('hint').textContent).toBe(ORIGINAL)
    expect(element('user').textContent).toBe('Security')
  })

  it.each(['translate="no"', 'class="notranslate"', 'data-gcn-ignore', 'contenteditable="true"'])(
    '%s 退出区域内即便形同原生占位也不翻译',
    marker => {
      start(`<section ${marker}>${region()}</section>`)
      expect(element('hint').textContent).toBe(ORIGINAL)
    }
  )

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"'])('帮助节点自身 %s 时保持原文', marker => {
    start(region(`<span id=hint class="${HINT_CLASS}" ${marker}>${ORIGINAL}</span>`))
    expect(element('hint').textContent).toBe(ORIGINAL)
  })

  it('正文普通段落、普通 span、同形但不唯一的帮助节点均保持原文', () => {
    start(
      region(`<p id=paragraph>${ORIGINAL}</p>`) +
        `<div class="markdown-body" data-testid="markdown-body"><span id=plain>${ORIGINAL}</span></div>` +
        `<div class="markdown-body" data-testid="markdown-body"><span id=multiple class="${HINT_CLASS}">${ORIGINAL}</span><p>Details</p></div>`
    )
    for (const id of ['paragraph', 'plain', 'multiple']) expect(element(id).textContent).toBe(ORIGINAL)
  })

  it('原生帮助类不能放行其他通用预览占位词', () => {
    start(region(`<span id=hint class="${HINT_CLASS}">Nothing to preview</span>`))
    expect(element('hint').textContent).toBe('Nothing to preview')
  })

  it('嵌套正文内的同形区域保持原文', () => {
    start(`<div class="comment-body">${region()}</div>`)
    expect(element('hint').textContent).toBe(ORIGINAL)
  })

  it('非议题页面同形用户内容保持原文', () => {
    start(region(), '/octo-org/hello-world/discussions/28')
    expect(element('hint').textContent).toBe(ORIGINAL)
  })
})
