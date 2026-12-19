import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

// Official /customer-terms HTML fetched on 2026-12-04. Keep the card links and trailing br nodes.
const PAGE = `<main><react-app app-name="landing-pages" initial-path="/customer-terms">
<h1>Customer Terms</h1>
<p>The GitHub Customer Agreement (&quot;GCA&quot;) applies to all GitHub Products and Support for customers who purchase directly from GitHub.</p>
<section><h2>General Terms</h2><p>The GCA General Terms is our base agreement for corporate purchases. If you purchase GitHub through Microsoft, the General Terms will not apply to you and your Microsoft agreement will apply instead.</p>
<div data-ref="card-action-4rf16UVssRXhuASYYsFq6V"><h3><a href="https://github.com/customer-terms/general-terms?locale=en-US">General Terms</a></h3><p>The GCA General Terms is our base agreement for corporate purchases. If you purchase GitHub through Microsoft, the General Terms will not apply to you and your Microsoft agreement will apply instead.<br></p><span>Learn more</span></div>
<div data-ref="card-action-6Ax9uw7Hs6eNL0IhpjslvD"><h3><a href="https://github.com/customer-terms/updates?locale=en-US">Updates to Customer Terms</a></h3><p>The Updates to Customer Terms page lists changes to the Customer Terms.<br></p><span>Learn more</span></div>
</section>
<section><h2>Product Specific Terms</h2><p>The following documents also apply, depending on what product(s) you purchase.</p>
<div data-ref="card-action-33q1TNRNWhwYiPmOSHAEIa"><h3><a href="https://github.com/customer-terms/github-enterprise-cloud-product-specific-terms?locale=en-US">GitHub Enterprise Cloud</a></h3><p>If you license GitHub Enterprise Cloud, then this document applies. If you license GitHub Enterprise (also called &quot;GHE Unified&quot;), then both this document and the GHES Product Specific Terms apply.<br></p><span>Learn more</span></div>
<div data-ref="card-action-4bynBnk7eb1YwJAkJAMCkR"><h3><a href="https://github.com/customer-terms/github-enterprise-server-product-specific-terms?locale=en-US">GitHub Enterprise Server</a></h3><p>If you license GitHub Enterprise Server, then this document applies. If you license GitHub Enterprise (also called &quot;GHE Unified&quot;), then both this document and the GHEC Product Specific Terms apply.<br></p><span>Learn more</span></div>
<div data-ref="card-action-4mU48xvDnk24X24oW0kVv9"><h3><a href="https://github.com/customer-terms/github-generative-ai-services-terms?locale=en-US">GitHub Generative AI Services Terms</a></h3><p>If you license Generative AI Services directly from GitHub, then this document applies.<br></p><span>Learn more</span></div>
<div data-ref="card-action-2uRzvCeo8HkYRdufeVOeZw"><h3><a href="https://github.com/customer-terms/github-copilot-product-specific-terms?locale=en-US">GitHub Copilot [Archive]</a></h3><p>If you licensed either Copilot Business or Copilot Enterprise directly from GitHub prior to 5 March 2026, then this document applies.<br></p><span>Learn more</span></div>
</section>
<section><h2>Additional Terms</h2><p>The following documents also apply, depending on what product(s) you purchase.</p>
<div data-ref="card-action-4UVqQxUrCzzFIGBMIje8mJ"><h3><a href="https://github.com/customer-terms/github-data-protection-agreement?locale=en-US">GitHub Data Protection Agreement</a></h3><p>The GitHub DPA applies to the processing of data for GitHub Enterprise Cloud, GitHub Enterprise (Unified), GitHub Teams, and GitHub Copilot.<br></p><span>Learn more</span></div>
<div data-ref="card-action-3hGfdVrML0Jve4lAxLnVZx"><h3><a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement">GitHub General Privacy Statement</a></h3><p>The GitHub General Privacy Statement applies to the personal data that GitHub processes as the “data controller” when you interact with GitHub websites, applications, and services.<br></p><span>Learn more</span></div>
<div data-ref="card-action-4jHbyH1CmB9b0pBcbqJ9uN"><h3><a href="https://github.com/customer-terms/github-online-services-sla?locale=en-US">GitHub Online Services SLA</a></h3><p>The SLA applies to GitHub Enterprise Cloud, including GHEC+EMU and GHEC+DR.<br></p><span>Learn more</span></div>
<div data-ref="card-action-6MkByCAZkbursano3WCd7c"><h3><a href="https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies">GitHub Acceptable Use Policies</a></h3><p>The GitHub AUPs apply to all of GitHub's products to help define what is and is not permitted on the GitHub platform.<br></p><span>Learn more</span></div>
<div data-ref="card-action-07HRNzkNHBDYn0e7jmk1G"><h3><a href="https://github.com/customer-terms/us-public-sector-amendment?locale=en-US">U.S. Public Sector Amendment</a></h3><p>This addendum applies if you are a government entity located in the U.S.<br></p><span>Learn more</span></div>
<div data-ref="card-action-5Rf4dKJn31kDwg76cwGZhi"><h3><a href="https://github.com/customer-terms/education-institution-amendment?locale=en-US">Educational Institution Amendment</a></h3><p>If you license as part of our educational programs, then this amendment applies in addition to the General Terms, the Product Specific Terms and Additional Terms.<br></p><span>Learn more</span></div>
<div data-ref="card-action-56w7g445KeA18Kt0FYNrLO"><h3><a href="https://docs.github.com/site-policy/github-terms/github-terms-for-additional-products-and-features">Additional Products &amp; Features Terms</a></h3><p>The Additional Products &amp; Features terms apply to use of GitHub's additional products and features, such as Actions, Codespaces, and GitHub Advanced Security.<br></p><span>Learn more</span></div>
<div data-ref="card-action-1ByHdS9vxujfRiQIRzeB9X"><h3><a href="https://docs.github.com/enterprise-cloud@latest/support/learning-about-github-support/about-github-premium-support">Premium Support Terms</a></h3><p>The Premium Support Terms apply to customers who use Premium Support.<br></p><span>Learn more</span></div>
<div data-ref="card-action-7DbhV75QW1O2TllgfVaUmo"><h3><a href="https://docs.github.com/site-policy/github-terms/github-pre-release-license-terms">Pre-Release License Terms</a></h3><p>The Pre-Release License Terms apply to customers who use GitHub services that are not yet generally available, such as beta releases and technical previews.<br></p><span>Learn more</span></div>
<div data-ref="card-action-34I3eu7AA4y9J2zGBodMHG"><h3><a href="https://services.github.com/terms-and-conditions/">Professional Services Terms &amp; Conditions</a></h3><p>The Professional Services Terms &amp; Conditions apply to customers who order Professional Services from GitHub.<br></p><span>Learn more</span></div>
</section>
</react-app></main>`

