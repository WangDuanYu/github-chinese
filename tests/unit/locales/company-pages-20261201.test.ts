import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import cn from '../../../src/locales/zh-CN/common/company-pages'
import { zhCN } from '../../../src/locales/zh-CN/index'
import tw from '../../../src/locales/zh-TW/common/company-pages'
import { zhTW } from '../../../src/locales/zh-TW/index'

const dictionaries = { 'zh-CN': cn, 'zh-TW': tw } as const
type Language = keyof typeof dictionaries

function matcherFor(language: Language) {
  return createMatcher([...(language === 'zh-CN' ? zhCN : zhTW), ['common', dictionaries[language]]])
}

describe('团队版和公司介绍页词条', () => {
  it('简繁体结构一致', () => {
    expect(Object.keys(cn.static)).toEqual(Object.keys(tw.static))
    expect(Object.keys(cn.contextual[0]![1])).toEqual(Object.keys(tw.contextual[0]![1]))
    expect(cn.contextual[0]![0]).toBe(tw.contextual[0]![0])
    expect(cn.ignore).toEqual(tw.ignore)
  })

  it.each(['zh-CN', 'zh-TW'] as const)('完整句、FAQ 和无障碍文案均可匹配：%s', language => {
    const matcher = matcherFor(language)
    for (const [source, translation] of Object.entries(dictionaries[language].static)) {
      expect(matcher.translate(source, ['common']), source).toBe(translation)
    }
  })

  it.each(['zh-CN', 'zh-TW'] as const)('短营销词和公司名不加入全局精确词条：%s', language => {
    const matcher = createMatcher([['common', dictionaries[language]]])
    for (const source of ['Plans', 'Press', 'Leadership', 'USD', 'developers', '180M+', 'GitHub', 'Dependabot', 'Octoverse', 'Fidelity']) {
      expect(matcher.translate(source, ['common', 'repository'])).toBeUndefined()
    }
    expect(matcher.contextual('Plans', ['common', 'repository'])).toEqual([['main.font-mktg', language === 'zh-CN' ? '计划' : '方案']])
  })
})

