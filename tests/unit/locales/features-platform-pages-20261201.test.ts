import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { PageDictionary, PageKey } from '../../../src/core/types'
import cnActions from '../../../src/locales/zh-CN/features/actions'
import cnAi from '../../../src/locales/zh-CN/features/ai'
import cnCodeQuality from '../../../src/locales/zh-CN/features/code-quality'
import cnCodespaces from '../../../src/locales/zh-CN/features/codespaces'
import { zhCN } from '../../../src/locales/zh-CN/index'
import twActions from '../../../src/locales/zh-TW/features/actions'
import twAi from '../../../src/locales/zh-TW/features/ai'
import twCodeQuality from '../../../src/locales/zh-TW/features/code-quality'
import twCodespaces from '../../../src/locales/zh-TW/features/codespaces'
import { zhTW } from '../../../src/locales/zh-TW/index'

const PAGES: readonly PageKey[] = ['common', 'features']
const dictionaries = {
  'zh-CN': [cnCodespaces, cnCodeQuality, cnActions, cnAi],
  'zh-TW': [twCodespaces, twCodeQuality, twActions, twAi]
} as const
type Language = keyof typeof dictionaries

function matcherFor(language: Language) {
  return createMatcher([
    ...(language === 'zh-CN' ? zhCN : zhTW),
    ...dictionaries[language].map(dictionary => ['features', dictionary] as const)
  ])
}

describe('四个功能介绍页词条', () => {
  it.each(['zh-CN', 'zh-TW'] as const)('全部新增长短词条在功能介绍页命中：%s', language => {
    const matcher = matcherFor(language)
    for (const dictionary of dictionaries[language]) {
      for (const [source, expected] of Object.entries(dictionary.scoped)) {
        expect(matcher.translate(source, PAGES), source).toBe(expected)
      }
    }
  })

  it('简繁体词条键和原生规则保持一致', () => {
    for (const [index, cn] of dictionaries['zh-CN'].entries()) {
      const tw = dictionaries['zh-TW'][index]!
      expect(Object.keys(cn.scoped)).toEqual(Object.keys(tw.scoped))
      expect((cn as PageDictionary).ignore).toEqual((tw as PageDictionary).ignore)
    }
  })

  it.each(['zh-CN', 'zh-TW'] as const)('短营销词不泄漏到存储库页面，代码和品牌不收录：%s', language => {
    const matcher = createMatcher(dictionaries[language].map(dictionary => ['features', dictionary] as const))
    for (const source of ['Hosted runners', 'Contact Sales', 'Start learning', 'Start training', "What's included"]) {
      expect(matcher.translate(source, ['common', 'repository'])).toBeUndefined()
    }
    for (const source of [
      'GitHub',
      'Copilot',
      'Visual Studio Code',
      'JetBrains IDE',
      'JupyterLab',
      'GITHUB_TOKEN',
      'docker-compose',
      'A',
      'An'
    ]) {
      expect(matcher.translate(source, PAGES)).toBeUndefined()
    }
  })
})

