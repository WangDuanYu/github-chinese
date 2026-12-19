import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import cnPages from '../../../src/locales/zh-CN/common/community-pages'
import twPages from '../../../src/locales/zh-TW/common/community-pages'

const bundles = {
  'zh-CN': [['common', cnPages]] as LocaleBundle,
  'zh-TW': [['common', twPages]] as LocaleBundle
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
  document.body.className = ''
  document.title = originalTitle
  window.history.replaceState(null, '', originalHref)
})

function start(path: string, html: string, language: Language, title?: string, bodyClass = ''): void {
  translator?.stop()
  translator = undefined
  window.history.replaceState(null, '', path)
  if (title) document.title = title
  document.body.innerHTML = html
  document.body.className = bodyClass
  translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
  translator.start()
}

describe.each([
  { language: 'zh-CN' as const, featured: '精选故事', focus: '重点领域', inclusive: '包容性语言', faq: '常见问题', sitemap: '网站地图' },
  { language: 'zh-TW' as const, featured: '精選故事', focus: '重點領域', inclusive: '包容性語言', faq: '常見問題', sitemap: '網站地圖' }
])('$language GitHub 社区与公司介绍页面', locale => {
  it('翻译 ReadME Project 页面并将标题词条限定在该页面', () => {
    const title = 'The ReadME Project · Meet the people behind the projects you love · GitHub'
    start(
      '/readme',
      '<main><h1>The ReadME Project</h1><h2 id="featured">Featured stories</h2><a href="/readme">Coding accessibility: Software by the blind, for the blind</a></main><p id="outside">Featured stories</p>',
      locale.language,
      title,
      'readme-project'
    )
    expect(document.title).toBe(
      locale.language === 'zh-CN' ? 'The ReadME Project · 认识你喜爱的项目背后的开发者 · GitHub' : 'The ReadME Project · 認識你喜愛的專案背後的開發者 · GitHub'
    )
    expect(document.querySelector('#featured')?.textContent).toBe(locale.featured)
    expect(document.querySelector('main a')?.textContent).toBe(
      locale.language === 'zh-CN' ? '无障碍编程：盲人开发、服务盲人的软件' : '無障礙程式設計：盲人開發、服務盲人的軟體'
    )
    expect(document.querySelector('main a')?.getAttribute('href')).toBe('/readme')
    expect(document.querySelector('#outside')?.textContent).toBe('Featured stories')
  })

  it('翻译 Social Impact 与 Diversity 页面正文且不影响页面外的同词', () => {
    start(
      '/social-impact',
      '<main><react-app app-name="landing-pages" initial-path="/social-impact"><div><h1>GitHub Social Impact</h1><h2 id="focus">Focus Areas</h2></div></react-app></main><p id="outside">Focus Areas</p>',
      locale.language,
      'GitHub Social Impact | The Social Impact team uses GitHub’s product, brand and employees to empower nonprofits and the greater social sector to make a positive & lasting contribution to the world. · GitHub'
    )
    expect(document.title).toContain(locale.language === 'zh-CN' ? 'GitHub 社会影响力' : 'GitHub 社會影響力')
    expect(document.querySelector('h1')?.textContent).toBe(locale.language === 'zh-CN' ? 'GitHub 社会影响力' : 'GitHub 社會影響力')
    expect(document.querySelector('#focus')?.textContent).toBe(locale.focus)
    expect(document.querySelector('#outside')?.textContent).toBe('Focus Areas')

    start(
      '/about/diversity',
      '<main><react-app app-name="landing-pages" initial-path="/about/diversity"><div><h1>Diversity, inclusion &amp; belonging</h1><h2 id="inclusive">Inclusive language</h2></div></react-app></main><p id="outside">Inclusive language</p>',
      locale.language,
      'Global Diversity, Inclusion, and Belonging at GitHub · GitHub'
    )
    expect(document.title).toBe(locale.language === 'zh-CN' ? 'GitHub 的全球多元化、包容与归属感 · GitHub' : 'GitHub 的全球多元化、包容與歸屬感 · GitHub')
    expect(document.querySelector('h1')?.textContent).toBe(locale.language === 'zh-CN' ? '多元化、包容与归属感' : '多元化、包容與歸屬感')
    expect(document.querySelector('#inclusive')?.textContent).toBe(locale.inclusive)
    expect(document.querySelector('#outside')?.textContent).toBe('Inclusive language')
  })

  it('翻译 FAQ 与网站地图正文并保留站内链接', () => {
    start(
      '/frequently-asked-questions',
      '<main><react-app app-name="landing-pages" initial-path="/frequently-asked-questions"><div><h1>Frequently Asked Questions</h1><a href="/contact">Contact us</a></div></react-app></main>',
      locale.language,
      'GitHub’s Frequently Asked Questions · GitHub'
    )
    expect(document.title).toBe(locale.language === 'zh-CN' ? 'GitHub 常见问题 · GitHub' : 'GitHub 常見問題 · GitHub')
    expect(document.querySelector('h1')?.textContent).toBe(locale.faq)
    expect(document.querySelector('main a')?.textContent).toBe(locale.language === 'zh-CN' ? '联系我们' : '聯絡我們')
    expect(document.querySelector('main a')?.getAttribute('href')).toBe('/contact')

    start(
      '/sitemap',
      '<main><div class="container-xl p-responsive tmp-py-6"><h1>Sitemap</h1><a id="platform" href="/platform">GitHub Platform</a></div></main>',
      locale.language,
      'GitHub Sitemap · GitHub'
    )
    expect(document.querySelector('h1')?.textContent).toBe(locale.sitemap)
    expect(document.querySelector('#platform')?.textContent).toBe(locale.language === 'zh-CN' ? 'GitHub 平台' : 'GitHub 平臺')
    expect(document.querySelector('#platform')?.getAttribute('href')).toBe('/platform')
  })
})

