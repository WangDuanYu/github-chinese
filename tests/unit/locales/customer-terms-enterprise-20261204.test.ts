import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import cn from '../../../src/locales/zh-CN/common/customer-terms-enterprise'
import tw from '../../../src/locales/zh-TW/common/customer-terms-enterprise'

const CLOUD = '/customer-terms/github-enterprise-cloud-product-specific-terms'
const SERVER = '/customer-terms/github-enterprise-server-product-specific-terms'
const UPDATES = '/customer-terms/updates'
const PROSE = 'Primer_Brand__Prose-module__Prose___8WnSE'
let translator: Translator | undefined

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
  history.replaceState({}, '', '/')
})

describe.each([
  { name: '简体', dictionary: cn, account: 'A. 账户责任。', cloud: 'GitHub 企业云产品专项条款', server: 'GitHub 企业服务器产品专项条款' },
  { name: '繁体', dictionary: tw, account: 'A. 帳戶責任。', cloud: 'GitHub 企業雲端產品專屬條款', server: 'GitHub 企業伺服器產品專屬條款' }
])('客户条款更新和企业产品条款（$name）', locale => {
  function start(path: string, html: string): HTMLElement {
    history.replaceState({}, '', path)
    document.body.innerHTML = `<main><react-app app-name="landing-pages" initial-path="${path}">${html}</react-app></main>`
    translator = createTranslator({ host: window, matcher: createMatcher([['common', locale.dictionary]]) })
    translator.start()
    return document.querySelector('react-app')!
  }

  it('企业云页面翻译含加粗条款标记的实际段落，保留节点与定义网址', () => {
    document.title = 'GitHub Enterprise Cloud Product Specific Terms · GitHub'
    const source =
      'Customer controls and is responsible for any Organization created on Customer’s behalf and all Content created or made available in its Organization(s). GitHub is not responsible for any public display or misuse of user-generated content.'
    const root = start(
      CLOUD,
      `<h1>GitHub Enterprise Cloud Product Specific Terms</h1><div class="${PROSE}"><p id=account><b>A. Account responsibility.</b> ${source}</p><p id=definition>“Data Protection Agreement” means the GitHub Data Protection Agreement available at gh.io/dpa.</p><p>Version: October 2024</p></div>`
    )
    const account = root.querySelector('#account')!
    const bold = account.querySelector('b')!
    expect(root.querySelector('h1')!.textContent).toBe(locale.cloud)
    expect(document.title).toBe(`${locale.cloud} · GitHub`)
    expect(bold.textContent).toBe(locale.account)
    expect(account.textContent).toContain('GitHub')
    expect(account.textContent).not.toContain(source)
    expect(root.querySelector('#definition')!.textContent).toContain('gh.io/dpa')
    expect(root.textContent).toContain('版本：2024 年 10 月')
    translator!.stop()
    expect(account.querySelector('b')).toBe(bold)
    expect(bold.textContent).toBe('A. Account responsibility.')
    expect(account.textContent).toContain(source)
  })

  it('服务器条款异步添加的新段落也翻译，不修改用户代码与输入内容', () => {
    document.title = 'GitHub Enterprise Server Product Specific Terms · GitHub'
    const source = 'The Software is deemed delivered when the License Key is made available for download.'
    const root = start(SERVER, `<h1>GitHub Enterprise Server Product Specific Terms</h1><div id=terms class="${PROSE}"></div>`)
    const terms = root.querySelector('#terms')!
    terms.innerHTML = `<p><b>License Key.</b> ${source}</p><p>Version: June 2021</p><code>${source}</code><textarea>${source}</textarea>`
    translator!.flush()
    expect(root.querySelector('h1')!.textContent).toBe(locale.server)
    expect(document.title).toBe(`${locale.server} · GitHub`)
    expect(terms.querySelector('p')!.textContent).not.toContain(source)
    expect(terms.textContent).toContain('版本：2021 年 6 月')
    expect(terms.querySelector('code')!.textContent).toBe(source)
    expect(terms.querySelector('textarea')!.value).toBe(source)
  })

  it('更新记录跨多个年份的标题、链接拆分说明和末尾版本均翻译，保留链接', () => {
    const lead =
      'This June 2026 version of the GitHub SLA will apply to new customers and renewals beginning 1 June 2026. If your agreement uses the 2021 GitHub SLA and you need a copy for your records, please'
    const root = start(
      UPDATES,
      `<div class="${PROSE}"><h2>Updates June 2026</h2><p id=lead>${lead} <a href="https://support.github.com/contact">contact us</a>.</p><h2>Updates March 2023</h2><p><b>Sections 9.4 and 9.5:</b> were swapped with each other. The language did not change.</p><p>Version: June 2026</p></div>`
    )
    expect(root.querySelector('h2')!.textContent).toBe('2026 年 6 月更新')
    expect(root.querySelectorAll('h2')[1]!.textContent).toBe('2023 年 3 月更新')
    const paragraph = root.querySelector('#lead')!
    const link = paragraph.querySelector('a')!
    expect(paragraph.textContent).not.toContain(lead)
    expect(link.textContent).toBe(locale.name === '简体' ? '联系我们' : '聯絡我們')
    expect(link.getAttribute('href')).toBe('https://support.github.com/contact')
    expect(paragraph.textContent).toMatch(/2026 年 6 月 1 日/)
    expect(root.textContent).toContain('版本：2026 年 6 月')
    translator!.stop()
    expect(paragraph.querySelector('a')).toBe(link)
    expect(link.textContent).toBe('contact us')
    expect(paragraph.textContent).toContain(lead)
  })

  it('精确页面规则不覆盖其他官方页或作者正文中的同名条款', () => {
    const source = 'Version: June 2026'
    const root = start('/resources/articles', `<p>${source}</p><h2>Updates March 2023</h2>`)
    document.body.insertAdjacentHTML('beforeend', `<div class=markdown-body>${source}</div><p>${source}</p>`)
    translator!.flush()
    expect(root.querySelector('p')!.textContent).toBe(source)
    expect(root.querySelector('h2')!.textContent).toBe('Updates March 2023')
    expect(document.querySelector('.markdown-body')!.textContent).toBe(source)
  })
})
