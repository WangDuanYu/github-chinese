import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import cn from '../../../src/locales/zh-CN/common/marketing-quotes-followup'
import { zhCN } from '../../../src/locales/zh-CN'
import tw from '../../../src/locales/zh-TW/common/marketing-quotes-followup'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

type Language = 'zh-CN' | 'zh-TW'
const quoteCases = [
  {
    path: '/features/codespaces',
    person: 'Clint Chester',
    brand: 'Synergy',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>What used to be a 15-step process is just one step: open Codespaces and you’re off and running.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Clint Chester</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Developer Lead, Synergy</span></figcaption></figure>',
    cn: '过去需要 15 个步骤的流程，如今只需一步：打开代码空间，即可开始工作。',
    tw: '過去需要 15 個步驟的流程，如今只需一步：開啟程式碼空間，即可開始工作。',
    roleCN: 'Synergy 开发负责人',
    roleTW: 'Synergy 開發負責人'
  },
  {
    path: '/features/actions',
    person: 'Ralf Gommers',
    brand: 'SciPy',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span><b>Actions is an exciting development and unlocks so much potential beyond CI/CD.</b> It promises to streamline our workflows for a variety of tasks, from deploying our websites to querying the GitHub API for custom status reports to standard CI builds.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Ralf Gommers</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">SciPy maintainer</span></figcaption></figure>',
    cn: 'GitHub 操作是一项令人振奋的进展，释放了远超 CI/CD 的巨大潜力。它有望简化我们处理各种任务的工作流，从部署网站、查询 GitHub API 以生成自定义状态报告，到执行标准 CI 构建。',
    tw: 'GitHub 動作是一項令人振奮的進展，釋放了遠超 CI/CD 的巨大潛力。它可望簡化我們處理各種工作的工作流程，從部署網站、查詢 GitHub API 以產生自訂狀態報告，到執行標準 CI 建置。',
    roleCN: 'SciPy 维护者',
    roleTW: 'SciPy 維護者'
  },
  {
    path: '/team',
    person: 'Lee Adkins',
    brand: 'Peak Money',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>As a team, we’re way more confident that we’re in tune. We can all see our work, feedback, and roadmap going through GitHub.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Lee Adkins</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Head of Engineering Peak Money</span></figcaption></figure>',
    cn: '作为一个团队，我们更加确信大家步调一致。通过 GitHub，所有人都能看到我们的工作、反馈和路线图。',
    tw: '身為團隊，我們更加確信大家步調一致。透過 GitHub，所有人都能看到我們的工作、回饋與路線圖。',
    roleCN: 'Peak Money 工程负责人',
    roleTW: 'Peak Money 工程負責人'
  },
  {
    path: '/solutions/industry/nonprofits',
    person: 'Seema Iyer',
    brand: 'USA for UNCHR',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>GitHub provides us with a platform to amplify the critical needs of forcibly displaced persons and attract support from donors, volunteers, and partners, while also tapping into skills and resources of an incredible developer community.\n</span></blockquote></div><figcaption><span data-testid="EyebrowText">Seema Iyer</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">USA for UNCHR</span></figcaption></figure>',
    cn: 'GitHub 为我们提供了一个平台，让更多人了解被迫流离失所者的迫切需求，吸引捐助者、志愿者和合作伙伴的支持，同时利用优秀开发者社区的技能与资源。',
    tw: 'GitHub 為我們提供了一個平台，讓更多人了解被迫流離失所者的迫切需求，吸引捐助者、志工與合作夥伴的支持，同時運用優秀開發者社群的技能與資源。',
    roleCN: '联合国难民署美国协会 USA for UNHCR',
    roleTW: '聯合國難民署美國協會 USA for UNHCR'
  },
  {
    path: '/solutions/industry/healthcare',
    person: 'David Terol',
    brand: 'Philips',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>Healthcare organizations want a service that provides a world-class experience for patients and improves people’s lives. GitHub helps us meet and exceed those expectations.</span></blockquote></div><figcaption><span data-testid="EyebrowText">David Terol</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Program director at the Philips Software Center of Excellence</span></figcaption></figure>',
    cn: '医疗机构希望提供能为患者带来世界一流体验、改善人们生活的服务。GitHub 帮助我们满足并超越这些期望。',
    tw: '醫療機構希望提供能為患者帶來世界一流體驗、改善人們生活的服務。GitHub 協助我們滿足並超越這些期望。',
    roleCN: 'Philips 软件卓越中心项目总监',
    roleTW: 'Philips 軟體卓越中心專案總監'
  },
  {
    path: '/solutions/industry/financial-services',
    person: 'David Heitzinger',
    brand: 'Raiffeisen Bank',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>We used to have other tools as well, but GitHub offers us with an all-in-one solution that provides developers a single source of truth for security notifications and code management.</span></blockquote></div><figcaption><span data-testid="EyebrowText">David Heitzinger</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Head of Agile Engineering Support // Raiffeisen Bank</span></figcaption></figure>',
    cn: '我们过去也使用其他工具，但 GitHub 提供的一体化解决方案，让开发者能够在同一处获取权威的安全通知和代码管理信息。',
    tw: '我們過去也使用其他工具，但 GitHub 提供的一體化解決方案，讓開發者能夠在同一處取得具權威性的安全性通知與程式碼管理資訊。',
    roleCN: 'Raiffeisen Bank 敏捷工程支持负责人',
    roleTW: 'Raiffeisen Bank 敏捷工程支援負責人'
  },
  {
    path: '/solutions/industry/manufacturing',
    person: 'Tina Beamer',
    brand: '3M',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>You don’t have to go out to a separate project management tool. You don’t have to go to a spreadsheet, or a Microsoft project, or into Jira. It’s all on GitHub. It’s made us more productive.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Tina Beamer</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">3M IT manager of operations and quality</span></figcaption></figure>',
    cn: '无需另外打开项目管理工具，也无需切换到电子表格、Microsoft Project 或 Jira。一切都在 GitHub 上完成，让我们的工作效率更高。',
    tw: '無須另外開啟專案管理工具，也無須切換到試算表、Microsoft Project 或 Jira。一切都在 GitHub 上完成，讓我們的工作更有效率。',
    roleCN: '3M 运营与质量 IT 经理',
    roleTW: '3M 營運與品質 IT 經理'
  },
  {
    path: '/solutions/industry/government',
    person: 'Shamal Siwan',
    brand: 'California Department of Technology',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>We reduced our deployment time significantly. To deliver quickly, using GitHub and Azure DevOps for our DevSecOps process, CI/CD, infrastructure, code, and automation was the key.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Shamal Siwan</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Lead DevOps Engineer/Solutions Architect  //  California Department of Technology</span></figcaption></figure>',
    cn: '我们大幅缩短了部署时间。将 GitHub 和 Azure DevOps 用于 DevSecOps 流程、CI/CD、基础设施、代码和自动化，是实现快速交付的关键。',
    tw: '我們大幅縮短了部署時間。將 GitHub 與 Azure DevOps 用於 DevSecOps 流程、CI/CD、基礎架構、程式碼與自動化，是實現快速交付的關鍵。',
    roleCN: 'California Department of Technology 首席 DevOps 工程师／解决方案架构师',
    roleTW: 'California Department of Technology 首席 DevOps 工程師／解決方案架構師'
  },
  {
    path: '/why-github',
    person: 'Luigi Ungaro',
    brand: 'Amplifon',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span>Between Copilot, Codespaces, Issues, Actions, and Dependabot, GitHub is at the center of our development universe. It has enabled us to increase the velocity of our development and has shortened our time-to-market.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Luigi Ungaro</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Global Engine developer lead, Amplifon</span></figcaption></figure>',
    cn: '从 Copilot、代码空间、议题、操作到 Dependabot，GitHub 是我们整个开发体系的核心。它加快了我们的开发速度，缩短了产品上市时间。',
    tw: '從 Copilot、程式碼空間、議題、動作到 Dependabot，GitHub 是我們整個開發體系的核心。它加快了我們的開發速度，縮短了產品上市時間。',
    roleCN: 'Amplifon Global Engine 开发负责人',
    roleTW: 'Amplifon Global Engine 開發負責人'
  },
  {
    path: '/partners',
    person: 'Marcel de Vries',
    brand: 'Xebia',
    html: '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><div aria-hidden="true" data-testid="Testimonial__quoteMark"><span>“</span></div><blockquote><span><b>GitHub’s partner program gave us resources to reach new markets and build stronger solutions.</b> Their AI leadership transformed how we build software. Being named Partner of the Year is a testament to this collaboration—and we’re just getting started.</span></blockquote></div><figcaption><span data-testid="EyebrowText">Marcel de Vries</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">Global Managing Director &amp; CTO at Xebia</span></figcaption></figure>',
    cn: 'GitHub 合作伙伴计划为我们提供了开拓新市场、打造更强大解决方案所需的资源。他们在 AI 领域的领先优势改变了我们构建软件的方式。获评年度合作伙伴印证了这次合作的成果，而我们才刚刚起步。',
    tw: 'GitHub 合作夥伴計畫為我們提供了拓展新市場、打造更強大解決方案所需的資源。他們在 AI 領域的領先優勢改變了我們打造軟體的方式。獲評年度合作夥伴印證了這次合作的成果，而我們才剛剛起步。',
    roleCN: 'Xebia 全球董事总经理兼首席技术官',
    roleTW: 'Xebia 全球董事總經理兼技術長'
  }
] as const
const startupCases = [
  ['GitHub for Startups partners', 'GitHub 初创公司计划合作伙伴', 'GitHub 新創公司計畫合作夥伴'],
  [
    'GitHub for Startups works with leading startup ecosystem leaders to help early-stage startups go from seed funding to unicorn status.',
    'GitHub 初创公司计划与初创生态系统的领先机构合作，帮助早期初创公司从种子轮融资成长为独角兽企业。',
    'GitHub 新創公司計畫與新創生態系的領導機構合作，協助早期新創公司從種子輪融資成長為獨角獸企業。'
  ],
  ['Get referred to GitHub for Startups', '获取 GitHub 初创公司计划推荐资格', '取得 GitHub 新創公司計畫推薦資格'],
  [
    'Check whether your investor, accelerator, or incubator participates in GitHub for Startups. If they do, ask them for a referral to the program—we’ll handle everything from there.',
    '查看你的投资者、加速器或孵化器是否参与 GitHub 初创公司计划。如果参与，可请他们推荐你加入计划，后续事宜将由我们处理。',
    '查看你的投資者、加速器或育成中心是否參與 GitHub 新創公司計畫。如果參與，可請他們推薦你加入計畫，後續事宜將由我們處理。'
  ],
  ["Don't see your partner?", '没有找到你的合作伙伴？', '找不到你的合作夥伴？'],
  ['Invite them to apply', '邀请他们申请加入', '邀請他們申請加入']
] as const
const partnerTypes = [
  ['Partner', '合作伙伴', '合作夥伴'],
  ['Type', '类型', '類型'],
  ['Venture Capital', '风险投资', '創業投資'],
  ['Accelerator/Incubator', '加速器／孵化器', '加速器／育成中心'],
  ['Startup Ecosystem Partner', '初创生态系统合作伙伴', '新創生態系合作夥伴'],
  ['Venture Capital, Startup Ecosystem Partner', '风险投资、初创生态系统合作伙伴', '創業投資、新創生態系合作夥伴'],
  ['Venture Capital, Accelerator/Incubator', '风险投资、加速器／孵化器', '創業投資、加速器／育成中心'],
  ['Accelerator/Incubator, Venture Capital', '加速器／孵化器、风险投资', '加速器／育成中心、創業投資'],
  ['Incubator', '孵化器', '育成中心'],
  ['Ecosystem', '生态系统', '生態系']
] as const

