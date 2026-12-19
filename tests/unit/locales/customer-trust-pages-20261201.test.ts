import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { mergeDictionaries } from '../../../src/locales/zh-CN/helpers'
import cnCommon from '../../../src/locales/zh-CN/common'
import cnPages from '../../../src/locales/zh-CN/common/customer-trust-pages'
import { zhCN } from '../../../src/locales/zh-CN'
import twCommon from '../../../src/locales/zh-TW/common'
import twPages from '../../../src/locales/zh-TW/common/customer-trust-pages'
import { zhTW } from '../../../src/locales/zh-TW'

const bundles = {
  'zh-CN': zhCN.map(([key, dict]) => [key, key === 'common' ? mergeDictionaries(cnCommon, cnPages) : dict] as const),
  'zh-TW': zhTW.map(([key, dict]) => [key, key === 'common' ? mergeDictionaries(twCommon, twPages) : dict] as const)
}
type Language = keyof typeof bundles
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
function start(path: string, html: string, language: Language, title?: string): void {
  window.history.replaceState(null, '', path)
  if (title) document.title = title
  document.body.innerHTML = html
  translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
  translator.start()
}

// Retain the actual React comment boundaries, not a flattened paragraph.
const STANDARD_FAQ =
  '<p id="standard">GitHub follows <!-- -->Microsoft\'s Responsible AI Standard<!-- --> in designing, building, and testing its AI systems in our products. The Microsoft RAI Standard has six principles–accountability, transparency, fairness, reliability &amp; safety, privacy &amp; security, and inclusiveness–that product teams consider in order to responsibly develop and deploy generative AI systems. These principles align with our commitment to develop safe, secure, and trustworthy AI systems. Furthermore, the implementation of these six principles align with the <!-- -->National Institute for Standards and Technology (NIST) AI Risk Management Framework (RMF)<!-- --> – govern, map, measure, and manage.</p>'
const REPORT_FAQ =
  '<p id="report">You can learn more by reading the <!-- -->Responsible AI Transparency Report<!-- -->. The report includes a case study on how GitHub mapped and managed key risks and measured the effectiveness of GitHub Copilot and Copilot Chat on developer productivity.</p>'

