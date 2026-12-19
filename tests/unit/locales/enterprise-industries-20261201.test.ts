import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

// 2026-12-01 实际公开页面的标题、首屏、深层 FAQ / 权益与操作入口。
const PAGES = [
  {
    path: '/enterprise',
    title: [
      'GitHub Enterprise - Secure AI development at scale - GitHub · GitHub',
      'GitHub 企业版 - 大规模安全 AI 开发 - GitHub · GitHub',
      'GitHub 企業版 - 大規模安全 AI 開發 - GitHub · GitHub'
    ],
    heading: ['GitHub for Enterprise', 'GitHub 企业版', 'GitHub 企業版'],
    copy: [
      'GitHub Enterprise is an enterprise-grade software development platform designed for the complex workflows of modern development.',
      'GitHub 企业版是企业级软件开发平台，专为现代开发中的复杂工作流而设计。',
      'GitHub 企業版是企業級軟體開發平台，專為現代開發的複雜工作流程而設計。'
    ],
    action: ['Explore the GitHub platform', '探索 GitHub 平台', '探索 GitHub 平台']
  },
  {
    path: '/enterprise/startups',
    title: ['Build your startup on GitHub · GitHub', '在 GitHub 上发展你的初创公司 · GitHub', '在 GitHub 上發展你的新創公司 · GitHub'],
    heading: ['Founders build the future on GitHub', '创始人在 GitHub 上构建未来', '創辦人在 GitHub 上打造未來'],
    copy: [
      'Credits will be applied only to the Enterprise account submitted in this application and cannot be transferred to another account.',
      '抵用额度仅适用于本次申请中提交的企业帐户，不可转移至其他帐户。',
      '抵用額度僅適用於本次申請中提交的企業帳號，不可轉移至其他帳號。'
    ],
    action: ['See our partners', '查看合作伙伴', '查看合作夥伴']
  },
  {
    path: '/solutions/industry/nonprofits',
    title: ['GitHub for Nonprofits', 'GitHub 非营利组织计划', 'GitHub 非營利組織計畫'],
    heading: ['Drive social impact one commit at a time', '以每次提交推动社会影响', '以每次提交推動社會影響'],
    copy: [
      'Our system first checks if your organization is already in our validated database.',
      '我们的系统会先检查你的组织是否已在验证数据库中。',
      '我們的系統會先檢查你的組織是否已在驗證資料庫中。'
    ],
    action: ['Join GitHub for Nonprofits', '加入 GitHub 非营利组织计划', '加入 GitHub 非營利組織計畫']
  },
  {
    path: '/solutions/industry/healthcare',
    title: [
      'AI-Powered Platform for Secure Healthcare Solutions | GitHub',
      '构建安全医疗保健解决方案的 AI 平台 | GitHub',
      '建置安全醫療保健解決方案的 AI 平台 | GitHub'
    ],
    heading: [
      'Empower healthcare development with a secure, AI-powered platform',
      '以安全的 AI 驱动平台助力医疗保健开发',
      '以安全的 AI 驅動平台協助醫療保健開發'
    ],
    copy: [
      'Create more secure healthcare applications by detecting vulnerabilities in your codebase and preventing credentials from being exposed.',
      '通过检测代码库中的漏洞并防止凭据泄露，创建更安全的医疗保健应用。',
      '透過偵測程式碼基底中的漏洞及防止認證資訊外洩，建立更安全的醫療保健應用程式。'
    ],
    action: ['Get the Gartner report', '获取 Gartner 报告', '取得 Gartner 報告']
  },
  {
    path: '/solutions/industry/financial-services',
    title: [
      'AI-Powered Financial Solutions for Secure Innovation | GitHub',
      '助力安全创新的 AI 金融解决方案 | GitHub',
      '協助安全創新的 AI 金融解決方案 | GitHub'
    ],
    heading: [
      'Transform financial services with a secure, AI-powered solution',
      '以安全的 AI 驱动解决方案变革金融服务',
      '以安全的 AI 驅動解決方案革新金融服務'
    ],
    copy: [
      'Meet regulatory standards and secure your supply chain by leveraging  AI-powered compliance features and natively-embedded application security testing.',
      '利用 AI 驱动的合规功能和原生内置的应用安全测试，满足监管标准并保护供应链。',
      '運用 AI 驅動的法規遵循功能與原生內建的應用程式安全性測試，符合監管標準並保護供應鏈。'
    ],
    action: ['Learn more about DevOps', '了解 DevOps', '瞭解 DevOps']
  },
  {
    path: '/solutions/industry/manufacturing',
    title: ['AI-Powered Manufacturing Solutions | GitHub', 'AI 驱动的制造业解决方案 | GitHub', 'AI 驅動的製造業解決方案 | GitHub'],
    heading: [
      'Advance manufacturing with a complete, AI-powered platform',
      '以完整的 AI 驱动平台推动制造业发展',
      '以完整的 AI 驅動平台推動製造業發展'
    ],
    copy: [
      'Transform continuous integration processes by using enterprise-ready, scalable CI/CD—now with Arm-hosted runners.',
      '使用企业就绪、可伸缩的 CI/CD 改造持续集成流程——现已支持 Arm 托管运行器。',
      '使用企業就緒、可擴充的 CI/CD 改造持續整合流程——現已支援 Arm 代管執行器。'
    ],
    action: ['Explore Arm64 on GitHub Actions', '探索 GitHub 操作上的 Arm64', '探索 GitHub 動作上的 Arm64']
  },
  {
    path: '/solutions/industry/government',
    title: [
      'Government Agency Software Development Solutions | GitHub',
      '政府机构软件开发解决方案 | GitHub',
      '政府機構軟體開發解決方案 | GitHub'
    ],
    heading: [
      'Empowering government agencies with secure, collaborative software development',
      '以安全、协作的软件开发助力政府机构',
      '以安全、協作的軟體開發協助政府機構'
    ],
    copy: [
      'With customizable workflows and integrations, your agency can streamline operations and ensure consistent, high-quality code delivery.',
      '通过可定制的工作流和集成，你的机构可以简化运营，确保始终如一地交付高质量代码。',
      '透過可自訂的工作流程與整合，你的機構可以簡化營運，確保一致地交付高品質程式碼。'
    ],
    action: ['Start a free enterprise trial', '开始免费试用企业版', '開始免費試用企業版']
  },
  {
    path: '/solutions/executive-insights',
    title: ['Solutions | Executive Insights', '解决方案 | 高管洞察', '解決方案 | 高階主管洞察'],
    heading: ['Business insights, curated just for you', '为你精选的商业洞察', '為你精選的商業洞察'],
    copy: [
      'Strategic insights on AI, DevSecOps, productivity, and modernization.',
      '关于 AI、DevSecOps、生产力和现代化的战略洞察。',
      '關於 AI、DevSecOps、生產力與現代化的策略洞察。'
    ],
    action: ['Read insights article', '阅读洞察文章', '閱讀洞察文章']
  },
  {
    path: '/solutions/industry',
    title: ['GitHub Industry Solutions | GitHub', 'GitHub 行业解决方案 | GitHub', 'GitHub 產業解決方案 | GitHub'],
    heading: ['Industry solutions', '行业解决方案', '產業解決方案'],
    copy: [
      'With robust CI/CD that can handle the complex needs of manufacturing, you can securely transform operations at scale.',
      '利用满足制造业复杂需求的强大 CI/CD，安全地推动大规模运营转型。',
      '運用滿足製造業複雜需求的強大 CI/CD，安全地推動大規模營運轉型。'
    ],
    action: ['Explore GitHub solutions', '探索 GitHub 解决方案', '探索 GitHub 解決方案']
  }
] as const

