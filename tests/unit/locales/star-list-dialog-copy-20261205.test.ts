import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const NAME_ERROR = 'Name must include at least one alphanumeric character'
const TIP = 'Tip: type : to add emoji to the name or description.'
const SPLIT_TIP = '<strong>Tip:</strong> type <code>:</code> to add emoji to the name or description.'
const SESSION_ERROR =
  '<main><div class="container"><h1>What‽</h1>' +
  '<p>Your browser did something unexpected. Please try again. If the error continues,\n' +
  '        try disabling all browser extensions.\n      </p>' +
  '<p>Please contact us if the problem persists.</p></div></main>'
const ROUTES = ['/dashboard', '/1962257451?tab=stars', '/feed', '/stars/1962257451/lists/1', '/wrong-nebula/forma']

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    nameError: '名称必须至少包含一个字母或数字',
    tip: '提示：输入 : 可为名称或描述添加表情符号。',
    errorTitle: '怎么回事？！',
    error: '你的浏览器出现了意外情况。请重试。如果错误仍然出现，请尝试禁用所有浏览器扩展。',
    contact: '如果问题仍然存在，请联系我们。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    nameError: '名稱至少須包含一個英文字母或數字',
    tip: '提示：輸入 : 可為名稱或描述新增表情符號。',
    errorTitle: '怎麼回事？！',
    error: '你的瀏覽器發生了非預期的狀況。請再試一次。如果錯誤持續發生，請嘗試停用所有瀏覽器擴充功能。',
    contact: '若問題持續發生，請聯絡我們。'
  }
])('星标列表弹窗共用文案（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  function mount(html: string, path = '/dashboard'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it.each(ROUTES)('%s 的真实拆分提示保留 strong、code 与原有文本节点', path => {
    const t = mount(
      '<dialog open><form class="js-user-list-form">' +
        '<p id="tip" class="note f6 mt-2 mb-0">' +
        SPLIT_TIP +
        '</p>' +
        '<p id="plain">' +
        TIP +
        '</p><p id="error">' +
        NAME_ERROR +
        '</p><p id="period-error">' +
        NAME_ERROR +
        '.</p>' +
        '</form></dialog>',
      path
    )
    const tip = $('#tip')
    const strong = tip.querySelector('strong')!
    const code = tip.querySelector('code')!
    const children = [...tip.childNodes]
    t.start()
    expect(tip.textContent).toBe(locale.tip)
    expect($('#plain').textContent).toBe(locale.tip)
    expect($('#error').textContent).toBe(locale.nameError)
    expect($('#period-error').textContent).toBe(locale.nameError + '。')
    expect(tip.querySelector('strong')).toBe(strong)
    expect(tip.querySelector('code')).toBe(code)
    expect(code.textContent).toBe(':')
    expect([...tip.childNodes]).toEqual(children)
    t.stop()
    expect(tip.innerHTML).toBe(SPLIT_TIP)
    expect($('#plain').textContent).toBe(TIP)
    expect($('#error').textContent).toBe(NAME_ERROR)
    expect($('#period-error').textContent).toBe(NAME_ERROR + '.')
  })

  it.each([
    'Tip: type <code>:</code> to add emoji to the name or description.',
    '<strong>Tip:</strong> <span>type <code>:</code> to add emoji to the name or description.</span>'
  ])('提示以其他行内元素拆分时也能译出并保留 code', source => {
    const t = mount('<form class="js-user-list-form"><p id="tip">' + source + '</p></form>')
    const code = $('#tip').querySelector('code')!
    t.start()
    expect($('#tip').textContent).toBe(locale.tip)
    expect($('#tip').querySelector('code')).toBe(code)
    t.stop()
    expect($('#tip').innerHTML).toBe(source)
  })

  it.each(ROUTES)('%s 切换账号后异步显示在名称校验区域的错误页内容也能翻译', async path => {
    const t = mount(
      '<details-dialog role="dialog"><form class="js-user-list-form">' +
        '<p id="session-error" class="note error position-relative js-user-list-error" hidden></p>' +
        '</form></details-dialog>',
      path
    )
    t.start()
    // GitHub 将错误响应的完整 main 内容写入现有校验段落，而不是新开一个顶层错误页。
    const error = $('#session-error') as HTMLElement
    error.innerHTML = SESSION_ERROR
    error.hidden = false
    const source = error.innerHTML
    await settle()
    expect(error.querySelector('h1')!.textContent).toBe(locale.errorTitle)
    expect([...error.querySelectorAll('main p')].map(p => p.textContent!.trim())).toEqual([locale.error, locale.contact])
    t.stop()
    expect(error.innerHTML).toBe(source)
  })

  it('联系支持提示被链接拆开时保留链接节点、地址与事件处理', () => {
    const t = mount(
      '<dialog open><p id="contact">Please <a href="https://support.github.com/">contact us</a> if the problem persists.</p></dialog>'
    )
    const contact = $('#contact')
    const link = contact.querySelector('a')!
    const original = contact.innerHTML
    let calls = 0
    link.addEventListener('translation-test', () => calls++)
    t.start()
    expect(contact.textContent).toBe(locale.contact)
    expect(contact.querySelector('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://support.github.com/')
    link.dispatchEvent(new Event('translation-test'))
    expect(calls).toBe(1)
    t.stop()
    expect(contact.innerHTML).toBe(original)
  })

  it('动态打开或重写弹窗后仍翻译提示，Markdown、代码和退出区域保持原文', async () => {
    const t = mount(
      '<div class="markdown-body" id="markdown">' +
        TIP +
        '</div>' +
        '<pre id="code">' +
        TIP +
        '</pre><div translate="no" id="ignored">' +
        TIP +
        '</div><span id="type">type</span>'
    )
    t.start()
    const dialog = document.createElement('dialog')
    dialog.setAttribute('open', '')
    document.body.append(dialog)
    const source = '<form class="js-user-list-form"><p id="tip" class="note f6 mt-2 mb-0">' + SPLIT_TIP + '</p></form>'
    dialog.innerHTML = source
    await settle()
    expect($('#tip').textContent).toBe(locale.tip)
    dialog.innerHTML = source
    await settle()
    expect($('#tip').textContent).toBe(locale.tip)
    expect($('#markdown').textContent).toBe(TIP)
    expect($('#code').textContent).toBe(TIP)
    expect($('#ignored').textContent).toBe(TIP)
    expect($('#type').textContent).toBe('type')
    t.stop()
    expect($('#tip').innerHTML).toBe(SPLIT_TIP)
  })
})
