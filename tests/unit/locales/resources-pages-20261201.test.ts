import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { mergeDictionaries } from '../../../src/locales/zh-CN/helpers'
import cnCommon from '../../../src/locales/zh-CN/common'
import cnPages from '../../../src/locales/zh-CN/common/resources-pages'
import { zhCN } from '../../../src/locales/zh-CN'
import twCommon from '../../../src/locales/zh-TW/common'
import twPages from '../../../src/locales/zh-TW/common/resources-pages'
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

describe.each(['zh-CN', 'zh-TW'] as const)('%s 资源中心实际公共页面', language => {
  it('首页标题、学习资源和带品牌名的长引导翻译', () => {
    start(
      '/resources',
      '<react-app initial-path="/resources"><main><span>GitHub Resources</span><h1>Find it. Learn it. Build it.</h1><p>Find guides, examples, and answers to keep building—from your first pull request to your next AI project.</p><h2>Open a repo. Let\'s Build.</h2><p>Fork a real project, give GitHub Copilot a task, and take a feature from idea to merge. Learn by doing in 30 minutes or less.</p><a id="newsletter" href="https://www.linkedin.com/newsletters/">Subscribe to Branching Out, GitHub\'s LinkedIn newsletter.</a></main></react-app>',
      language,
      'Resources to help you build, secure,  and scale with GitHub · GitHub'
    )
    expect(document.title).toBe(
      language === 'zh-CN' ? '帮助你使用 GitHub 构建、保护和扩展的资源 · GitHub' : '協助你使用 GitHub 建置、保護與擴充的資源 · GitHub'
    )
    expect(document.querySelector('h1')?.textContent).toBe(language === 'zh-CN' ? '探索。学习。构建。' : '探索。學習。建置。')
    expect(document.querySelector('main')?.textContent).not.toMatch(/Find guides|Open a repo|Fork a real project|Subscribe to/)
    expect(document.querySelector('main')?.textContent).toContain('GitHub Copilot')
    expect(document.querySelector('#newsletter')?.textContent).toContain('Branching Out')
    expect(document.querySelector('#newsletter')?.textContent).toContain('LinkedIn')
    expect(document.querySelector('#newsletter')?.getAttribute('href')).toBe('https://www.linkedin.com/newsletters/')
  })

  it('文章页标题、技术文章卡片及完整长摘要翻译', () => {
    start(
      '/resources/articles',
      '<react-app initial-path="/resources/articles"><main><h1>GitHub Articles</h1><article><a id="sast" href="/resources/articles/security/what-is-sast">What is static application security testing (SAST)?</a><p>SAST enables developers to uncover security threats earlier in the development process, thereby safeguarding an application’s successful deployment.</p></article><article><a id="orchestration" href="/resources/articles/ai/what-is-ai-agent-orchestration">What is AI agent orchestration?</a><p id="summary">AI agent orchestration is the process of coordinating multiple autonomous AI agents to work together toward shared goals. It provides a control layer for managing execution, context, and collaboration across agents, ensuring tasks are completed efficiently, securely, and at scale.</p></article><article><a>SRE vs DevOps</a><p id="devops">DevOps and site reliability engineering (SRE) are practices that work together to help development teams build , implement, and optimize products. Together they help people work toward a common goal by managing different development processes. Owning different parts of the process means there are differences in the way they operate, provide support, and utilize tools.</p></article></main></react-app>',
      language,
      'GitHub Articles • Technical Guides, Developer Insights & Best Practices · GitHub · GitHub'
    )
    expect(document.title).not.toMatch(/Articles|Technical Guides|Developer Insights|Best Practices/)
    expect(document.querySelector('#sast')?.textContent).toContain('(SAST)')
    expect(document.querySelector('#sast')?.getAttribute('href')).toBe('/resources/articles/security/what-is-sast')
    expect(document.querySelector('#summary')?.textContent).not.toMatch(/AI agent orchestration|It provides/)
    expect(document.querySelector('#devops')?.textContent).not.toMatch(/DevOps and|Owning different/)
    expect(document.querySelector('#devops')?.textContent).toContain('(SRE)')
  })

  it('短筛选项仅在资源页应用内翻译', () => {
    start(
      '/resources/use-cases',
      '<react-app initial-path="/resources/use-cases"><main><aside id="filters"><h2>Topic</h2><label>DevOps</label><h2>Format</h2><label>Individual</label><label>IT / Admin</label><label>Engineering leader</label><label>Core workflows</label></aside></main></react-app><section id="elsewhere"><span>Topic</span><span>DevOps</span><span>Format</span><span>Individual</span></section>',
      language
    )
    expect(document.querySelector('#filters')?.textContent).not.toMatch(/Topic|DevOps|Format|Individual|Engineering leader|Core workflows/)
    expect(document.querySelector('#filters')?.textContent).toContain(language === 'zh-CN' ? 'IT / 管理员' : 'IT / 管理員')
    expect(Array.from(document.querySelectorAll('#elsewhere span'), el => el.textContent)).toEqual([
      'Topic',
      'DevOps',
      'Format',
      'Individual'
    ])
  })

  it('使用场景标题与后插入的MCP、BYOK卡片保留技术名称和链接', () => {
    start(
      '/resources/use-cases',
      '<react-app initial-path="/resources/use-cases"><main><h1>Yes, you can do that with the GitHub Copilot app</h1><p>Move from your first prompt to orchestrating end-to-end agentic workflows.</p><div id="cards"></div></main></react-app>',
      language,
      'GitHub Copilot App: Build with Agentic Workflows · GitHub'
    )
    expect(document.title).toBe(
      language === 'zh-CN'
        ? 'GitHub Copilot 应用：使用智能体工作流构建 · GitHub'
        : 'GitHub Copilot 應用程式：使用代理式工作流程建置 · GitHub'
    )
    document.querySelector('#cards')!.innerHTML =
      '<article><h3><a id="mcp" href="https://docs.github.com/copilot/customizing-copilot/extending-the-capabilities-of-github-copilot-in-your-organization">Connecting internal data via MCP</a></h3><p>Extend the app\'s brain. Learn how to use the Model Context Protocol to connect agents securely to your internal APIs, Jira, or Confluence.</p></article><article><h3>Using your own models (BYOK)</h3><p>Learn how to configure Bring Your Own Key (BYOK) so your teams can use custom LLMs and route inference through internal gateways.</p><a>Setup BYOK</a></article>'
    translator!.flush()
    expect(document.querySelector('#cards')?.textContent).not.toMatch(
      /Connecting internal|Extend the app|Using your own|Learn how to configure|Setup BYOK/
    )
    expect(document.querySelector('#cards')?.textContent).toContain('Jira')
    expect(document.querySelector('#cards')?.textContent).toContain('Confluence')
    expect(document.querySelector('#cards')?.textContent).toContain('(BYOK)')
    expect(document.querySelector('#mcp')?.getAttribute('href')).toBe(
      'https://docs.github.com/copilot/customizing-copilot/extending-the-capabilities-of-github-copilot-in-your-organization'
    )
  })

  it('资源页嵌入的用户正文和代码保持原文', () => {
    start(
      '/resources/use-cases',
      '<react-app initial-path="/resources/use-cases"><main><h2>Write your first prompt</h2><div class="markdown-body"><p id="user">Write your first prompt</p></div><pre><code>Setup BYOK</code></pre></main></react-app>',
      language
    )
    expect(document.querySelector('h2')?.textContent).toBe(language === 'zh-CN' ? '编写第一个提示' : '撰寫第一個提示')
    expect(document.querySelector('#user')?.textContent).toBe('Write your first prompt')
    expect(document.querySelector('code')?.textContent).toBe('Setup BYOK')
  })
})
