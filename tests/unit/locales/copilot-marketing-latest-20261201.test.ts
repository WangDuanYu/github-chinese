import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import cnBusiness from '../../../src/locales/zh-CN/features/copilot-business'
import cnFeatures from '../../../src/locales/zh-CN/features'
import { mergeDictionaries as mergeCN } from '../../../src/locales/zh-CN/helpers'
import { zhCN } from '../../../src/locales/zh-CN'
import twBusiness from '../../../src/locales/zh-TW/features/copilot-business'
import twFeatures from '../../../src/locales/zh-TW/features'
import { mergeDictionaries as mergeTW } from '../../../src/locales/zh-TW/helpers'
import { zhTW } from '../../../src/locales/zh-TW'

const bundles = {
  'zh-CN': zhCN.map(([key, dict]) => [key, key === 'features' ? mergeCN(cnFeatures, cnBusiness) : dict] as const),
  'zh-TW': zhTW.map(([key, dict]) => [key, key === 'features' ? mergeTW(twFeatures, twBusiness) : dict] as const)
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
  document.body.innerHTML = html
  if (title) document.title = title
  translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
  translator.start()
}

describe.each(['zh-CN', 'zh-TW'] as const)('%s Copilot 营销页真实节点回归', language => {
  it('比较表翻译 React 注释拆分的额度说明并保留链接', () => {
    start(
      '/features/copilot/plans#compare',
      '<main><p id="credits">Credits used when interacting with Copilot features. <!-- -->Agent mode, code review, Copilot in the cloud, Copilot CLI, and Copilot app consume GitHub AI Credits. <!-- -->Free plan supports CLI and agent mode. <a href="https://docs.github.com/copilot/concepts/billing/usage-based-billing-for-individuals">Learn more</a></p>' +
        '<p id="flex">Variable additional usage on top of your base. <!-- -->Flex allotments may change over time.</p>' +
        '<p id="models">Agent mode, code review, coding agent, Copilot CLI, and Copilot Chat use AI Credits, with usage varying by model. Model options may vary by feature.</p></main>',
      language
    )
    expect(detectPages(window.location)).toEqual(['common', 'features'])
    expect(document.querySelector('#credits')?.textContent).not.toMatch(/Credits used|consume GitHub|Free plan/)
    expect(document.querySelector('#credits')?.textContent).toContain(
      language === 'zh-CN' ? '免费版支持 CLI 和智能体模式。' : '免費版支援 CLI 和代理模式。'
    )
    expect(document.querySelector('#credits a')?.getAttribute('href')).toBe(
      'https://docs.github.com/copilot/concepts/billing/usage-based-billing-for-individuals'
    )
    expect(document.querySelector('#flex')?.textContent).not.toMatch(/Variable|allotments/)
    expect(document.querySelector('#models')?.textContent).toContain(language === 'zh-CN' ? 'Copilot 聊天' : 'Copilot 聊天')
  })

  it('比较表金额与每月次数翻译，Fusion 型号保持原样', () => {
    start(
      '/features/copilot/plans#compare',
      '<main><p>GitHub Copilot is available on your favorite platforms:</p><p>Limited chat and agent usage</p><span id="price">$15 per month</span><span id="completions">2,000 per month</span><div id="brands"><span>Copilot Fusion Standard</span><span>Copilot Fusion</span><span>Fusion Standard</span><span>Fusion High</span><span>Fusion Max</span><span>Fusion Fast</span><span>Copilot CLI</span></div></main>',
      language
    )
    expect(document.querySelector('p')?.textContent).toContain('GitHub Copilot：')
    expect(document.querySelector('#price')?.textContent).toBe('每月 15 美元')
    expect(document.querySelector('#completions')?.textContent).toBe('每月 2,000')
    expect(Array.from(document.querySelectorAll('#brands span'), node => node.textContent)).toEqual([
      'Copilot Fusion Standard',
      'Copilot Fusion',
      'Fusion Standard',
      'Fusion High',
      'Fusion Max',
      'Fusion Fast',
      'Copilot CLI'
    ])
  })

  it('每位用户每月计费单位翻译，金额与脚注链接保持不变', () => {
    start(
      '/features/copilot/plans#footnote-2',
      '<main><p id="billing"><span id="amount">$19</span> <span id="period">per user per month</span><a href="#footnote-2">2</a></p>' +
        '<div id="dynamic"></div><div class="markdown-body"><p>per user per month</p></div><pre><code>per user per month</code></pre></main>',
      language
    )
    const period = language === 'zh-CN' ? '每位用户每月' : '每位使用者每月'
    expect(document.querySelector('#period')?.textContent).toBe(period)
    expect(document.querySelector('#amount')?.textContent).toBe('$19')
    expect(document.querySelector('#billing a')?.getAttribute('href')).toBe('#footnote-2')
    expect(document.querySelector('#billing a')?.textContent).toBe('2')
    document.querySelector('#dynamic')!.innerHTML = '<span>per user per month</span>'
    translator!.flush()
    expect(document.querySelector('#dynamic')?.textContent).toBe(period)
    expect(document.querySelector('.markdown-body')?.textContent).toBe('per user per month')
    expect(document.querySelector('code')?.textContent).toBe('per user per month')
    translator!.stop()
    expect(document.querySelector('#period')?.textContent).toBe('per user per month')
    expect(document.querySelector('#dynamic')?.textContent).toBe('per user per month')
  })

  it('后插入的脚注与 SAML 链接按独立文本片段翻译', () => {
    start('/features/copilot/plans', '<main><div id="footnotes"></div></main>', language)
    document.querySelector('#footnotes')!.innerHTML =
      '<p id="iap">Users who purchase Copilot Pro, Pro+, or Max through GitHub Mobile in-app purchase (IAP) can’t buy additional AI credits through GitHub Mobile.</p><p id="actions">Runs on GitHub Actions and consumes Actions minutes.</p><p id="saml"><a href="https://docs.github.com/enterprise-cloud@latest/authentication/authenticating-with-saml-single-sign-on/about-authentication-with-saml-single-sign-on">Authentication with SAML single sign-on (SSO)</a> available for organizations using GitHub Enterprise Cloud.</p>'
    translator!.flush()
    expect(document.querySelector('#iap')?.textContent).toContain('(IAP)')
    expect(document.querySelector('#iap')?.textContent).not.toContain('Users who purchase')
    expect(document.querySelector('#actions')?.textContent).toBe(
      language === 'zh-CN' ? '在 GitHub 操作上运行并消耗操作分钟数。' : '在 GitHub 動作上執行並使用動作分鐘數。'
    )
    expect(document.querySelector('#saml a')?.textContent).toContain('(SSO)')
    expect(document.querySelector('#saml')?.textContent).not.toMatch(/available for|Enterprise Cloud/)
  })

  it('商业版标题、首屏、资源与 FAQ 都翻译，产品名保持规范', () => {
    start(
      '/features/copilot/copilot-business',
      '<main><h1>Build what’s next<br>with GitHub Copilot</h1><a id="pricing" href="/features/copilot/plans">View plans &amp; pricing</a><h2>Go beyond one-size-fits-all</h2><p>Choose the model or let Ensemble choose for you.</p><h2>Resources and insights</h2><a id="guide" href="https://docs.github.com/copilot/tutorials/roll-out-at-scale/measure-copilot-impact">Measuring the impact of GitHub Copilot</a><details><summary>Does GitHub use Copilot Business or Enterprise data to train models?</summary><p id="privacy">No. GitHub does not use either Copilot Business or Enterprise data to train its models.</p></details><video title="External video"></video><button aria-label="Pause animation"></button></main>',
      language,
      'GitHub Copilot Business · GitHub'
    )
    expect(document.title).toBe(language === 'zh-CN' ? 'GitHub Copilot 商业版 · GitHub' : 'GitHub Copilot 商務版 · GitHub')
    expect(document.querySelector('h1')?.textContent).not.toMatch(/Build what|with GitHub/)
    expect(document.querySelector('main')?.textContent).not.toMatch(
      /View plans|Go beyond|Resources and|Measuring the impact|Does GitHub use|No\. GitHub/
    )
    expect(document.querySelector('main')?.textContent).toContain('Ensemble')
    expect(document.querySelector('#guide')?.getAttribute('href')).toBe(
      'https://docs.github.com/copilot/tutorials/roll-out-at-scale/measure-copilot-impact'
    )
    expect(document.querySelector('video')?.getAttribute('title')).toBe(language === 'zh-CN' ? '外部视频' : '外部影片')
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe(language === 'zh-CN' ? '暂停动画' : '暫停動畫')
  })

  it('商业版客户引言保留强调节点、人名，用户正文保持原文', () => {
    start(
      '/features/copilot/copilot-business',
      '<main><div data-testid="Testimonial__quoteMark" aria-hidden="true"><span id="opening-quote">“</span></div><blockquote id="quote">With the time savings Copilot unlocks, our <b>developers are empowered</b> to spend more time on the tasks they enjoy most — creative-problem solving, innovative projects and experimentation.”</blockquote><cite>Jasmine Ramos</cite><div class="markdown-body"><p id="user">Resources and insights</p></div></main>',
      language
    )
    expect(document.querySelector('#quote b')?.textContent).toBe(language === 'zh-CN' ? '开发者能够' : '開發者能夠')
    expect(document.querySelector('#quote')?.textContent).not.toMatch(/With the time|to spend more/)
    expect(document.querySelector('#opening-quote')?.textContent).toBe(language === 'zh-CN' ? '“' : '「')
    expect(document.querySelector('#quote')?.textContent).toMatch(language === 'zh-CN' ? /。”$/ : /。」$/)
    expect(document.querySelector('cite')?.textContent).toBe('Jasmine Ramos')
    expect(document.querySelector('#user')?.textContent).toBe('Resources and insights')
  })

  it('Gartner 卡片按中文语序合并注释拆分的标题并保留链接', () => {
    start(
      '/features/copilot/copilot-business',
      '<main><a id="gartner" href="https://www.gartner.com/doc/reprints?id=1-2NEACZCW&amp;ct=260520&amp;st=sb">A Leader in the Gartner® Magic Quadrant for <!-- -->Enterprise AI Coding Agents</a></main>',
      language
    )
    expect(document.querySelector('#gartner')?.textContent).toBe(
      language === 'zh-CN' ? 'Gartner® 企业 AI 编码智能体魔力象限领导者' : 'Gartner® 企業 AI 程式開發代理魔力象限領導者'
    )
    expect(document.querySelector('#gartner')?.getAttribute('href')).toBe(
      'https://www.gartner.com/doc/reprints?id=1-2NEACZCW&ct=260520&st=sb'
    )
  })

  it('空间来源提示、URL 错误与后插入的对话框翻译', () => {
    start(
      '/copilot/spaces/1962257451/1',
      '<main><p id="tip">Spaces work best with specific files added.</p><button id="specific">Add specific files</button><div id="modal"></div></main>',
      language
    )
    document.querySelector('#modal')!.innerHTML =
      '<p>Paste the URLs of the GitHub content you want to add. You can include issues and pull requests.</p><span id="notfound">Resource not found</span><p id="failed">Failed to save URL(s)</p>'
    translator!.flush()
    expect(document.querySelector('#tip')?.textContent).not.toContain('Spaces work best')
    expect(document.querySelector('#specific')?.textContent).toBe(language === 'zh-CN' ? '添加具体文件' : '新增特定檔案')
    expect(document.querySelector('#modal')?.textContent).not.toMatch(/Paste the URLs|Resource not found|Failed to save/)
  })
})