describe('团队版和公司介绍页实际 DOM', () => {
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

  function start(path: string, html: string, language: Language): void {
    window.history.replaceState(null, '', '/' + path)
    document.body.innerHTML = html
    expect(detectPages(window.location)).toEqual(['common'])
    translator = createTranslator({ matcher: matcherFor(language), host: window, timeLang: language === 'zh-TW' ? 'zh-TW' : 'zh-Hans' })
    translator.start()
  }

  it.each([
    [
      'zh-CN',
      'team',
      'GitHub for teams · Build like the best teams on the planet · GitHub',
      'GitHub 团队版 · 像世界顶尖团队一样构建 · GitHub'
    ],
    [
      'zh-TW',
      'team',
      'GitHub for teams · Build like the best teams on the planet · GitHub',
      'GitHub 團隊版 · 像全球頂尖團隊一樣打造軟體 · GitHub'
    ],
    ['zh-CN', 'why-github', 'GitHub · Why Choose GitHub? · GitHub', 'GitHub · 为什么选择 GitHub？ · GitHub'],
    ['zh-TW', 'why-github', 'GitHub · Why Choose GitHub? · GitHub', 'GitHub · 為什麼選擇 GitHub？ · GitHub'],
    ['zh-CN', 'about', 'About GitHub · GitHub', '关于 GitHub · GitHub'],
    ['zh-TW', 'about', 'About GitHub · GitHub', '關於 GitHub · GitHub'],
    ['zh-CN', 'partners', 'GitHub Partner Program · GitHub', 'GitHub 合作伙伴计划 · GitHub'],
    ['zh-TW', 'partners', 'GitHub Partner Program · GitHub', 'GitHub 合作夥伴計畫 · GitHub']
  ] as const)('实际标签页标题：%s / %s', (language, path, title, expected) => {
    document.title = title
    start(path, '<main class="font-mktg"></main>', language)
    expect(document.title).toBe(expected)
    translator!.stop()
    expect(document.title).toBe(title)
  })

  it.each(['zh-CN', 'zh-TW'] as const)('团队页的分段功能句和按钮无障碍名称：%s', language => {
    start(
      'team',
      '<main class="font-mktg"><p id="workflow"><span>Streamline your CI/CD:</span> Build, test, and deploy projects on any OS, language, or cloud.</p>' +
        '<p id="actions"><span>Choose from thousands of actions:</span> Find community-built GitHub Actions workflows on GitHub Marketplace, or build your own.</p>' +
        '<p id="events"><span>Respond to GitHub events:</span> Trigger workflows based on GitHub events, including push, issue creation, new releases, and more.</p>' +
        '<a id="marketplace" href="https://github.com/marketplace?type=actions" aria-label="Navigate to the GitHub marketplace, where type is actions">Explore the marketplace</a></main>',
      language
    )
    expect(document.querySelector('#workflow span')?.textContent).toBe(language === 'zh-CN' ? '简化 CI/CD：' : '簡化 CI/CD：')
    expect(document.querySelector('#workflow')?.textContent).not.toContain('Build, test')
    expect(document.querySelector('#actions')?.textContent).toContain(language === 'zh-CN' ? 'GitHub 操作工作流' : 'GitHub 動作工作流程')
    expect(document.querySelector('#events')?.textContent).not.toMatch(/Respond to|Trigger workflows/)
    expect(document.querySelector('#marketplace')?.getAttribute('aria-label')).toBe(
      language === 'zh-CN' ? '前往 GitHub 市场的操作分类' : '前往 GitHub 市集的動作分類'
    )
    expect(document.querySelector('#marketplace')?.getAttribute('href')).toBe('https://github.com/marketplace?type=actions')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('营销统计和定价短词只在营销正文生效：%s', language => {
    start(
      'team',
      '<main class="font-mktg"><p id="metric">180M+<!-- --> <span>developers</span></p><h2 id="plans">Plans</h2>' +
        '<p id="price"><span><span>$</span><span>4</span><span>USD</span></span><span>per user / month</span></p>' +
        '<h3>What\'s included</h3></main><aside><p id="outside">Plans</p><p id="outside-metric">180M+</p></aside>',
      language
    )
    expect(document.querySelector('#metric')?.textContent?.replace(/\s+/g, '')).toBe(
      language === 'zh-CN' ? '超过1亿8000万位开发者' : '超過1億8000萬名開發者'
    )
    expect(document.querySelector('#plans')?.textContent).toBe(language === 'zh-CN' ? '计划' : '方案')
    expect(document.querySelector('#price')?.textContent).toContain(language === 'zh-CN' ? '美元每位用户每月' : '美元每位使用者每月')
    expect(document.querySelector('#outside')?.textContent).toBe('Plans')
    expect(document.querySelector('#outside-metric')?.textContent).toBe('180M+')
    translator!.stop()
    expect(document.querySelector('#metric')?.innerHTML).toBe('180M+<!-- --> <span>developers</span>')
    expect(document.querySelector('#price')?.textContent).toBe('$4USDper user / month')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('团队页 FAQ 在折叠内容中翻译并保留产品名：%s', language => {
    start(
      'team',
      '<main class="font-mktg"><details><summary>What’s the difference between GitHub Free and GitHub Team?</summary><p>GitHub Team includes everything in GitHub Free, plus advanced collaboration features like protected branches, code owners, GitHub Codespaces, more GitHub Actions minutes, and additional GitHub Packages storage.</p></details></main>',
      language
    )
    expect(document.querySelector('summary')?.textContent).toBe(
      language === 'zh-CN' ? 'GitHub 免费版与 GitHub 团队版有什么区别？' : 'GitHub 免費版與 GitHub 團隊版有何不同？'
    )
    expect(document.querySelector('details p')?.textContent).toContain(
      language === 'zh-CN' ? '更多 GitHub 操作分钟数' : '更多 GitHub 動作分鐘數'
    )
    expect(document.querySelector('details')?.hasAttribute('open')).toBe(false)
  })

  it.each(['zh-CN', 'zh-TW'] as const)('关于页正文和动态资源卡片翻译，Octoverse 与链接不变：%s', language => {
    start(
      'about',
      '<main class="font-mktg"><h1>Let\'s build from here</h1><a href="https://octoverse.github.com/">Octoverse</a><section id="resources"></section></main>',
      language
    )
    document.querySelector('#resources')!.innerHTML =
      '<h3><a href="https://github.com/logos?locale=en-US">Brand assets</a></h3><p>Want to use Mona the octocat? Looking for the right way to display the GitHub logo for your latest project? Download the assets and see how and where to use them.</p>'
    translator!.flush()
    expect(document.querySelector('h1')?.textContent).toBe(language === 'zh-CN' ? '从这里开始构建' : '從這裡開始打造')
    expect(document.querySelector('main > a')?.textContent).toBe('Octoverse')
    expect(document.querySelector('#resources h3')?.textContent).toBe('品牌素材')
    expect(document.querySelector('#resources p')?.textContent).toContain('Mona')
    expect(document.querySelector('#resources p')?.textContent).not.toContain('Looking for')
    expect(document.querySelector('#resources a')?.getAttribute('href')).toBe('https://github.com/logos?locale=en-US')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('合作伙伴标题、视频提示与客户引言翻译，人名和用户内容保留：%s', language => {
    const quote =
      '<figure class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><blockquote><span>GitHub’s partner program gave us resources to reach new markets and build stronger solutions.</span> Their AI leadership transformed how we build software. Being named Partner of the Year is a testament to this collaboration—and we’re just getting started.</blockquote><figcaption>Marcel de Vries<span>Global Managing Director &amp; CTO at Xebia</span><span>AI-powered</span></figcaption></figure>'
    start(
      'partners',
      '<main class="font-mktg"><h1>Building stronger solutions together</h1>' +
        '<button aria-label="Play video. Thumbnail description: GitHub Partners">Play video</button>' +
        '<react-app initial-path="/partners">' +
        quote +
        '</react-app>' +
        '<pre><code>Building stronger solutions together</code></pre><article class="markdown-body"><p>GitHub Partner Program</p></article></main>',
      language
    )
    expect(document.querySelector('h1')?.textContent).toBe(language === 'zh-CN' ? '携手打造更强大的解决方案' : '攜手打造更強大的解決方案')
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe(
      language === 'zh-CN' ? '播放视频。缩略图说明：GitHub 合作伙伴' : '播放影片。縮圖說明：GitHub 合作夥伴'
    )
    expect(document.querySelector('blockquote')?.textContent).not.toMatch(/GitHub’s partner|Their AI|Being named/)
    expect(document.querySelector('figcaption')?.textContent).toContain('Marcel de Vries')
    expect(document.querySelector('figcaption')?.textContent).toContain('Xebia')
    expect(document.querySelector('code')?.textContent).toBe('Building stronger solutions together')
    expect(document.querySelector('article')?.textContent).toBe('GitHub Partner Program')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('证言保护不影响其他营销页面既有翻译：%s', language => {
    start(
      'about',
      '<main class="font-mktg"><react-app initial-path="/security"><figure class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><p>AI-powered</p></figure></react-app></main>',
      language
    )
    expect(document.querySelector('figure p')?.textContent).toBe(language === 'zh-CN' ? 'AI 驱动' : 'AI 驅動')
  })
})
