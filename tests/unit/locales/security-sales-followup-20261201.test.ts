import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const AUTH_DESCRIPTION =
  'GitHub Secret Protection is available for organizations and enterprises that need help detecting and preventing secret leaks with secret scanning and push protection.'
const ASSESSMENT_PRIVACY =
  "Your results and contact details are shared with your account team only if you opt in, so they can follow up. If you don't opt in, your account team sees only that your organization ran an assessment. They don't receive your results or contact details."
const ASSESSMENT_SCOPE =
  "For secrets, GitHub reviews your organization's repositories for exposed credentials across provider patterns and generic patterns. For code, GitHub scans up to 20 repositories using CodeQL, defaulting to those with the most commit activity in the last 90 days. You can change the selection before running the scan."
const ASSESSMENT_IMAGE =
  'GitHub Code Security dashboard showing 20 repositories scanned, 500 vulnerabilities found, and Copilot Autofix 480/500, with breakdowns by language and top repository monalisa-repo.'
const SLSA_HTML =
  'Supply-chain Levels for Software Artifacts (SLSA)<!-- --> is a framework for improving the end-to-end integrity of a software artifact throughout its development lifecycle. It provides a comprehensive, step-by-step methodology for building integrity and provenance guarantees into your software supply chain. SLSA Level 3 signifies a significantly hardened software supply chain where builds are highly isolated, source code history is verified, and provenance is strictly controlled, providing a strong guarantee against tampering and ensuring the integrity of software artifacts. GitHub Actions and Artifact Attestations<!-- --> greatly simplify the journey to SLSA Level 3<!-- -->.'