describe.each([
  { language: 'zh-CN' as const, date1: '2026 年 5 月 1 日', date2: '2026 年 4 月 15 日', date3: '2026 年 6 月 26 日', month: '2026 年 4 月', philanthropy: '慈善事业', faq: '常见问题' },
  { language: 'zh-TW' as const, date1: '2026 年 5 月 1 日', date2: '2026 年 4 月 15 日', date3: '2026 年 6 月 26 日', month: '2026 年 4 月', philanthropy: '慈善事業', faq: '常見問題' }
])('$language 社区页面遗漏词条', locale => {
  it('翻译 Social Impact 页面日期与 Diversity 页面栏目名', () => {
    start(
      '/social-impact',
      '<main><react-app app-name="landing-pages" initial-path="/social-impact"><div><span id="date1">1 May 2026</span><span id="date2">15 April 2026</span><span id="date3">26 June 2026</span><span id="month">April 2026</span></div></react-app></main>',
      locale.language
    )
    expect(document.querySelector('#date1')?.textContent).toBe(locale.date1)
    expect(document.querySelector('#date2')?.textContent).toBe(locale.date2)
    expect(document.querySelector('#date3')?.textContent).toBe(locale.date3)
    expect(document.querySelector('#month')?.textContent).toBe(locale.month)

    start(
      '/about/diversity',
      '<main><react-app app-name="landing-pages" initial-path="/about/diversity"><div><h2 id="philanthropy">Philanthropy</h2></div></react-app></main>',
      locale.language
    )
    expect(document.querySelector('#philanthropy')?.textContent).toBe(locale.philanthropy)
  })

  it('翻译 FAQ 页大小写不同的栏目标题', () => {
    start(
      '/frequently-asked-questions',
      '<main><react-app app-name="landing-pages" initial-path="/frequently-asked-questions"><div><h2 id="faq">Frequently asked questions</h2></div></react-app></main>',
      locale.language
    )
    expect(document.querySelector('#faq')?.textContent).toBe(locale.faq)
  })
})