const bundles = { 'zh-CN': zhCN, 'zh-TW': zhTW }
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

describe.each(['zh-CN', 'zh-TW'] as const)('%s 客户条款目录', language => {
  it('翻译实际页面标题、三组说明及全部 16 张协议卡片，保留链接和原始数据', () => {
    window.history.replaceState(null, '', '/customer-terms')
    document.title = 'Customer agreements · GitHub'
    document.body.innerHTML =
      PAGE +
      '<script type="application/json">{"title":"Customer Terms"}</script><div class="markdown-body"><p>Customer Terms</p></div><pre><code>General Terms</code></pre>'
    const entries = Array.from(document.querySelectorAll('main h1, main h2, main h3, main p, main span'), element => ({
      element,
      source: element.textContent
    }))
    const links = Array.from(document.querySelectorAll('main a'), element => element.getAttribute('href'))
    translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
    translator.start()
    expect(document.title).toBe(language === 'zh-CN' ? '客户协议 · GitHub' : '客戶合約 · GitHub')
    expect(document.querySelector('h1')?.textContent).toBe(language === 'zh-CN' ? '客户条款' : '客戶條款')
    expect(document.querySelectorAll('[data-ref^="card-action-"]')).toHaveLength(16)
    for (const { element, source } of entries) expect(element.textContent, source ?? '').not.toBe(source)
    expect(document.querySelector('main')?.textContent).not.toMatch(
      /Customer|Terms|If you |The |applies |from GitHub|Learn more|Cloud|Server/
    )
    expect(document.querySelector('main')?.textContent).toContain('2026 年 3 月 5 日')
    expect(Array.from(document.querySelectorAll('main a'), element => element.getAttribute('href'))).toEqual(links)
    expect(document.querySelector('script')?.textContent).toBe('{"title":"Customer Terms"}')
    expect(document.querySelector('.markdown-body p')?.textContent).toBe('Customer Terms')
    expect(document.querySelector('code')?.textContent).toBe('General Terms')
    expect(document.querySelectorAll('main p br')).toHaveLength(16)
    translator.stop()
    expect(document.title).toBe('Customer agreements · GitHub')
    for (const { element, source } of entries) expect(element.textContent).toBe(source)
  })

  it('页面异步补入的条款卡片和更新说明也会翻译', () => {
    window.history.replaceState(null, '', '/customer-terms')
    document.body.innerHTML = '<main><react-app app-name="landing-pages" initial-path="/customer-terms"></react-app></main>'
    translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
    translator.start()
    document.querySelector('react-app')!.innerHTML =
      '<h2>Additional Terms</h2><div data-ref="card-action-late"><h3><a href="/customer-terms/updates?locale=en-US">Updates to Customer Terms</a></h3><p>The Updates to Customer Terms page lists changes to the Customer Terms.<br></p><span>Learn more</span></div>'
    translator.flush()
    expect(document.querySelector('h2')?.textContent).toBe(language === 'zh-CN' ? '附加条款' : '附加條款')
    expect(document.querySelector('a')?.textContent).toBe(language === 'zh-CN' ? '客户条款更新' : '客戶條款更新')
    expect(document.querySelector('p')?.textContent).toBe(
      language === 'zh-CN' ? '客户条款更新页面列出了客户条款的变更。' : '客戶條款更新頁面列出了客戶條款的變更。'
    )
    expect(document.querySelector('a')?.getAttribute('href')).toBe('/customer-terms/updates?locale=en-US')
  })
})