describe.each([
  { language: '简体', bundle: zhCN, tw: false },
  { language: '繁体', bundle: zhTW, tw: true }
])('安全销售、试用及风险评估补漏（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const expected = (cn: string, tw: string) => (locale.tw ? tw : cn)

  function mount(path: string, body: string, title = '', landing = true): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML =
      '<main>' + (landing ? '<react-app app-name="landing-pages" initial-path="' + path + '">' + body + '</react-app>' : body) + '</main>'
    document.title = title
    expect(detectPages(new URL(location.href))).toEqual(path.startsWith('/account/') ? ['common', 'settings'] : ['common'])
    translator = createTranslator({ host: window, matcher })
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState(null, '', '/')
  })

  it.each(['installation', 'installations'])('销售支持段落保留原生链接且覆盖 %s 变体', noun => {
    const source = 'Need customer support? For questions about your existing GitHub Enterprise ' + noun + ', contact '
    const t = mount(
      '/security/contact-sales',
      '<p id="support">' +
        source +
        '<a href="https://support.github.com/contact?tags=dotcom-enterprise">Enterprise Support</a>.</p><span>Stay secure with ISO, SOC 2 and GDPR compliance</span>',
      'Contact Sales | Security · GitHub'
    )
    const link = $('a')
    t.start()
    expect(document.title).toBe(expected('联系销售 | 安全 · GitHub', '聯絡銷售人員 | 安全性 · GitHub'))
    expect($('#support').textContent).toContain(expected('有关现有 GitHub 企业版安装的问题', '有關現有 GitHub 企業版安裝的問題'))
    expect(link.textContent).toBe(expected('企业支持', '企業支援'))
    expect($('#support').textContent).not.toMatch(/Need customer|contact|Enterprise Support/)
    expect($('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://support.github.com/contact?tags=dotcom-enterprise')
    expect($('span').textContent).toContain('ISO、SOC 2')
    t.stop()
    expect($('#support').textContent).toBe(source + 'Enterprise Support.')
  })

  it('演示页标题、说明和隐藏标志组名称译出，表单值保持不变', () => {
    const t = mount(
      '/security/advanced-security/demo',
      '<h1>Get started with GitHub Advanced Security</h1><p>A 30-minute live walkthrough with a GitHub security expert, tailored to your team.</p><h2 class="Primer_Brand__LogoSuite-module__LogoSuite__heading visually-hidden">logos</h2><input type="email" value="name@example.com"><input type="hidden" value="security-demo"><span>US +1</span>',
      'See GitHub Advanced Security in action · GitHub'
    )
    t.start()
    expect(document.title).toBe(expected('了解 GitHub 高级安全的实际应用 · GitHub', '瞭解 GitHub 進階安全性的實際應用 · GitHub'))
    expect($('h1').textContent).toBe(expected('开始使用 GitHub 高级安全', '開始使用 GitHub 進階安全性'))
    expect($('p').textContent).toContain(expected('30 分钟实时演示', '30 分鐘即時示範'))
    expect($('h2').textContent).toBe(expected('客户标志', '客戶標誌'))
    expect((document.querySelector('input[type="email"]') as HTMLInputElement).value).toBe('name@example.com')
    expect((document.querySelector('input[type="hidden"]') as HTMLInputElement).value).toBe('security-demo')
    expect($('span').textContent).toBe('US +1')
  })

  it('安全计划功能行和异步追加的 AI 计费说明译出，CodeQL 与 USD 保留', async () => {
    const t = mount(
      '/security/plans',
      '<h3>Metadata checks</h3><p>Uses AI Credits</p><p id="metered">Free during public preview, metered upon general availability</p><span id="codeql">CodeQL</span><span id="usd">USD</span><div id="async"></div>'
    )
    t.start()
    expect($('h3').textContent).toBe(expected('元数据检查', '中繼資料檢查'))
    expect($('p').textContent).toBe(expected('消耗 AI 额度', '使用 AI 點數'))
    expect($('#metered').textContent).toBe(expected('公开预览期间免费，正式发布后按量计费', '公開預覽期間免費，正式推出後依用量計費'))
    $('#async').innerHTML =
      '<p>Preview. Block malicious and risky npm packages before agents, runners, or IDEs install them.</p><h3>Package firewall</h3>'
    await settle()
    expect($('#async').textContent).toContain(expected('npm 软件包', 'npm 套件'))
    expect($('#async h3').textContent).toBe(expected('软件包防火墙', '套件防火牆'))
    expect($('#codeql').textContent).toBe('CodeQL')
    expect($('#usd').textContent).toBe('USD')
  })

  it.each([
    ['/get_started?with=secret-protection&locale=en-US', 'Get started with Secret Protection', '开始使用机密保护', '開始使用機密保護'],
    ['/account/enterprises/new?with=secret-protection', 'Choose an Enterprise plan', '选择企业版计划', '選擇企業版方案']
  ])('认证试用页 %s 的页面与浏览器标题均译出', (path, title, cn, tw) => {
    const t = mount(
      path,
      '<h2>Get started with GitHub Secret Protection</h2><p id="description">' +
        AUTH_DESCRIPTION +
        '</p><h1>Enterprise account</h1><p id="committer">Free for 30 days, then $49 per month/per committer</p><p id="user">Free for 30 days, then $21 per user/month</p><p id="private">$49 per month/per committer for private repositories</p><p id="org">$19 per user/month</p><a href="/account/enterprises/new?with=secret-protection">Create an enterprise account</a>',
      title,
      false
    )
    const link = $('a')
    t.start()
    expect(document.title).toBe(expected(cn, tw))
    expect($('h2').textContent).toBe(expected('开始使用 GitHub 机密保护', '開始使用 GitHub 機密保護'))
    expect($('#description').textContent).toContain(expected('检测及防止机密泄露', '偵測及防止機密洩漏'))
    expect($('h1').textContent).toBe(expected('企业帐户', '企業帳號'))
    expect($('#committer').textContent).toBe(expected('免费试用 30 天，之后每位提交者每月 $49', '免費試用 30 天，之後每位提交者每月 $49'))
    expect($('#user').textContent).toBe(expected('免费试用 30 天，之后每位用户每月 $21', '免費試用 30 天，之後每位使用者每月 $21'))
    expect($('#private').textContent).toContain('$49')
    expect($('#org').textContent).toContain('$19')
    expect($('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('/account/enterprises/new?with=secret-protection')
    t.stop()
    expect(document.title).toBe(title)
  })

  it('供应链 FAQ 的真实 React 注释拆分命中完整句并可还原，保留注释节点', () => {
    const t = mount(
      '/security/advanced-security/software-supply-chain',
      '<details name="faq-FN4AGvaoVK51yr69qlx2H"><p id="features">GitHub offers a range of features to help you<!-- --> understand the dependencies and secure the dependencies in your environment<!-- -->, and to<!-- --> secure your GitHub accounts and build system<!-- -->.</p><p id="slsa">' +
        SLSA_HTML +
        '</p><p id="sbom">You can<!-- --> export a software bill of materials or SBOM for your repository<!-- --> from the GitHub dependency graph. SBOMs allow transparency into your open source usage and help expose supply chain vulnerabilities, reducing supply chain risks.</p><p id="price">Most of GitHub’s supply chain features are available for free to all users. A select few advanced features are available to private repos only in GitHub Code Security. See<!-- --> pricing<!-- -->.</p></details><p id="firewall">Protect agents, runners, and IDEs from installing malicious and risky packages with a firewall that works in real time (public preview). Enforce policies for the licenses your open source dependencies can use with enterprise-wide license compliance.</p>'
    )
    const original = $('#features').textContent
    const nodes = [...$('#features').childNodes]
    t.start()
    expect($('#features').textContent).toContain(expected('保护你的 GitHub 帐户和构建系统', '保護你的 GitHub 帳號和建置系統'))
    expect($('#slsa').textContent).not.toMatch(/is a framework|greatly simplify|methodology/)
    expect($('#slsa').textContent).toContain('SLSA')
    expect($('#sbom').textContent).not.toMatch(/You can|from the GitHub|reducing/)
    expect($('#sbom').textContent).toContain('SBOM')
    expect($('#price').textContent).not.toMatch(/A select few|See|pricing/)
    expect($('#firewall').textContent).not.toContain('Protect agents')
    expect([...$('#features').childNodes]).toEqual(nodes)
    t.stop()
    expect($('#features').textContent).toBe(original)
    expect($('#slsa').innerHTML).toBe(SLSA_HTML)
  })

  it('完整评估页涵盖扫描限制、隐私选择和免费范围，图片属性保留', () => {
    const t = mount(
      '/security/advanced-security/assessments',
      '<h1>GitHub Security Risk Assessments</h1><button>Run an assessment</button><p id="scope">' +
        ASSESSMENT_SCOPE +
        '</p><p id="privacy">' +
        ASSESSMENT_PRIVACY +
        '</p><p id="free">Nothing. The assessment is free, including the GitHub Actions minutes used to run code scans. You won\'t be charged for GitHub Code Security or Secret Protection licenses during the assessment.</p><p id="server">Organization owners and security managers on GitHub Team or GitHub Enterprise Cloud. The code security risk assessment ships in GitHub Enterprise Server 3.23.</p><p id="time">Every 90 days. You can change which repositories are scanned each time.</p><img src="/assessment.webp" alt="' +
        ASSESSMENT_IMAGE +
        '">',
      'GitHub Security Risk Assessments · GitHub'
    )
    const image = $('img')
    t.start()
    expect(document.title).toBe(expected('GitHub 安全风险评估 · GitHub', 'GitHub 安全性風險評估 · GitHub'))
    expect($('button').textContent).toBe(expected('运行评估', '執行評估'))
    expect($('#scope').textContent).toContain('20')
    expect($('#scope').textContent).toContain('90')
    expect($('#scope').textContent).toContain('CodeQL')
    expect($('#privacy').textContent).toContain(expected('只有在你选择同意后', '只有在你選擇同意後'))
    expect($('#privacy').textContent).not.toMatch(/opt in|account team|contact details/)
    expect($('#free').textContent).toContain(expected('不会收取', '不會收取'))
    expect($('#server').textContent).toContain('3.23')
    expect($('#time').textContent).toBe(
      expected('每 90 天一次。每次都可以更改要扫描的存储库。', '每 90 天一次。每次都可以變更要掃描的儲存庫。')
    )
    expect(image.getAttribute('alt')).toContain('480/500')
    expect(image.getAttribute('alt')).toContain('monalisa-repo')
    expect(image.getAttribute('alt')).toBe(ASSESSMENT_IMAGE)
    expect(image.getAttribute('src')).toBe('/assessment.webp')
    t.stop()
    expect(image.getAttribute('alt')).toBe(ASSESSMENT_IMAGE)
  })

  it('通用短标题限定营销区域，仓库正文和代码保持原文', () => {
    const t = mount(
      '/security/advanced-security/assessments',
      '<button>Run an assessment</button><div class="markdown-body"><p>Run an assessment</p><p>Metadata checks</p></div><pre><code>Run an assessment</code></pre>'
    )
    const aside = document.createElement('aside')
    aside.textContent = 'Metadata checks'
    document.body.append(aside)
    t.start()
    expect($('button').textContent).toBe(expected('运行评估', '執行評估'))
    expect($('.markdown-body p').textContent).toBe('Run an assessment')
    expect($('code').textContent).toBe('Run an assessment')
    expect(aside.textContent).toBe('Metadata checks')
  })
})