describe('功能介绍页实际 DOM 结构', () => {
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
    window.history.replaceState(null, '', '/features/' + path)
    document.body.innerHTML = html
    expect(detectPages(window.location)).toEqual(PAGES)
    translator = createTranslator({ matcher: matcherFor(language), host: window, timeLang: language === 'zh-TW' ? 'zh-TW' : 'zh-Hans' })
    translator.start()
  }

  it.each([
    [
      'zh-CN',
      'codespaces',
      'GitHub Codespaces · Cloud Development Environment · GitHub · GitHub',
      'GitHub 代码空间 · 云开发环境 · GitHub · GitHub'
    ],
    [
      'zh-TW',
      'codespaces',
      'GitHub Codespaces · Cloud Development Environment · GitHub · GitHub',
      'GitHub 程式碼空間 · 雲端開發環境 · GitHub · GitHub'
    ],
    ['zh-CN', 'code-quality', 'GitHub Code Quality · GitHub', 'GitHub 代码质量 · GitHub'],
    ['zh-TW', 'code-quality', 'GitHub Code Quality · GitHub', 'GitHub 程式碼品質 · GitHub'],
    [
      'zh-CN',
      'actions',
      'GitHub Actions · CI/CD and automations · Agentic Workflows · Workflows · GitHub',
      'GitHub 操作 · CI/CD 与自动化 · 智能体工作流 · 工作流 · GitHub'
    ],
    [
      'zh-TW',
      'actions',
      'GitHub Actions · CI/CD and automations · Agentic Workflows · Workflows · GitHub',
      'GitHub 動作 · CI/CD 與自動化 · 代理工作流程 · 工作流程 · GitHub'
    ],
    ['zh-CN', 'ai', 'GitHub AI · AI built into every step of your workflow · GitHub', 'GitHub AI · 让 AI 融入工作流的每一步 · GitHub'],
    ['zh-TW', 'ai', 'GitHub AI · AI built into every step of your workflow · GitHub', 'GitHub AI · 讓 AI 融入工作流程的每一步 · GitHub']
  ] as const)('实际页面标题：%s / %s', (language, path, source, expected) => {
    document.title = source
    start(path, '<main></main>', language)
    expect(document.title).toBe(expected)
    translator!.stop()
    expect(document.title).toBe(source)
  })

  it.each(['zh-CN', 'zh-TW'] as const)('代码空间 FAQ 中被 React 注释拆开的短句和完整长段落：%s', language => {
    start(
      'codespaces',
      '<main><p id="template">A <!-- -->template<!-- -->.</p>' +
        '<p id="pull">An <!-- -->open pull request<!-- --> to explore work-in-progress</p>' +
        '<p id="ide">In beta, can you also use your <!-- -->JetBrains IDE<!-- --> or <!-- -->JupyterLab</p>' +
        '<p id="individual">Codespaces is available for developers in every organization, and under the control of the organization who pays for the user\'s codespace. All personal (individual) GitHub.com accounts include a quota of free usage each month, which organizations can enable (see the next question) for their private and internal repositories. GitHub will provide users in the free plan 120 core hours or 60 hours of run time on a 2 core codespace, plus 15 GB of storage each month. See how it\'s balanced on the <!-- -->billing page<!-- -->.</p>' +
        '<p id="maintainers">Codespaces provides both maintainers and contributors with <!-- -->generous free monthly usage<!-- -->.</p></main>',
      language
    )
    expect(document.querySelector('#template')?.textContent).toBe(language === 'zh-CN' ? '使用模板。' : '使用範本。')
    expect(document.querySelector('#pull')?.textContent).toBe(
      language === 'zh-CN' ? '通过打开的拉取请求探索进行中的工作' : '透過開啟的提取要求探索進行中的工作'
    )
    expect(document.querySelector('#ide')?.textContent).toBe(
      language === 'zh-CN' ? '在测试版中，也可以使用 JetBrains IDE 或 JupyterLab' : '在測試版中，也可以使用 JetBrains IDE 或 JupyterLab'
    )
    const individual = document.querySelector('#individual')?.textContent
    expect(individual).toContain(language === 'zh-CN' ? '免费计划用户每月可获得 120 核心小时' : '免費方案使用者每月可獲得 120 核心時數')
    expect(individual).not.toMatch(/Codespaces is available|billing page|core hours/)
    expect(document.querySelector('#maintainers')?.textContent).toBe(
      language === 'zh-CN' ? '代码空间为维护者和贡献者提供充足的每月免费用量。' : '程式碼空間為維護者和貢獻者提供充足的每月免費用量。'
    )
    translator!.stop()
    expect(document.querySelector('#template')?.innerHTML).toBe('A <!-- -->template<!-- -->.')
    expect(document.querySelector('#individual')?.textContent).toContain('billing page.')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('代码空间学生 FAQ 保留链接结构和地址：%s', language => {
    start(
      'codespaces',
      '<main><p id="student">Codespaces is available for free to students as part of the GitHub Student Developer Pack. Learn more about how to sign up and start using Codespaces and other GitHub products with <a href="https://github.com/education/students?locale=en-US">GitHub Education for students</a>.  </p></main>',
      language
    )
    expect(document.querySelector('#student')?.textContent).toContain(language === 'zh-CN' ? '免费使用代码空间' : '免費使用程式碼空間')
    expect(document.querySelector('#student a')?.textContent).toBe(
      language === 'zh-CN' ? '面向学生的 GitHub 教育' : '適用於學生的 GitHub 教育'
    )
    expect(document.querySelector('#student a')?.getAttribute('href')).toBe('https://github.com/education/students?locale=en-US')
    expect(document.querySelector('#student')?.textContent?.trim().endsWith('。')).toBe(true)
  })

  it.each(['zh-CN', 'zh-TW'] as const)('代码质量计价的数字嵌套不变，长 FAQ 与学习链接翻译：%s', language => {
    start(
      'code-quality',
      '<main><p id="price"><span><span>$</span><span>10</span><span>USD</span></span><span>per committer / month + usage</span></p>' +
        '<p id="security">GitHub Advanced Security covers security: Code Security finds vulnerabilities, and Secret Protection finds exposed credentials. Code Quality covers maintainability, reliability, and coverage, and the two disciplines work together. Quality issues are where vulnerabilities can hide, so cleaner code gives your security team less to reason about. Code Quality and Code Security run on the same CodeQL engine, and both report through one Security and quality overview.</p>' +
        '<p id="learning">The GitHub Code Quality learning pathway walks through enabling checks, setting rulesets, fixing findings with Autofix, and reading the dashboards. <a href="https://learn.github.com/learning-pathways/github-code-quality">Start the pathway</a>.</p></main>',
      language
    )
    expect(document.querySelectorAll('#price span span')).toHaveLength(3)
    expect(document.querySelectorAll('#price span span')[1]?.textContent).toBe('10')
    expect(document.querySelector('#price')?.textContent).toContain('每位提交者每月')
    expect(document.querySelector('#security')?.textContent).toContain('使用相同的 CodeQL 引擎')
    expect(document.querySelector('#security')?.textContent).not.toContain('GitHub Advanced Security covers')
    expect(document.querySelector('#learning a')?.textContent).toBe(language === 'zh-CN' ? '开始学习路径' : '開始學習路徑')
    expect(document.querySelector('#learning a')?.getAttribute('href')).toBe(
      'https://learn.github.com/learning-pathways/github-code-quality'
    )
  })

  it.each(['zh-CN', 'zh-TW'] as const)('操作页分段介绍与客户引言翻译，人名及代码内容保留：%s', language => {
    const quote =
      '<figure class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><blockquote><span><b>Actions is an exciting development and unlocks so much potential beyond CI/CD.</b> It promises to streamline our workflows for a variety of tasks, from deploying our websites to querying the GitHub API for custom status reports to standard CI builds.</span></blockquote><figcaption>Ralf Gommers<span>SciPy maintainer</span><span>Code Quality</span></figcaption></figure>'
    start(
      'actions',
      '<main><p id="connect">GitHub Actions connects all of your tools<!-- --> to automate every step of your development workflow. </p>' +
        '<react-app initial-path="/features/actions">' +
        quote +
        '</react-app>' +
        '<pre><code>Get started for free</code></pre><article class="markdown-body"><p>Start training</p></article><h3>Built in secret store</h3></main>',
      language
    )
    expect(document.querySelector('#connect')?.textContent).toBe(
      language === 'zh-CN'
        ? 'GitHub 操作连接你的所有工具，让开发工作流的每一步都实现自动化。'
        : 'GitHub 動作連結你的所有工具，讓開發工作流程的每一步都實現自動化。'
    )
    expect(document.querySelector('blockquote')?.textContent).not.toMatch(/Actions is an exciting|It promises to/)
    expect(document.querySelector('figcaption')?.textContent).toContain('Ralf Gommers')
    expect(document.querySelector('figcaption')?.textContent).toContain('SciPy')
    expect(document.querySelector('code')?.textContent).toBe('Get started for free')
    expect(document.querySelector('article')?.textContent).toBe('Start training')
    expect(document.querySelector('h3')?.textContent).toBe(language === 'zh-CN' ? '内置机密存储' : '內建機密儲存')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('证言保护只作用于已核对的页面容器：%s', language => {
    start(
      'copilot',
      '<main><react-app initial-path="/features/copilot"><figure class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><p>Get started for free</p></figure></react-app></main>',
      language
    )
    expect(document.querySelector('figure p')?.textContent).toBe(language === 'zh-CN' ? '免费开始使用' : '免費開始使用')
  })

  it.each(['zh-CN', 'zh-TW'] as const)('AI 页带换行的标题、数值和异步追加的资源卡片：%s', language => {
    start(
      'ai',
      '<main><h1>AI for every step of your workflow<br></h1>' +
        '<p id="metric">1.9M<!-- --> <span>avg monthly contributions to AI projects on GitHub</span></p><section id="resources"></section></main>',
      language
    )
    expect(document.querySelector('h1')?.textContent).toBe(
      language === 'zh-CN' ? '为工作流的每一步提供 AI 助力' : '為工作流程的每一步提供 AI 協助'
    )
    expect(document.querySelectorAll('h1 br')).toHaveLength(1)
    expect(document.querySelector('#metric')?.textContent?.replace(/\s+/g, '')).toBe(
      language === 'zh-CN' ? '190万次面向GitHubAI项目的月均贡献' : '190萬次對GitHubAI專案的每月平均貢獻'
    )
    document.querySelector('#resources')!.innerHTML =
      '<h3><a href="https://docs.github.com/en/copilot/tutorials">Copilot Tutorials</a></h3><p>Build skills and knowledge about GitHub Copilot through examples and hands-on activities.</p><a href="/skills">Start learning</a>'
    translator!.flush()
    expect(document.querySelector('#resources h3')?.textContent).toBe(language === 'zh-CN' ? 'Copilot 教程' : 'Copilot 教學課程')
    expect(document.querySelector('#resources p')?.textContent).not.toContain('Build skills and knowledge')
    expect(document.querySelector('#resources a')?.getAttribute('href')).toBe('https://docs.github.com/en/copilot/tutorials')
    translator!.stop()
    expect(document.querySelector('#metric')?.textContent).toBe('1.9M avg monthly contributions to AI projects on GitHub')
    expect(document.querySelector('#resources h3')?.textContent).toBe('Copilot Tutorials')
  })
})
