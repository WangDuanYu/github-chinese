import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { accountLogin, repositoryName } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const bundles = { 'zh-CN': zhCN, 'zh-TW': zhTW } as const
let translator: Translator | undefined
let originalHref: string
let originalTitle: string

beforeEach(() => {
  originalHref = window.location.href
  originalTitle = document.title
})

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = originalTitle
  window.history.replaceState(null, '', originalHref)
})

describe.each(['zh-CN', 'zh-TW'] as const)('%s 联系表单和未命名代码空间', language => {
  const isCN = language === 'zh-CN'
  const matcher = createMatcher(bundles[language])
  const updated = isCN ? '你的代码空间已更新。' : '你的程式碼空間已更新。'
  const creating = isCN ? '正在创建复刻' : '正在建立分叉'
  const required = isCN ? '此字段为必填项。' : '此欄位為必填。'
  const invalidEmail = isCN ? '请输入有效的工作电子邮件地址。' : '請輸入有效的公司電子郵件地址。'
  const selectCountry = isCN ? '请选择你的国家/地区' : '請選擇你的國家/地區'

  function start(path: string): void {
    window.history.replaceState(null, '', path)
    translator = createTranslator({ host: window, matcher })
    translator.start()
  }

  it('空名和已命名的更新提示都能翻译，名称原样保留', () => {
    expect(matcher.translate('Your codespace "" has been updated.', ['common', 'codespaces'])).toBe(updated)
    expect(matcher.translate('Your codespace "fluffy-space-waffle" has been updated.', ['common', 'codespaces'])).toBe(
      isCN ? '你的代码空间“fluffy-space-waffle”已更新。' : '你的程式碼空間「fluffy-space-waffle」已更新。'
    )
    expect(matcher.translate('Your codespace has been updated.', ['common', 'codespaces'])).toBeUndefined()
    expect(matcher.translate('Your codespace "" has been updated.', ['common', 'repository'])).toBeUndefined()
  })

  it.each([2, 4, 8])('空名更改机器规格：%s 核，保留动态数字', cores => {
    const memory = cores * 4
    const source =
      'Your codespace "" has been updated to use machine type: "' +
      cores +
      ' cores, ' +
      memory +
      ' GB RAM, 32 GB storage". Changes will take effect the next time your codespace restarts.'
    expect(matcher.translate(source, ['common', 'codespaces'])).toBe(
      isCN
        ? '你的代码空间已改用计算机类型“' + cores + ' 核，' + memory + ' GB 内存，32 GB 存储”。更改将在代码空间下次重启时生效。'
        : '你的程式碼空間已改用機器類型「' +
            cores +
            ' 核心、' +
            memory +
            ' GB 記憶體、32 GB 儲存空間」。變更將在程式碼空間下次重新啟動時生效。'
    )
  })

  it('无省略号的创建复刻状态和异步更新提示均翻译，停用后还原', async () => {
    const message = 'Your codespace "" has been updated.'
    document.body.innerHTML = '<main><div class="flash" role="status"><span>Creating fork</span></div></main>'
    start('/codespaces')
    expect(document.querySelector('.flash span')?.textContent).toBe(creating)
    document.querySelector('.flash span')!.textContent = message
    await settle()
    expect(document.querySelector('.flash span')?.textContent).toBe(updated)
    translator!.stop()
    expect(document.querySelector('.flash span')?.textContent).toBe(message)
  })

  it('国家搜索框与异步表单错误翻译，不改变用户值、选项值或关联属性', async () => {
    document.body.innerHTML =
      '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="/enterprise/contact?ref_page=%2Ffeatures%2Fcodespaces">' +
      '<form novalidate><input id="form-field-email" type="email" value="invalid-email" aria-invalid="true" aria-describedby="form-field-email-validation">' +
      '<div id="errors"></div><select id="form-field-country" name="country"><option value="CN" selected>China</option></select></form></react-app></main>'
    const email = document.querySelector<HTMLInputElement>('#form-field-email')!
    const country = document.querySelector<HTMLSelectElement>('#form-field-country')!
    start('/enterprise/contact?ref_page=%2Ffeatures%2Fcodespaces')
    document.querySelector('#errors')!.innerHTML =
      '<span class="Primer_Brand__FormControl-module__FormControl-validation--error___T5KVh"><span><svg aria-hidden="true"></svg></span>This field is required.</span>' +
      '<span id="form-field-email-validation">Please enter a valid work email address.</span><span>Please select your country/region</span>'
    const search = document.createElement('input')
    search.placeholder = 'Search countries...'
    search.setAttribute('aria-label', 'Search countries')
    search.value = 'Canada'
    document.querySelector('main')!.append(search)
    await settle()
    expect(document.querySelector('#errors')?.textContent).toBe(required + invalidEmail + selectCountry)
    expect(search.placeholder).toBe(isCN ? '搜索国家/地区...' : '搜尋國家/地區...')
    expect(search.getAttribute('aria-label')).toBe(isCN ? '搜索国家/地区' : '搜尋國家/地區')
    expect(search.value).toBe('Canada')
    expect(email.value).toBe('invalid-email')
    expect(email.getAttribute('aria-describedby')).toBe('form-field-email-validation')
    expect(email.getAttribute('aria-invalid')).toBe('true')
    expect(country.value).toBe('CN')
    expect(document.querySelector('#form-field-country')).toBe(country)
    translator!.stop()
    expect(search.placeholder).toBe('Search countries...')
    expect(search.getAttribute('aria-label')).toBe('Search countries')
    expect(email.value).toBe('invalid-email')
    expect(document.querySelector('#form-field-email-validation')?.textContent).toBe('Please enter a valid work email address.')
  })

  it('用户正文中的同名提示不翻译，入门页不再被识别为账号', () => {
    document.body.innerHTML =
      '<main><article class="markdown-body"><p>This field is required.</p><p>Creating fork</p><p>Your codespace "" has been updated.</p></article></main>'
    const original = document.body.innerHTML
    start('/codespaces')
    expect(document.body.innerHTML).toBe(original)
    expect(accountLogin('/get_started')).toBeUndefined()
    expect(repositoryName('/get_started')).toBeUndefined()
  })
})
