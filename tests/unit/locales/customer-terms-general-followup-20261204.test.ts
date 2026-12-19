import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ROUTE = '/customer-terms/general-terms'
const INTRO = 'This Agreement consists of the General Terms, the applicable Product Specific Terms for the products and services you use, and any additional terms mutually agreed when an Order is placed. The Agreement takes effect when Customer accepts the General Terms, and the individual who accepts these General Terms represents that they are authorized to enter into this Agreement on behalf of Customer.'

let translator: Translator | undefined
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
  history.replaceState(null, '', '/')
})

describe.each([
  {
    name: '简体', bundle: zhCN,
    title: 'GitHub 通用条款', agreement: '客户协议',
    intro: '本协议由通用条款、适用于你所使用产品和服务的产品专项条款，以及下订单时双方另行约定的任何附加条款组成。客户接受通用条款时，本协议即生效；接受本通用条款的个人声明其已获授权代表客户签订本协议。',
    definition: '“关联方”是指控制一方、受一方控制或与一方受共同控制的任何法律实体。在此情境下，“控制”是指拥有某实体超过 50% 的权益。'
  },
  {
    name: '繁体', bundle: zhTW,
    title: 'GitHub 一般條款', agreement: '客戶合約',
    intro: '本協議由一般條款、適用於你所使用產品和服務的產品專項條款，以及下訂單時雙方另行約定的任何附加條款組成。客戶接受一般條款時，本協議即生效；接受本一般條款的個人聲明其已獲授權代表客戶簽訂本協議。',
    definition: '「關聯方」是指控制一方、受一方控制或與一方受共同控制的任何法律實體。在此情境下，「控制」是指擁有某實體超過 50% 的權益。'
  }
])('%s GitHub General Terms', locale => {
  it('翻译页面标题、协议正文、条款标题和定义，同时限制词条作用范围并支持还原', () => {
    history.replaceState(null, '', ROUTE)
    document.title = 'GitHub General Terms · Customer agreements · GitHub'
    document.body.innerHTML = '<main><react-app app-name="landing-pages" initial-path="' + ROUTE + '">' +
      '<h1>GitHub General Terms</h1>' +
      '<div class="Primer_Brand__Prose-module__Prose___fixture">' +
      '<p id="intro">' + INTRO + '</p>' +
      '<h2 id="section">GitHub General Terms</h2>' +
      '<b id="license">1.1 License grant.</b>' +
      '<p id="definition">“Affiliate” means any legal entity that controls, is controlled by, or is under common control with a party. In this context control means ownership of more than a 50% interest in an entity.</p>' +
      '</div><p id="outside">' + INTRO + '</p>' +
      '<script type="application/json">{"body":"' + INTRO + '"}</script>' +
      '</react-app></main>'

    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    expect(document.title).toBe(locale.title + ' · ' + locale.agreement + ' · GitHub')
    expect(document.querySelector('h1')?.textContent).toBe(locale.title)
    expect(document.querySelector('#intro')?.textContent).toBe(locale.intro)
    expect(document.querySelector('#section')?.textContent).toBe(locale.title)
    expect(document.querySelector('#license')?.textContent).toBe(locale.name === '简体' ? '1.1 许可授予。' : '1.1 授權授予。')
    expect(document.querySelector('#definition')?.textContent).toBe(locale.definition)
    expect(document.querySelector('#outside')?.textContent).toBe(INTRO)
    expect(document.querySelector('script')?.textContent).toBe('{"body":"' + INTRO + '"}')
    translator.stop()
    expect(document.title).toBe('GitHub General Terms · Customer agreements · GitHub')
    expect(document.querySelector('#intro')?.textContent).toBe(INTRO)
    expect(document.querySelector('#definition')?.textContent).toContain('Affiliate')
  })
})
