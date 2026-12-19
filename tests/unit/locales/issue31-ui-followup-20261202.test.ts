import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const HINT = 'No description provided'
const HINT_CLASS = 'MarkdownViewerHelpText__R_GkoY'
const hint = (source = HINT): string =>
  `<div id=description class="markdown-body" data-testid="markdown-body"><span id=hint class="${HINT_CLASS}">${source}</span></div>`
const error = (): string =>
  '<section><h2 id=error class="prc-Banner-BannerTitle-T4z0L" data-component="Banner.Title" data-banner-title>Unable to load issue artifacts</h2>' +
  '<button id=retry type="button"><span data-component="text" class="prc-Button-Label-FWkx3">Retry loading artifacts</span></button></section>'
const close = '<button id=close type="button" aria-haspopup="menu"><span>Close issue as</span></button>'
const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  { name: '简体', bundle: zhCN, close: '关闭议题并标记为', error: '无法加载议题附件', retry: '重新加载附件' },
  { name: '繁体', bundle: zhTW, close: '關閉議題並標示為', error: '無法載入議題附件', retry: '重新載入附件' }
])('议题 31 界面补漏（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, route = '/octo-org/hello-world/issues/31'): Translator {
    document.body.innerHTML = html
    history.replaceState({}, '', route)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it('原生状态菜单、无句点空描述和附件加载失败提示均译出，保留节点并能停用恢复', () => {
    const original = close + hint() + error()
    document.body.innerHTML = original
    const before = document.body.innerHTML
    const nodes = [...document.querySelectorAll('[id]')]
    const hintText = element('hint').firstChild
    history.replaceState({}, '', '/octo-org/hello-world/issues/31')
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    const t = translator
    expect(element('close').textContent).toBe(locale.close)
    expect(element('hint').textContent).toBe('未提供描述')
    expect(element('error').textContent).toBe(locale.error)
    expect(element('retry').textContent).toBe(locale.retry)
    expect(element('close').getAttribute('aria-haspopup')).toBe('menu')
    expect(element('error').getAttribute('data-component')).toBe('Banner.Title')
    expect(element('error').hasAttribute('data-banner-title')).toBe(true)
    expect(element('hint').className).toBe(HINT_CLASS)
    t.flush()
    expect([...document.querySelectorAll('[id]')]).toEqual(nodes)
    expect(element('hint').firstChild).toBe(hintText)
    t.stop()
    expect(document.body.innerHTML).toBe(before)
  })

  it('附件请求异步失败后新增的原生 Banner 和重试按钮也能译出', () => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML = error()
    const button = element('retry')
    t.flush()
    expect(element('error').textContent).toBe(locale.error)
    expect(element('retry').textContent).toBe(locale.retry)
    expect(element('retry')).toBe(button)
  })

  it('无句点空描述异步插入后译出，React 复用为有句点版本仍保留标点区别', () => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML = hint()
    t.flush()
    expect(element('hint').textContent).toBe('未提供描述')
    const text = element('hint').firstChild!
    text.textContent = HINT + '.'
    t.flush()
    expect(element('hint').textContent).toBe('未提供描述。')
    text.textContent = HINT
    t.flush()
    expect(element('hint').textContent).toBe('未提供描述')
    t.stop()
    expect(element('hint').textContent).toBe(HINT)
  })

  it('无句点帮助文字失去原生类名时还原，普通用户内容不被纳入例外', () => {
    const t = start(hint())
    element('hint').removeAttribute('class')
    t.flush()
    expect(element('hint').textContent).toBe(HINT)
  })

  it('无句点帮助文字移入另一篇用户正文时还原', () => {
    const t = start(hint() + '<div id=user class="markdown-body"></div>')
    element('user').append(element('hint'))
    t.flush()
    expect(element('hint').textContent).toBe(HINT)
  })

  it('标题、Markdown 正文、代码中的四处相同原文均保持原文', () => {
    const text = [HINT, 'Close issue as', 'Unable to load issue artifacts', 'Retry loading artifacts'].join(' / ')
    start(
      `<h1 id=title class="markdown-title">${text}</h1>` +
        `<div id=body class="markdown-body"><p>${text}</p></div>` +
        `<pre id=code><code>${text}</code></pre>` +
        hint() +
        error()
    )
    for (const id of ['title', 'body', 'code']) expect(element(id).textContent).toBe(text)
    expect(element('hint').textContent).toBe('未提供描述')
    expect(element('error').textContent).toBe(locale.error)
  })

  it('普通段落、普通 span 及多段正文不能冒充无句点空描述', () => {
    start(
      `<div class="markdown-body" data-testid="markdown-body"><p id=paragraph>${HINT}</p></div>` +
        `<div class="markdown-body" data-testid="markdown-body"><span id=plain>${HINT}</span></div>` +
        `<div class="markdown-body" data-testid="markdown-body"><span id=multiple class="${HINT_CLASS}">${HINT}</span><p>Details</p></div>`
    )
    for (const id of ['paragraph', 'plain', 'multiple']) expect(element(id).textContent).toBe(HINT)
  })

  it.each(['translate="no"', 'class="notranslate"', 'data-gcn-ignore', 'contenteditable="true"'])(
    '%s 退出标记内不翻译原生界面或无句点占位',
    marker => {
      start(`<section ${marker}>${close}${hint()}${error()}</section>`)
      expect(element('close').textContent).toBe('Close issue as')
      expect(element('hint').textContent).toBe(HINT)
      expect(element('error').textContent).toBe('Unable to load issue artifacts')
      expect(element('retry').textContent).toBe('Retry loading artifacts')
    }
  )

  it('非议题页面相同 Markdown 帮助结构不开放翻译', () => {
    start(hint(), '/octo-org/hello-world/discussions/31')
    expect(element('hint').textContent).toBe(HINT)
  })
})
