import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

// /newsletter 的标题和三组介绍均为独立节点，外层使用 landing-pages 的稳定页面标记。
const benefits =
  '<section><h2>Tips and tricks</h2><p>From keyboard shortcuts to workflow automation, learn how to work faster and get more done with GitHub.</p></section>' +
  '<section><h2>Twice a month</h2><p>Stay current without getting overwhelmed. A quick, insightful read to keep your skills sharp and your projects moving.</p></section>' +
  '<section><h2>Built for builders</h2><p>For the ones who never stop learning. Discover more “aha” moments to fuel your next great idea.</p></section>'
const bundles = { 'zh-CN': zhCN, 'zh-TW': zhTW } as const
let translator: Translator | undefined
let originalHref: string
let originalTitle: string

beforeEach(() => {
  originalHref = window.location.href
  originalTitle = document.title
  window.history.replaceState(null, '', '/newsletter')
  document.title = 'Get our developer newsletter'
})

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = originalTitle
  window.history.replaceState(null, '', originalHref)
})

describe.each(['zh-CN', 'zh-TW'] as const)('%s 开发人员通讯订阅页', language => {
  function start(): void {
    translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
    translator.start()
  }

  function expectBenefits(): void {
    expect(Array.from(document.querySelectorAll('#benefits h2'), el => el.textContent)).toEqual(
      language === 'zh-CN' ? ['实用技巧', '每月两期', '为开发者打造'] : ['實用技巧', '每月兩期', '為開發者打造']
    )
    const paragraphs = document.querySelectorAll('#benefits p')
    expect(paragraphs[0]?.textContent).toContain(language === 'zh-CN' ? '键盘快捷键' : '鍵盤快速鍵')
    expect(paragraphs[0]?.textContent).toContain('GitHub')
    expect(paragraphs[1]?.textContent).toContain(language === 'zh-CN' ? '精进技能、推进项目' : '精進技能、推進專案')
    expect(paragraphs[2]?.textContent).toContain(language === 'zh-CN' ? '灵光乍现' : '靈光乍現')
  }

  it('翻译标签页标题、首屏和全部介绍，保留订阅表单与链接，停用后还原', () => {
    document.body.innerHTML =
      '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="/newsletter"><h1>Get our developer newsletter</h1>' +
      `<div id="benefits">${benefits}</div>` +
      '<form><input type="email" name="email" value="developer@example.com"><a href="/site-policy/privacy-policies/github-general-privacy-statement">Privacy</a></form></react-app></main>'
    const originalBody = document.body.innerHTML
    const input = document.querySelector('input')!
    start()
    const title = language === 'zh-CN' ? '订阅开发人员通讯' : '訂閱開發人員電子報'
    expect(document.title).toBe(title)
    expect(document.querySelector('h1')?.textContent).toBe(title)
    expectBenefits()
    expect(document.querySelector('input')).toBe(input)
    expect(input.value).toBe('developer@example.com')
    expect(document.querySelector('a')?.getAttribute('href')).toBe('/site-policy/privacy-policies/github-general-privacy-statement')
    translator!.stop()
    expect(document.body.innerHTML).toBe(originalBody)
    expect(document.title).toBe('Get our developer newsletter')
  })

  it('异步插入内容继续翻译，页面外的短词、用户正文和代码保持原文', async () => {
    document.body.innerHTML =
      '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="/newsletter"><div id="benefits"></div>' +
      `<div class="markdown-body" id="user">${benefits}</div>` +
      '<pre><code>Get our developer newsletter</code></pre></react-app>' +
      '<aside id="outside"><span>Tips and tricks</span><span>Twice a month</span><span>Built for builders</span></aside></main>'
    const userText = document.querySelector('#user')!.textContent
    start()
    document.querySelector('#benefits')!.innerHTML = benefits
    await settle()
    expectBenefits()
    expect(document.querySelector('#user')?.textContent).toBe(userText)
    expect(document.querySelector('code')?.textContent).toBe('Get our developer newsletter')
    expect(Array.from(document.querySelectorAll('#outside span'), el => el.textContent)).toEqual([
      'Tips and tricks',
      'Twice a month',
      'Built for builders'
    ])
  })
})
