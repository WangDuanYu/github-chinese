import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const AI_SCAN =
  "AI Scan uses AI to find vulnerabilities, including in languages CodeQL doesn't support. It reviews every pull request (generally available) and scans whole repositories on demand (public preview). Repository findings become code scanning alerts that you track, assign, and fix like any other. AI Scan is off by default: an admin turns it on in code scanning settings, and anyone with code scanning write access can then start a repository scan."
const SECRET_SCAN =
  'GitHub secret scanning detects provider, generic, and custom organization-defined secret types. Provider secrets are tied to a specific secret issuer from GitHub’s secret scanning partnership program. Generic secrets aren’t tied to a specific provider and use both traditional regex and AI-based methods. AI-detected secrets use a purpose-built, fine-tuned model to detect secrets without a recognizable format, optimized for recall and precision.'
const AI_RISKS =
  'Yes. Code scanning for AI applications (public preview) reviews pull requests for risks unique to AI apps and agents: indirect prompt injection, sensitive information disclosure, and excessive agency. It flags code paths where untrusted content can reach a model with access to tools or data, and explains how to fix them. Turn it on in code scanning settings.'

describe.each([
  { language: '简体', bundle: zhCN, tw: false },
  { language: '繁体', bundle: zhTW, tw: true }
])('安全产品、开源赞助和定价公开页补漏（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const expected = (cn: string, tw: string) => (locale.tw ? tw : cn)

  function mount(path: string, body: string, title: string): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = `<main><react-app app-name="landing-pages" initial-path="${path}">${body}</react-app></main>`
    document.title = title
    expect(detectPages(new URL(location.href))).toEqual(
      path === '/pricing' ? ['common', 'new'] : path === '/open-source/sponsors' ? ['common', 'sponsors'] : ['common']
    )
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

  it('代码安全页的实际长 FAQ、警报分配说明、指标和导航属性均译出', () => {
    const t = mount(
      '/security/advanced-security/code-security',
      `<nav aria-label="Navigation menu. Current page: Code Security"></nav><h4>What is AI Scan?</h4><p id="faq">${AI_SCAN}</p><button>Hand the alert to Copilot</button><p>Assign one alert or up to 25 to Copilot. It explores the codebase, makes the change, and opens a draft pull request for a developer to review.</p><p id="count">100K+<!-- --> <span>Vulnerabilities fixed in six months</span></p>`,
      'GitHub Code Security · GitHub'
    )
    t.start()
    expect(document.title).toBe(expected('GitHub 代码安全 · GitHub', 'GitHub 程式碼安全性 · GitHub'))
    expect($('#faq').textContent).toContain(expected('AI 扫描默认关闭', 'AI 掃描預設關閉'))
    expect($('#faq').textContent).not.toMatch(/uses AI|generally available|write access/)
    expect($('button').textContent).toBe(expected('将警报交给 Copilot', '將警示交給 Copilot'))
    expect($('#count').textContent).toBe(expected('10 万+ 六个月内修复的漏洞数量', '10 萬+ 六個月內修復的漏洞數量'))
    expect($('nav').getAttribute('aria-label')).toBe(expected('导航菜单。当前页面：代码安全', '導覽功能表。目前頁面：程式碼安全性'))
    t.stop()
    expect($('#faq').textContent).toBe(AI_SCAN)
  })

  it('机密保护页的实际长 FAQ、公开监控和指标均译出', () => {
    const t = mount(
      '/security/advanced-security/secret-protection',
      `<h4>How does secret scanning detect secrets?</h4><p id="faq">${SECRET_SCAN}</p><h4>What is public monitoring?</h4><p id="count">91M<!-- --> <span>Repositories protected with secret scanning in 2025</span></p>`,
      'GitHub Secret Protection · GitHub'
    )
    t.start()
    expect(document.title).toBe(expected('GitHub 机密保护 · GitHub', 'GitHub 機密保護 · GitHub'))
    expect($('#faq').textContent).toContain(expected('组织自定义的机密类型', '組織自訂的機密類型'))
    expect($('#faq').textContent).not.toMatch(/Provider secrets|Generic secrets|precision/)
    expect($('h4').textContent).toBe(expected('机密扫描如何检测机密？', '機密掃描如何偵測機密？'))
    expect($('#count').textContent).toBe(expected('9100 万 2025 年受机密扫描保护的存储库数量', '9100 萬 2025 年受機密掃描保護的儲存庫數量'))
    t.stop()
    expect($('#faq').textContent).toBe(SECRET_SCAN)
  })

  it('赞助项目卡片标题与说明翻译，保留项目名、人名和链接', () => {
    const t = mount(
      '/open-source/sponsors',
      '<p id="amount">$40M+</p><span id="name">Azmat Yuhanna</span><span id="project">cURL</span><a id="link" href="https://curl.se">A command line tool and library for transferring data with URL syntax</a><p id="copy">cURL is included in almost every modern device–smartphones, cars, TVs, laptops, servers, consoles, printers, and beyond.</p>',
      'GitHub Sponsors · GitHub'
    )
    const link = $('#link')
    t.start()
    expect(document.title).toBe(expected('GitHub 赞助 · GitHub', 'GitHub 贊助 · GitHub'))
    expect($('#amount').textContent).toBe(expected('4000 万美元+', '4000 萬美元+'))
    expect(link.textContent).toBe(expected('使用 URL 语法传输数据的命令行工具和库', '使用 URL 語法傳輸資料的命令列工具與程式庫'))
    expect($('#copy').textContent).toContain(expected('智能手机', '智慧型手機'))
    expect($('#project').textContent).toBe('cURL')
    expect($('#name').textContent).toBe('Azmat Yuhanna')
    expect($('#link')).toBe(link)
    expect(link.getAttribute('href')).toBe('https://curl.se')
  })

  it('定价页的浏览器标题、方案权益、产品和公益方案译出', () => {
    const t = mount(
      '/pricing',
      '<h1>Try the Copilot-powered platform</h1><div aria-label="Includes">Includes:</div><p>Everything from Free, plus:</p><p>Everything from Team, plus:</p><span>GitHub Copilot access</span><span>Agent governance</span><a>GitHub sandbox</a><a>Git Large File Storage</a><h2>Students and teachers</h2><p>We’ve partnered with industry leaders to give students and teachers free access to the best developer tools—for the school year and beyond.</p><p id="storage">2GB<br>Free for public repositories</p>',
      'GitHub plans and pricing · GitHub'
    )
    t.start()
    expect(document.title).toBe(expected('GitHub 方案与定价 · GitHub', 'GitHub 方案與定價 · GitHub'))
    expect($('h1').textContent).toBe(expected('试用 Copilot 驱动的平台', '試用 Copilot 驅動的平台'))
    expect($('[aria-label]').getAttribute('aria-label')).toBe('包含')
    expect($('main').textContent).not.toMatch(
      /Everything from|Agent governance|GitHub sandbox|Large File Storage|Students and teachers|We’ve partnered/
    )
    expect($('#storage').firstChild?.textContent).toBe('2 GB')
    t.stop()
    expect(document.title).toBe('GitHub plans and pricing · GitHub')
    expect($('#storage').firstChild?.textContent).toBe('2GB')
  })

  it('风险评估横幅整句翻译，加粗节点保留身份且停用时原文恢复', () => {
    const source =
      'Evaluate exposure to application vulnerabilities and leaked secrets in your codebase with our free risk assessment tool.'
    const t = mount(
      '/security/advanced-security/code-security',
      '<h3 id="risk"><b id="bold">Evaluate exposure to application vulnerabilities and leaked secrets</b> in your codebase with our free risk assessment tool.</h3>',
      ''
    )
    const bold = $('#bold')
    t.start()
    expect($('#risk').textContent).toBe(
      expected(
        '要评估代码库面临的应用漏洞和机密泄露风险，可使用我们的免费风险评估工具。',
        '要評估程式碼基底面臨的應用程式漏洞和機密外洩風險，可使用我們的免費風險評估工具。'
      )
    )
    expect($('#bold')).toBe(bold)
    t.stop()
    expect($('#risk').textContent).toBe(source)
  })

  it('指标只在对应产品营销容器内翻译，同形的区域外文字保持原样', () => {
    const t = mount('/security/advanced-security/code-security', '<span id="inside">1.5M</span><span id="other-product">91M</span>', '')
    document.body.insertAdjacentHTML('beforeend', '<aside><span id="outside">1.5M</span><span id="outside-price">$40M+</span></aside>')
    t.start()
    expect($('#inside').textContent).toBe(expected('150 万', '150 萬'))
    expect($('#other-product').textContent).toBe('91M')
    expect($('#outside').textContent).toBe('1.5M')
    expect($('#outside-price').textContent).toBe('$40M+')
  })

  it('异步插入的 AI 应用安全长段落可译出并恢复', async () => {
    const t = mount('/security/advanced-security/code-security', '<div id="faq-list"></div>', '')
    t.start()
    const p = document.createElement('p')
    p.textContent = AI_RISKS
    $('#faq-list').append(p)
    await settle()
    expect(p.textContent).toContain(expected('间接提示注入', '間接提示注入'))
    expect(p.textContent).not.toContain('sensitive information disclosure')
    t.stop()
    expect(p.textContent).toBe(AI_RISKS)
  })

  it('用户正文、代码和输入内容不会因营销页长句词条受到改写', () => {
    const t = mount(
      '/security/advanced-security/code-security',
      `<article class="markdown-body" id="user">${AI_SCAN}</article><pre><code id="code">${SECRET_SCAN}</code></pre><textarea id="input">${AI_RISKS}</textarea>`,
      ''
    )
    t.start()
    expect($('#user').textContent).toBe(AI_SCAN)
    expect($('#code').textContent).toBe(SECRET_SCAN)
    expect(($('#input') as HTMLTextAreaElement).value).toBe(AI_RISKS)
  })

  it('异步插入的定价附加产品可译出并保留卡片链接', async () => {
    const t = mount('/pricing', '<section id="addons"></section>', '')
    t.start()
    const article = document.createElement('article')
    article.innerHTML =
      '<a id="product" href="https://docs.github.com/billing/concepts/product-billing/cloud-and-local-sandboxes">GitHub sandbox</a><p>Run Copilot agent workflows in isolated, resumable cloud environments.</p><a>See pricing details</a>'
    const product = article.querySelector('a')!
    $('#addons').append(article)
    await settle()
    expect(product.textContent).toBe(expected('GitHub 沙盒', 'GitHub 沙箱'))
    expect(article.textContent).not.toMatch(/Run Copilot|See pricing details/)
    expect($('#product')).toBe(product)
    expect(product.getAttribute('href')).toBe('https://docs.github.com/billing/concepts/product-billing/cloud-and-local-sandboxes')
  })
})