describe.each(['zh-CN', 'zh-TW'] as const)('%s 客户案例与信任中心完整页面', language => {
  it('信任中心标题、首屏、产品介绍和无障碍标签翻译', () => {
    start(
      '/trust-center',
      '<main><span>GitHub Trust Center</span><h1>Trust at GitHub</h1><p>Develop, scale, and innovate securely with GitHub.</p><h3>GitHub Enterprise Cloud FAQ</h3><p>A scalable and secure cloud-based unified software development platform that meets the demands of the world’s leading organizations.</p><button id="play" aria-label="Play video. Thumbnail description: No description available"></button></main>',
      language,
      'GitHub Trust Center'
    )
    expect(document.title).toBe('GitHub 信任中心')
    expect(document.querySelector('main')?.textContent).not.toMatch(/Trust at|Develop, scale|Enterprise Cloud|scalable and secure/)
    expect(document.querySelector('#play')?.getAttribute('aria-label')).toBe(
      language === 'zh-CN' ? '播放视频。缩略图描述：暂无描述' : '播放影片。縮圖描述：尚無描述'
    )
  })

  it('完整的负责任AI标准FAQ跨五个React文本节点翻译', () => {
    start(
      '/trust-center',
      '<main><details><summary>What standard does GitHub follow for AI?</summary>' + STANDARD_FAQ + '</details></main>',
      language
    )
    const content = document.querySelector('#standard')?.textContent
    expect(content).not.toMatch(/GitHub follows|in designing|Furthermore|National Institute|govern, map/)
    expect(content).toContain('Microsoft')
    expect(content).toContain('(NIST)')
    expect(content).toContain('(RMF)')
    expect(document.querySelector('#standard')?.childNodes).toHaveLength(9)
    translator!.stop()
    expect(document.querySelector('#standard')?.textContent).toContain('in designing, building, and testing')
  })

  it('透明度报告片段和后插入的长隐私FAQ也翻译', () => {
    start('/trust-center', '<main>' + REPORT_FAQ + '<div id="privacy"></div></main>', language)
    expect(document.querySelector('#report')?.textContent).not.toMatch(/You can learn|Transparency Report|The report includes/)
    document.querySelector('#privacy')!.innerHTML =
      "<h4>What are GitHub's privacy principles?</h4><p>At the heart of our work is a deep respect for your privacy, guiding the decisions we make. We prioritize your trust, control, and the context of your data to ensure your rights are always protected. GitHub has four privacy principles:</p><ul><li>Privacy Protects People.</li><li>Privacy requires Trust, Control, and Transparency.</li><li>Privacy is Contextual.</li><li>Privacy is the Expectation.</li></ul><h4>How does GitHub handle data in different contexts?</h4><p>GitHub processes information based on its context, respecting local privacy laws and advocating for your privacy rights.</p>"
    translator!.flush()
    expect(document.querySelector('#privacy')?.textContent).not.toMatch(/privacy|Privacy|At the heart|GitHub processes/)
    expect(document.querySelectorAll('#privacy li')).toHaveLength(4)
    expect(document.querySelector('#privacy')?.textContent).toContain(
      language === 'zh-CN' ? 'GitHub 有四项隐私原则：' : 'GitHub 有四項隱私原則：'
    )
  })

  it('客户卡片标题、摘要和阅读链接翻译且公司名与链接不变', () => {
    start(
      '/customer-stories',
      '<main class="font-mktg"><div class="customer-stories-home-subnav"></div><h1>Meet the companies who build with GitHub</h1><article><a id="card" href="/customer-stories/3m"><span class="sr-only">Read story: 3M</span><h3>3M</h3><p>3M transforms its software toolchain to bring cutting-edge science to customers, faster.</p></a></article><h3>Duolingo empowers its engineers to be force multipliers for expertise with GitHub Copilot.</h3><p>Inconsistent standards and workflows limited developer mobility and efficiency, limiting Duolingo’s ability to expand its content and deliver on its core mission.</p></main>',
      language,
      'Customer stories · GitHub'
    )
    expect(document.title).toBe(language === 'zh-CN' ? '客户案例 · GitHub' : '客戶案例 · GitHub')
    expect(document.querySelector('#card h3')?.textContent).toBe('3M')
    expect(document.querySelector('#card')?.getAttribute('href')).toBe('/customer-stories/3m')
    expect(document.querySelector('#card span')?.textContent).toBe(language === 'zh-CN' ? '阅读案例：3M' : '閱讀案例：3M')
    expect(document.querySelector('main')?.textContent).not.toMatch(/Meet the companies|transforms its|empowers its|Inconsistent standards/)
  })

  it('规模、数字和美元只在对应营销组件中翻译', () => {
    start(
      '/customer-stories',
      '<main class="font-mktg"><div class="customer-stories-home-subnav"></div><action-menu><button><span id="size">Size</span></button><a href="/customer-stories/enterprise?size=Startup#browse">Startup</a><a href="/customer-stories/enterprise?size=Growth#browse">Growth</a></action-menu><span id="count" class="customer-story__fact-highlight">225M+</span><span id="time" class="customer-story__fact-highlight">1m</span><b id="price">$21 USD</b><span data-target="testimonials-carousel.currentAnnounce">1 of 4</span></main><div id="outside"><span>Size</span><span>225M+</span><span>1m</span><span>1 of 4</span></div>',
      language
    )
    expect(document.querySelector('#size')?.textContent).toBe(language === 'zh-CN' ? '规模' : '規模')
    expect(document.querySelector('#count')?.textContent).toBe(language === 'zh-CN' ? '2 亿 2500 万+' : '2 億 2500 萬+')
    expect(document.querySelector('#time')?.textContent).toBe(language === 'zh-CN' ? '1 分钟' : '1 分鐘')
    expect(document.querySelector('#price')?.textContent).toBe('21 美元')
    expect(Array.from(document.querySelectorAll('#outside span'), el => el.textContent)).toEqual(['Size', '225M+', '1m', '1 of 4'])
    const announce = document.querySelector('[data-target="testimonials-carousel.currentAnnounce"]')!
    announce.textContent = '2 of 4'
    translator!.flush()
    expect(announce.textContent).toBe(language === 'zh-CN' ? '第 2 条 共 4 条' : '第 2 則 共 4 則')
  })

  it('证言、岗位和轮播按钮翻译，人名及用户正文保持原文', () => {
    start(
      '/customer-stories',
      '<main class="font-mktg"><testimonials-carousel><span id="quote">At Uber, we continuously strive to improve our developer experience. We migrated code hosting and review to GitHub and are adopting GitHub Copilot to boost overall developer productivity.</span><strong>Ali-Reza Adl-Tabatabai</strong><p id="role">Senior Director of Engineering @ Uber</p><button aria-label="View next testimonial"></button></testimonials-carousel><div class="markdown-body"><p id="user">All stories</p></div></main>',
      language
    )
    expect(document.querySelector('#quote')?.textContent).not.toContain('At Uber, we continuously')
    expect(document.querySelector('strong')?.textContent).toBe('Ali-Reza Adl-Tabatabai')
    expect(document.querySelector('#role')?.textContent).toBe(language === 'zh-CN' ? 'Uber 高级工程总监' : 'Uber 資深工程總監')
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe(language === 'zh-CN' ? '查看下一条评价' : '檢視下一則評價')
    expect(document.querySelector('#user')?.textContent).toBe('All stories')
  })
})