describe.each([
  { name: '简体', bundle: zhCN, slot: 1 as const },
  { name: '繁体', bundle: zhTW, slot: 2 as const }
])('企业与行业页面完整补译（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const expected = (cn: string, tw: string) => (locale.slot === 1 ? cn : tw)

  function mount(html: string, path = '/enterprise', title = ''): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    document.title = title
    translator = createTranslator({ matcher, host: window })
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  it.each(PAGES)('$path 的标题、首屏、深层内容和按钮在实际 common 范围译出', page => {
    const body = `<div data-testid="hero-default"><h1 id="heading">${page.heading[0]}</h1></div><section><p id="copy">${page.copy[0]}</p><a id="action" href="https://github.com/enterprise/contact">${page.action[0]}</a></section>`
    const html = page.path.startsWith('/enterprise')
      ? `<main><react-app app-name="landing-pages" initial-path="${page.path}">${body}</react-app></main>`
      : `<main>${body}</main>`
    const t = mount(html, page.path, page.title[0])
    const action = $('#action')
    const pages = detectPages(new URL(location.href))
    expect(pages).toEqual(['common'])
    expect(matcher.translate(page.heading[0], pages)).toBe(page.heading[locale.slot])
    t.start()
    expect(document.title).toBe(page.title[locale.slot])
    expect($('#heading').textContent).toBe(page.heading[locale.slot])
    expect($('#copy').textContent).toBe(page.copy[locale.slot])
    expect(action.textContent).toBe(page.action[locale.slot])
    expect($('#action')).toBe(action)
    expect(action.getAttribute('href')).toBe('https://github.com/enterprise/contact')
    t.stop()
    expect(document.title).toBe(page.title[0])
    expect($('#copy').textContent).toBe(page.copy[0])
  })

  it('企业版 FAQ 的行内集成链接保留身份与地址，整句自然衔接', () => {
    const source =
      'As an extensible platform solution, GitHub Enterprise enables organizations to seamlessly integrate additional tools and functionalities, tailoring their development environment to meet specific needs and enhancing overall productivity.'
    const t = mount(
      '<main><react-app app-name="landing-pages" initial-path="/enterprise"><p id="faq">As an extensible platform solution, GitHub Enterprise enables organizations to <a id="marketplace" href="https://github.com/marketplace?type=&amp;locale=en-US">seamlessly integrate additional tools and functionalities</a>, tailoring their development environment to meet specific needs and enhancing overall productivity.</p></react-app></main>'
    )
    const link = $('#marketplace')
    t.start()
    expect($('#faq').textContent).toBe(
      expected(
        '作为可扩展的平台解决方案，GitHub 企业版让组织能够无缝集成其他工具和功能，按特定需求定制开发环境，并提高整体生产力。',
        '作為可擴充的平台解決方案，GitHub 企業版讓組織能夠無縫整合其他工具和功能，依特定需求自訂開發環境，並提高整體生產力。'
      )
    )
    expect($('#marketplace')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://github.com/marketplace?type=&locale=en-US')
    t.stop()
    expect($('#faq').textContent).toBe(source)
  })

  it('初创公司权益的加粗文本和 React 注释拆分可一起译出', () => {
    const source =
      'Eligible startups receive $10,000 in GitHub credits to use across the full GitHub Enterprise platform for up to 12 months.'
    const t = mount(
      '<main><react-app app-name="landing-pages" initial-path="/enterprise/startups"><p id="offer"><b id="credit">Eligible startups receive $10,000 in GitHub credits</b> to use across the full <!-- -->GitHub Enterprise<!-- --> platform for up to 12 months.</p></react-app></main>',
      '/enterprise/startups'
    )
    const credit = $('#credit')
    t.start()
    expect($('#offer').textContent).toBe(
      expected(
        '符合条件的初创公司可获得 10,000 美元 GitHub 抵用额度，可用于整个 GitHub 企业版平台，使用期限最长为 12 个月。',
        '符合資格的新創公司可獲得 10,000 美元 GitHub 抵用額度，可用於整個 GitHub 企業版平台，使用期限最長為 12 個月。'
      )
    )
    expect($('#credit')).toBe(credit)
    expect(credit.textContent).toBe(
      expected('符合条件的初创公司可获得 10,000 美元 GitHub 抵用额度', '符合資格的新創公司可獲得 10,000 美元 GitHub 抵用額度')
    )
    t.stop()
    expect($('#offer').textContent).toBe(source)
  })

  it('异步插入的支持工单 FAQ 保留链接，停止时恢复原文', async () => {
    const t = mount(
      '<main><react-app app-name="landing-pages" initial-path="/enterprise/startups" id="app"></react-app></main>',
      '/enterprise/startups'
    )
    t.start()
    const paragraph = document.createElement('p')
    paragraph.innerHTML =
      'If you have any questions or need assistance, please <a id="support" href="https://help.github.com/support/contact">open a support ticket</a> under the "Credit Offers - GitHub for Startups" category.'
    const source = paragraph.textContent
    const link = paragraph.querySelector('a')!
    $('#app').append(paragraph)
    await settle()
    expect(paragraph.textContent).toBe(
      expected(
        '如有任何疑问或需要协助，请在“抵用优惠 - GitHub 初创公司计划”类别下提交支持工单。',
        '如有任何疑問或需要協助，請在「抵用優惠 - GitHub 新創公司計畫」類別下提交支援工單。'
      )
    )
    expect($('#support')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://help.github.com/support/contact')
    t.stop()
    expect(paragraph.textContent).toBe(source)
  })

  it('仅被注释拆开的试用说明整段译出，用户正文和输入内容不变', () => {
    const source =
      'If you’re not currently eligible for GitHub for Startups but would like to try GitHub’s premium features (Enterprise, Advanced Security, Copilot), you can sign up for a trial here.'
    const t = mount(
      `<main><react-app app-name="landing-pages" initial-path="/enterprise/startups"><p id="trial">If you’re not currently eligible for GitHub for Startups but would like to try GitHub’s premium features (Enterprise, Advanced Security, Copilot), you can sign up for a trial <!-- -->here<!-- -->.</p><article class="markdown-body" id="user-copy"><p>${source}</p></article><textarea id="input">${source}</textarea></react-app></main>`,
      '/enterprise/startups'
    )
    t.start()
    expect($('#trial').textContent).toBe(
      expected(
        '如果你目前不符合 GitHub 初创公司计划资格，但希望尝试 GitHub 的高级功能（企业版、高级安全、Copilot），可以在此注册试用。',
        '如果你目前不符合 GitHub 新創公司計畫資格，但希望嘗試 GitHub 的進階功能（企業版、進階安全性、Copilot），可以在此註冊試用。'
      )
    )
    expect($('#user-copy').textContent).toBe(source)
    expect(($('#input') as HTMLTextAreaElement).value).toBe(source)
    t.stop()
    expect($('#trial').textContent).toBe(source)
  })

  it('非营利组织门户 FAQ 的加粗节点和客户引言保留', () => {
    const quote =
      'GitHub provides us with a platform to amplify the critical needs of forcibly displaced persons and attract support from donors, volunteers, and partners, while also tapping into skills and resources of an incredible developer community.'
    const t = mount(
      `<main><a href="https://nonprofits.github.com/getting-started">Join GitHub for Nonprofits</a><p id="process">The process is handled through the <b id="portal">GitHub for Nonprofits portal</b>:</p><blockquote id="quote">${quote}</blockquote><cite id="author">Seema Iyer</cite></main>`,
      '/solutions/industry/nonprofits'
    )
    const portal = $('#portal')
    t.start()
    expect($('#process').textContent).toBe(
      expected('申请流程通过 GitHub 非营利组织门户办理：', '申請流程透過 GitHub 非營利組織入口網站辦理：')
    )
    expect($('#portal')).toBe(portal)
    expect($('#quote').textContent).toBe(quote)
    expect($('#author').textContent).toBe('Seema Iyer')
    t.stop()
    expect($('#process').textContent).toBe('The process is handled through the GitHub for Nonprofits portal:')
  })

  it('治理、短链接文字及指标只在实际营销容器内翻译', () => {
    const t = mount(
      '<main><react-app app-name="landing-pages" initial-path="/enterprise"><span id="governance">Governance</span></react-app><react-app app-name="landing-pages" initial-path="/enterprise/startups"><span id="count">40k</span><span id="here">here</span></react-app><div data-testid="hero-default"></div><span id="minute">1min</span></main><aside><span id="other-governance">Governance</span><span id="other-count">40k</span><span id="other-here">here</span><span id="other-minute">1min</span></aside>',
      '/enterprise/startups'
    )
    t.start()
    expect($('#governance').textContent).toBe('治理')
    expect($('#count').textContent).toBe(expected('4 万', '4 萬'))
    expect($('#here').textContent).toBe(expected('此处', '此處'))
    expect($('#minute').textContent).toBe(expected('1 分钟', '1 分鐘'))
    expect($('#other-governance').textContent).toBe('Governance')
    expect($('#other-count').textContent).toBe('40k')
    expect($('#other-here').textContent).toBe('here')
    expect($('#other-minute').textContent).toBe('1min')
  })
})
