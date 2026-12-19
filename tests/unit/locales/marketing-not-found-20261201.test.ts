import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const MESSAGE = 'This page could not be found.'
const TITLE = '404: This page could not be found.'
// /solutions/devops 的实际 Next.js notFound 结构，没有 main 或 GitHub react-app 包装。
const ERROR_HTML =
  '<div style="height:100vh;display:flex;align-items:center;justify-content:center"><div><h1 class="next-error-h1">404</h1><div style="display:inline-block"><h2 style="font-size:14px;font-weight:400;line-height:49px;margin:0">' +
  MESSAGE +
  '</h2></div></div></div>'

describe.each([
  { language: '简体', bundle: zhCN, message: '找不到此页面。', title: '404：找不到此页面。', issue: '议题' },
  { language: '繁体', bundle: zhTW, message: '找不到這個頁面。', title: '404：找不到這個頁面。', issue: '議題' }
])('营销站 Next.js 404 页面（$language）', locale => {
  let translator: Translator | undefined

  function start(body: string, title: string): Translator {
    history.replaceState(null, '', '/solutions/devops')
    document.body.innerHTML = body
    document.title = title
    expect(detectPages(new URL(location.href))).toEqual(['common'])
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState(null, '', '/')
  })

  it('使用生产语言包翻译实际 404 标题和提示，保留错误码与原生结构', () => {
    const t = start(ERROR_HTML, TITLE)
    const heading = $('h2')
    expect(heading.textContent).toBe(locale.message)
    expect(document.title).toBe(locale.title)
    expect($('h1.next-error-h1').textContent).toBe('404')
    expect(heading.getAttribute('style')).toBe('font-size:14px;font-weight:400;line-height:49px;margin:0')
    t.stop()
    expect($('h2')).toBe(heading)
    expect(heading.textContent).toBe(MESSAGE)
    expect(document.title).toBe(TITLE)
  })

  it('Next.js 异步显示的错误提示和更新后的浏览器标题也会翻译', async () => {
    const t = start('<div id="root"></div>', '')
    $('#root').innerHTML = ERROR_HTML
    document.title = TITLE
    await settle()
    expect($('h2').textContent).toBe(locale.message)
    expect(document.title).toBe(locale.title)
    t.stop()
    expect($('h2').textContent).toBe(MESSAGE)
    expect(document.title).toBe(TITLE)
  })

  it('相同文字出现在用户正文、代码、编辑值或议题标题时保持原文', () => {
    history.replaceState(null, '', '/setube/github-chinese/issues/16')
    document.body.innerHTML =
      '<div class="markdown-body"><p>' +
      MESSAGE +
      '</p></div><pre><code>' +
      MESSAGE +
      '</code></pre><input value="' +
      MESSAGE +
      '"><h2>' +
      MESSAGE +
      '</h2>'
    document.title = MESSAGE + ' · Issue #16 · setube/github-chinese · GitHub'
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    expect($('.markdown-body p').textContent).toBe(MESSAGE)
    expect($('code').textContent).toBe(MESSAGE)
    expect((document.querySelector('input') as HTMLInputElement).value).toBe(MESSAGE)
    expect(document.title).toBe(MESSAGE + ' · ' + locale.issue + ' #16 · setube/github-chinese · GitHub')
    expect($('h2').textContent).toBe(locale.message)
  })
})