function matcherFor(language: Language) {
  return createMatcher(language === 'zh-CN' ? zhCN : zhTW)
}

describe('营销引言和创业合作伙伴补漏', () => {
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
    document.body.replaceChildren()
    document.title = originalTitle
    window.history.replaceState(null, '', originalHref)
  })

  function start(path: string, html: string, language: Language, setup?: () => void) {
    window.history.replaceState(null, '', path)
    document.body.innerHTML = html
    setup?.()
    translator = createTranslator({ matcher: matcherFor(language), host: window, timeLang: language === 'zh-CN' ? 'zh-Hans' : 'zh-TW' })
    translator.start()
  }

  it('简繁体的词条、选择器及品牌保护范围一致', () => {
    expect(Object.keys(cn.static)).toEqual(Object.keys(tw.static))
    expect(cn.ignore).toEqual(tw.ignore)
    expect(cn.contextual.map(([selector, table]) => [selector, Object.keys(table)])).toEqual(
      tw.contextual.map(([selector, table]) => [selector, Object.keys(table)])
    )
  })

  for (const language of ['zh-CN', 'zh-TW'] as const) {
    it.each(quoteCases)('真实分段引言和职位翻译，所有人名保留原文：' + language + ' $path', entry => {
      start(
        entry.path,
        '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="' +
          entry.path +
          '">' +
          entry.html +
          '</react-app><pre><code></code></pre></main>',
        language,
        () => {
          document.querySelector('code')!.textContent = entry.html
        }
      )
      expect(document.querySelector('blockquote')?.textContent?.trim()).toBe(language === 'zh-CN' ? entry.cn : entry.tw)
      expect(document.querySelector('[class*="Testimonial-position"]')?.textContent).toBe(
        language === 'zh-CN' ? entry.roleCN : entry.roleTW
      )
      expect(document.querySelector('[data-testid="EyebrowText"]')?.textContent).toBe(entry.person)
      expect(document.querySelector('figcaption')?.textContent).toContain(
        entry.brand === 'USA for UNCHR' ? (language === 'zh-CN' ? entry.roleCN : entry.roleTW) : entry.brand
      )
      expect(document.querySelector('figure')?.getAttribute('class')).toBe('Primer_Brand__Testimonial-module__Testimonial___kxB6R')
      if (entry.path === '/features/actions' || entry.path === '/partners')
        expect(document.querySelectorAll('blockquote b')).toHaveLength(1)
      expect(document.querySelector('code')?.textContent).toBe(entry.html)
      translator!.stop()
      expect(document.querySelector('figure')?.outerHTML).toBe(entry.html)
    })

    it.each(quoteCases.filter(entry => entry.path.startsWith('/solutions/industry/') || entry.path === '/partners'))(
      '行业页原生 SSR 无 react-app 包装也翻译精确引言和职位：' + language + ' $path',
      entry => {
        start(entry.path, '<main>' + entry.html + '</main>', language)
        expect(document.querySelector('react-app')).toBeNull()
        expect(document.querySelector('blockquote')?.textContent?.trim()).toBe(language === 'zh-CN' ? entry.cn : entry.tw)
        expect(document.querySelector('[class*="Testimonial-position"]')?.textContent).toBe(
          language === 'zh-CN' ? entry.roleCN : entry.roleTW
        )
        expect(document.querySelector('[data-testid="EyebrowText"]')?.textContent).toBe(entry.person)
        translator!.stop()
        expect(document.querySelector('figure')?.outerHTML).toBe(entry.html)
      }
    )

    it('非营利机构署名异步出现也翻译，人名、区域外同名文本及用户正文不改写：' + language, async () => {
      const entry = quoteCases.find(item => item.path === '/solutions/industry/nonprofits')!
      start(
        entry.path,
        '<main><div id="async-quote"></div><p id="outside-person">Seema Iyer</p><p id="outside-brand">USA for UNCHR</p><div class="markdown-body">' +
          entry.html +
          '</div><pre><code>Seema Iyer · USA for UNCHR</code></pre></main>',
        language
      )
      const container = document.querySelector('#async-quote')!
      container.innerHTML = entry.html
      const figure = container.querySelector('figure')!
      const name = figure.querySelector('[data-testid="EyebrowText"]')!
      const organization = figure.querySelector('[class*="Testimonial-position"]')!
      await settle()
      expect(name.textContent).toBe('Seema Iyer')
      expect(organization.textContent).toBe(language === 'zh-CN' ? entry.roleCN : entry.roleTW)
      expect(document.querySelector('#outside-person')!.textContent).toBe('Seema Iyer')
      expect(document.querySelector('#outside-brand')!.textContent).toBe('USA for UNCHR')
      expect(document.querySelector('.markdown-body figure')!.outerHTML).toBe(entry.html)
      expect(document.querySelector('code')!.textContent).toBe('Seema Iyer · USA for UNCHR')
      translator!.stop()
      expect(container.querySelector('figure')).toBe(figure)
      expect(figure.querySelector('[data-testid="EyebrowText"]')).toBe(name)
      expect(figure.querySelector('[class*="Testimonial-position"]')).toBe(organization)
      expect(figure.outerHTML).toBe(entry.html)
    })

    it('SPA 保留旧 initial-path 时按原生营销组件识别，用户 Markdown 仍保留：' + language, () => {
      const entry = quoteCases.find(entry => entry.path === '/solutions/industry/healthcare')!
      start(
        entry.path,
        '<main><react-app app-name="landing-pages" initial-path="/home">' +
          entry.html +
          '<div class="markdown-body">' +
          entry.html +
          '</div></react-app></main>',
        language
      )
      expect(document.querySelector('blockquote')?.textContent?.trim()).toBe(language === 'zh-CN' ? entry.cn : entry.tw)
      expect(document.querySelector('.markdown-body figure')?.outerHTML).toBe(entry.html)
      expect(document.querySelector('react-app')?.getAttribute('initial-path')).toBe('/home')
      translator!.stop()
      expect(document.querySelector('figure')?.outerHTML).toBe(entry.html)
    })

    it('合作伙伴引言未拆分为粗体时也完整翻译，普通同文段落保留：' + language, () => {
      const entry = quoteCases.find(entry => entry.path === '/partners')!
      const html = entry.html.replace('<b>', '').replace('</b>', '')
      const source = document.createElement('div')
      source.innerHTML = html
      const quote = source.querySelector('blockquote')!.textContent!
      const outsideTexts = [
        quote,
        '<img src=x onerror="alert(1)">',
        '</p><script>alert(1)</script><p>',
        '&lt;img src=x onerror="alert(1)"&gt;'
      ]
      const outside = outsideTexts.map(text => {
        const paragraph = document.createElement('p')
        paragraph.textContent = text
        return paragraph
      })
      outside[0]!.id = 'outside'
      start('/partners', '<main>' + html + '</main>', language, () => {
        // DOM 中取出的原文和含标签的字面量都只能作为文本插入，不能重新按 HTML 解析。
        document.querySelector('main')!.append(...outside)
      })
      expect(document.querySelector('blockquote')?.textContent).toBe(language === 'zh-CN' ? entry.cn : entry.tw)
      expect(document.querySelector('#outside')?.textContent).toBe(quote)
      outside.forEach((paragraph, index) => {
        expect(paragraph.textContent).toBe(outsideTexts[index])
        expect(paragraph.children).toHaveLength(0)
      })
      translator!.stop()
      expect(document.querySelector('figure')?.outerHTML).toBe(html)
      expect(outside.map(paragraph => paragraph.textContent)).toEqual(outsideTexts)
    })

    it('创业合作伙伴目录标题、完整说明、表格类别和动态新增行翻译：' + language, () => {
      const title = 'GitHub for Startups partners · GitHub'
      document.title = title
      const headings = startupCases.map(([source]) => '<p>' + source + '</p>').join('')
      const rows = partnerTypes
        .slice(2)
        .map(
          ([source], index) =>
            '<tr><td>' + ['Ecosystem', 'Open', 'Partners', 'Development'][index % 4] + '</td><td>' + source + '</td></tr>'
        )
        .join('')
      start(
        '/enterprise/startups/partners',
        '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="/enterprise/startups/partners">' +
          headings +
          '<table><thead><tr><th>Partner</th><th>Type</th></tr></thead><tbody>' +
          rows +
          '</tbody></table><a href="https://www.microsoft.com/startups">Invite them to apply</a></react-app></main>',
        language
      )
      expect(document.title).toBe(language === 'zh-CN' ? 'GitHub 初创公司计划合作伙伴 · GitHub' : 'GitHub 新創公司計畫合作夥伴 · GitHub')
      const paragraphs = document.querySelectorAll('react-app > p')
      startupCases.forEach((entry, index) => expect(paragraphs[index]?.textContent).toBe(entry[language === 'zh-CN' ? 1 : 2]))
      const cells = document.querySelectorAll('tbody td:nth-child(2)')
      partnerTypes.slice(2).forEach((entry, index) => expect(cells[index]?.textContent).toBe(entry[language === 'zh-CN' ? 1 : 2]))
      expect([...document.querySelectorAll('tbody td:first-child')].map(cell => cell.textContent)).toEqual([
        'Ecosystem',
        'Open',
        'Partners',
        'Development',
        'Ecosystem',
        'Open',
        'Partners',
        'Development'
      ])
      expect(document.querySelector('a')?.getAttribute('href')).toBe('https://www.microsoft.com/startups')
      const row = document.createElement('tr')
      row.id = 'async'
      row.innerHTML = '<td>Venture Capital</td><td>Venture Capital, Startup Ecosystem Partner</td>'
      document.querySelector('tbody')!.append(row)
      translator!.flush()
      expect(document.querySelector('#async td:first-child')?.textContent).toBe('Venture Capital')
      expect(document.querySelector('#async td:nth-child(2)')?.textContent).toBe(
        language === 'zh-CN' ? '风险投资、初创生态系统合作伙伴' : '創業投資、新創生態系合作夥伴'
      )
      translator!.stop()
      expect(document.title).toBe(title)
      expect(document.querySelector('#async td:nth-child(2)')?.textContent).toBe('Venture Capital, Startup Ecosystem Partner')
    })

    it('定价拆分 DOM 和完整金额变体翻译，数额和节点保持不变：' + language, () => {
      const prices = [0, 4, 21]
        .map(
          value =>
            '<p data-testid="PricingOptions__price"><span class="PricingOptions__price-amount"><span>$</span><span class="amount">' +
            value +
            '</span><span>USD</span></span>' +
            (value ? '<span>per user / month</span>' : '') +
            '</p>'
        )
        .join('')
      const variants = ['$0 USD', '$4 USD per user/month', '$21 USD per user/month']
        .map(text => '<p data-testid="PricingOptions__price" class="variant">' + text + '</p>')
        .join('')
      start(
        '/pricing',
        '<main class="font-mktg"><react-app app-name="landing-pages" initial-path="/pricing">' +
          prices +
          variants +
          '</react-app><aside id="outside">$4 USD per user/month</aside></main>',
        language
      )
      expect([...document.querySelectorAll('.amount')].map(node => node.textContent)).toEqual(['0', '4', '21'])
      const amounts = document.querySelectorAll('[data-testid="PricingOptions__price"]')
      expect(amounts[0]?.textContent).toContain('0美元')
      expect(amounts[1]?.textContent).toContain(language === 'zh-CN' ? '4美元每位用户每月' : '4美元每位使用者每月')
      expect(amounts[2]?.textContent).toContain(language === 'zh-CN' ? '21美元每位用户每月' : '21美元每位使用者每月')
      expect([...document.querySelectorAll('.variant')].map(node => node.textContent)).toEqual(
        language === 'zh-CN'
          ? ['0 美元', '每位用户每月 4 美元', '每位用户每月 21 美元']
          : ['0 美元', '每位使用者每月 4 美元', '每位使用者每月 21 美元']
      )
      expect(document.querySelector('#outside')?.textContent).toBe('$4 USD per user/month')
      translator!.stop()
      expect(amounts[1]?.textContent).toBe('$4USDper user / month')
    })
  }
})
