import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const url = '/resources/articles/devops-tools-comparison'
const bundles = { 'zh-CN': zhCN, 'zh-TW': zhTW }
let translator: Translator | undefined
let originalHref: string

beforeEach(() => {
  originalHref = window.location.href
})

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  window.history.replaceState(null, '', originalHref)
})

describe.each(['zh-CN', 'zh-TW'] as const)('%s DevOps 工具比较文章', language => {
  it('翻译选择 GitHub 的介绍、平台对比与迁移 FAQ', () => {
    window.history.replaceState(null, '', url)
    document.body.innerHTML = `<main class="font-mktg"><react-app app-name="resources" initial-path="${url}"><div data-target="react-app.reactRoot">
      <h2 id="why">Why teams choose GitHub</h2>
      <h3 id="standard">The gold standard for building software:</h3>
      <p id="reason">Choosing GitHub means choosing the industry standard—ensuring developers spend their first day shipping code, not learning a new interface. Issues, pull requests, code review—all in the place your team already wants to work.</p>
      <h3 id="automation">Automation without the overhead:</h3>
      <p id="workflow">If you can dream it, Actions can ship it. Access thousands of pre-built CI/CD workflows to build, test, and deploy in minutes. Spend less time managing your pipeline and more time writing what matters.</p>
      <table><tr><th>Automation and CI/CD</th><td>GitHub Actions</td><td>Integrated CI/CD with Auto DevOps</td></tr></table>
      <details><summary id="faq">Frequently asked questions</summary></details>
    </div></react-app></main>`
    translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
    translator.start()

    expect(document.querySelector('#why')?.textContent).toBe(language === 'zh-CN' ? '团队选择 GitHub 的原因' : '團隊選擇 GitHub 的原因')
    expect(document.querySelector('#standard')?.textContent).toBe(language === 'zh-CN' ? '构建软件的行业标杆：' : '打造軟體的業界標竿：')
    expect(document.querySelector('#reason')?.textContent).toContain(language === 'zh-CN' ? '选择 GitHub 就是选择行业标准' : '選擇 GitHub 就是選擇業界標準')
    expect(document.querySelector('#automation')?.textContent).toBe(language === 'zh-CN' ? '自动化而无需额外负担：' : '自動化，無須額外負擔：')
    expect(document.querySelector('#workflow')?.textContent).toContain(language === 'zh-CN' ? '只要你能想到' : '只要你想得到')
    expect(document.querySelector('th')?.textContent).toBe(language === 'zh-CN' ? '自动化和 CI/CD' : '自動化和 CI/CD')
    expect(document.querySelector('#faq')?.textContent).toBe(language === 'zh-CN' ? '常见问题' : '常見問題')
  })

  it('翻译文章标题、正文、对比表和 FAQ，并将词条限制在当前文章', () => {
    window.history.replaceState(null, '', url)
    document.body.innerHTML = `<main class="font-mktg"><react-app app-name="resources" initial-path="${url}"><div data-target="react-app.reactRoot">
      <h1>GitHub vs. GitLab and other DevOps tools</h1>
      <h2>Home to 180M+ developers worldwide</h2>
      <table><tr><th>Use case</th><th>GitHub</th><th>GitLab</th></tr>
      <tr><td>Desktop, mobile, CLI</td><td><a href="https://desktop.github.com/">Native desktop app</a> for macOS and Windows</td></tr></table>
      <details><summary>How rich is GitHub’s documentation and where can I find it?</summary></details>
    </div></react-app></main><p id="outside">GitHub vs GitLab</p>`
    const links = Array.from(document.querySelectorAll('a'), link => link.getAttribute('href'))
    translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
    translator.start()

    expect(document.querySelector('h1')?.textContent).toBe(
      language === 'zh-CN' ? 'GitHub 与 GitLab 及其他开发运维工具的比较' : 'GitHub 與 GitLab 及其他 DevOps 工具比較'
    )
    expect(document.querySelector('h2')?.textContent).toBe(
      language === 'zh-CN' ? '全球一亿八千多万开发者的家园' : '全球一億八千多萬名開發者的家園'
    )
    expect(document.querySelector('th')?.textContent).toBe(language === 'zh-CN' ? '使用场景' : '使用情境')
    expect(document.querySelector('td a')?.textContent).toBe(language === 'zh-CN' ? '原生桌面应用' : '原生桌面應用程式')
    expect(document.querySelector('details summary')?.textContent).toBe(
      language === 'zh-CN' ? 'GitHub 的文档内容丰富吗？我可以在哪里查阅？' : 'GitHub 的文件內容豐富嗎？可以在哪裡查閱？'
    )
    expect(document.querySelector('#outside')?.textContent).toBe('GitHub vs GitLab')
    expect(Array.from(document.querySelectorAll('a'), link => link.getAttribute('href'))).toEqual(links)
  })
})
