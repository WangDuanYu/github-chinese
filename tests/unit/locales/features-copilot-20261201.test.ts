import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { PageKey } from '../../../src/core/types'
import cnFeatures from '../../../src/locales/zh-CN/features'
import { zhCN } from '../../../src/locales/zh-CN/index'
import twFeatures from '../../../src/locales/zh-TW/features'
import { zhTW } from '../../../src/locales/zh-TW/index'

const PAGES: readonly PageKey[] = ['common', 'features']
const bundles = {
  'zh-CN': zhCN,
  'zh-TW': zhTW
} as const
type Language = keyof typeof bundles

function matcherFor(language: Language) {
  return createMatcher(bundles[language])
}

describe('Copilot 功能介绍页反馈 2026-12-01', () => {
  it.each([
    ['zh-CN', 'Compare features', '比较功能'],
    ['zh-TW', 'Compare features', '比較功能'],
    ['zh-CN', 'Total GitHub AI Credits', 'GitHub AI 总额度'],
    ['zh-TW', 'Total GitHub AI Credits', 'GitHub AI 點數總額'],
    ['zh-CN', 'Supported environments', '支持的环境'],
    ['zh-TW', 'Supported environments', '支援的環境'],
    ['zh-CN', 'Not included', '不包含'],
    ['zh-TW', 'Not included', '不包含'],
    ['zh-CN', 'Assign work to Copilot and it creates a pull request', '将工作分配给 Copilot 由它创建拉取请求'],
    ['zh-TW', 'Assign work to Copilot and it creates a pull request', '將工作指派給 Copilot 由它建立拉取請求'],
    ['zh-CN', 'Use Copilot from your terminal', '在终端中使用 Copilot'],
    ['zh-TW', 'Use Copilot from your terminal', '在終端機中使用 Copilot'],
    ['zh-CN', 'Additional features', '其他功能'],
    ['zh-TW', 'Additional features', '其他功能'],
    ['zh-CN', 'Frequently asked questions', '常见问题'],
    ['zh-TW', 'Frequently asked questions', '常見問題']
  ] as const)('计划比较表词条 %s：%s', (language, source, expected) => {
    expect(matcherFor(language).translate(source, PAGES)).toBe(expected)
  })

  it.each([
    ['Ai coding agent', 'AI 编码智能体', 'AI 程式開發代理'],
    ['GitHub Copilot Desktop App', 'GitHub Copilot 桌面应用', 'GitHub Copilot 桌面應用程式'],
    ['Download for Windows (x64)', '下载 Windows 版（x64）', '下載 Windows 版（x64）'],
    ['Download for Windows (ARM)', '下载 Windows 版（ARM）', '下載 Windows 版（ARM）'],
    ['Download for macOS (Intel)', '下载 macOS 版（Intel）', '下載 macOS 版（Intel）'],
    ['Download for macOS (Silicon)', '下载 macOS 版（Apple 芯片）', '下載 macOS 版（Apple 晶片）'],
    ['Download for Linux', '下载 Linux 版', '下載 Linux 版'],
    ['Install with Homebrew', '使用 Homebrew 安装', '使用 Homebrew 安裝'],
    ['Install with WinGet', '使用 WinGet 安装', '使用 WinGet 安裝'],
    ['Play video', '播放视频', '播放影片'],
    ['Pause video', '暂停视频', '暫停影片'],
    ['Work with Copilot from task to merge', '与 Copilot 协作完成从任务到合并的全流程', '與 Copilot 協作完成從任務到合併的完整流程'],
    ['Run tasks in parallel', '并行运行任务', '平行執行任務'],
    ['Explore agent delegation', '了解智能体委派', '探索代理委派'],
    ['Continue work across surfaces', '跨界面继续工作', '跨介面繼續工作'],
    ['Create an automation', '创建自动化任务', '建立自動化任務'],
    ['Explore Copilot code review', '了解 Copilot 代码审查', '探索 Copilot 程式碼審查'],
    ['Use the right model for each task', '为每项任务选用合适的模型', '為每項任務選用合適的模型'],
    ['Add cloud or local models', '添加云端或本地模型', '新增雲端或本機模型'],
    ['Use repository context', '使用存储库上下文', '使用儲存庫脈絡'],
    ['Add instructions or skills', '添加指令或技能', '新增指令或技能'],
    ['Explore Copilot connectors', '了解 Copilot 连接器', '探索 Copilot 連接器'],
    ['Get the most out of GitHub Copilot', '充分利用 GitHub Copilot', '充分運用 GitHub Copilot'],
    ['Pricing plans', '定价计划', '定價方案'],
    ['Everything in Pro+ and:', '包含专业增强版的所有功能，另加：', '包含專業增強版的所有功能，另加：'],
    ['Everything in Business and:', '包含商业版的所有功能，另加：', '包含商務版的所有功能，另加：'],
    ['$200 monthly total credits for Max', 'Max 每月总计 200 美元额度', 'Max 每月共 200 美元點數'],
    ['2,000 more credits per user', '每位用户额外获得 2,000 个额度', '每位使用者額外獲得 2,000 點'],
    ['What are GitHub AI Credits?', '什么是 GitHub AI 额度？', '什麼是 GitHub AI 點數？'],
    ['What happens when I hit my usage limit?', '达到用量上限后会怎样？', '達到用量上限後會如何？'],
    ['What personal data does GitHub Copilot process?', 'GitHub Copilot 会处理哪些个人数据？', 'GitHub Copilot 會處理哪些個人資料？'],
    ['Responsible AI', '负责任的 AI', '負責任的 AI'],
    ['Footnotes', '脚注', '註腳'],
    ['Data Protection Agreement', '数据保护协议', '資料保護協議'],
    [
      'Individual subscribers can opt out of having their data used for AI model training at any time through',
      '个人订阅者可随时通过以下地址选择不将自己的数据用于 AI 模型训练',
      '個人訂閱者可隨時透過以下網址選擇不將自己的資料用於 AI 模型訓練'
    ],
    [
      'These actions are available to Copilot users as described in the',
      'Copilot 用户可以按照以下声明所述执行这些操作',
      'Copilot 使用者可以依照以下聲明所述執行這些操作'
    ],
    ['Does GitHub Copilot support accessibility features?', 'GitHub Copilot 是否支持无障碍功能？', 'GitHub Copilot 是否支援無障礙功能？']
  ])('固定界面文案 %s', (source, cn, tw) => {
    expect(matcherFor('zh-CN').translate(source, PAGES)).toBe(cn)
    expect(matcherFor('zh-TW').translate(source, PAGES)).toBe(tw)
  })

  it.each(['zh-CN', 'zh-TW'] as const)('营销短词不进入仓库页面，品牌和命令保留：%s', language => {
    const features = language === 'zh-CN' ? cnFeatures : twFeatures
    const matcher = createMatcher([['features', features]])
    for (const text of ['Plans', 'USD', 'General', 'Unlimited', 'Run tasks in parallel']) {
      expect(matcher.translate(text, ['common', 'repository'])).toBeUndefined()
    }
    for (const text of ['GitHub Copilot', 'GitHub Copilot CLI', 'Max', 'Awesome GitHub Copilot', 'npm install -g @github/copilot', 's']) {
      expect(matcher.translate(text, PAGES)).toBeUndefined()
    }
  })
})

describe('Copilot 营销页实际节点结构', () => {
  let translator: Translator | undefined
  let originalHref: string
  let originalTitle: string

  beforeEach(() => {
    originalHref = window.location.href
    originalTitle = document.title
    window.history.replaceState(null, '', '/features/copilot')
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    document.title = originalTitle
    window.history.replaceState(null, '', originalHref)
  })

  function start(html: string, language: Language): void {
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: matcherFor(language) })
    translator.start()
  }

  it('功能子页继续使用既有路由', () => {
    expect(detectPages(window.location)).toEqual(PAGES)
  })

  it.each([
    ['zh-CN', '你的 AI 编码智能体', '下载 Windows 版（x64）', 'GitHub Copilot 应用下载选项'],
    ['zh-TW', '你的 AI 程式開發代理', '下載 Windows 版（x64）', 'GitHub Copilot 應用程式下載選項']
  ] as const)('标题、首屏下载按钮及其无障碍名称：%s', (language, title, download, label) => {
    document.title = 'GitHub Copilot · Your AI coding agent · GitHub · GitHub'
    start(
      '<main><h1>GitHub Copilot</h1><a id="download" href="/downloads/copilot/windows-x64"><span>Download for Windows (x64)</span></a>' +
        '<button id="options" aria-label="GitHub Copilot App download options"><span>GitHub Copilot App download options</span></button>' +
        '<video title="GitHub Copilot Desktop App"></video><button id="play" aria-label="Play video"></button></main>',
      language
    )
    expect(document.title).toBe('GitHub Copilot · ' + title + ' · GitHub · GitHub')
    expect(document.querySelector('h1')?.textContent).toBe('GitHub Copilot')
    expect(document.querySelector('#download')?.textContent).toBe(download)
    expect(document.querySelector('#download')?.getAttribute('href')).toBe('/downloads/copilot/windows-x64')
    expect(document.querySelector('#options')?.getAttribute('aria-label')).toBe(label)
    expect(document.querySelector('#options')?.textContent).toBe(label)
    expect(document.querySelector('#play')?.getAttribute('aria-label')).toBe(language === 'zh-CN' ? '播放视频' : '播放影片')
    expect(document.querySelector('video')?.getAttribute('title')).toBe(
      language === 'zh-CN' ? 'GitHub Copilot 桌面应用' : 'GitHub Copilot 桌面應用程式'
    )
    translator!.stop()
    expect(document.title).toBe('GitHub Copilot · Your AI coding agent · GitHub · GitHub')
    expect(document.querySelector('#options')?.getAttribute('aria-label')).toBe('GitHub Copilot App download options')
  })

  it.each([
    ['zh-CN', '包含商业版的所有功能，另加：', '每位用户 1,900 个额度', '下载 macOS 版（Apple 芯片）', '使用 npm 安装'],
    ['zh-TW', '包含商務版的所有功能，另加：', '每位使用者 1,900 點', '下載 macOS 版（Apple 晶片）', '使用 npm 安裝']
  ] as const)('切换企业定价、打开下载菜单后新插入的内容：%s', (language, summary, credits, download, install) => {
    start('<main><div id="pricing"></div><div id="menu"></div></main>', language)
    document.querySelector('#pricing')!.innerHTML =
      '<details><summary>Everything in Business and:</summary><ul><li>1,900 credits per user</li></ul></details>'
    document.querySelector('#menu')!.innerHTML =
      '<a href="/downloads/copilot/macos-arm64">Download for macOS (Silicon)</a><button>Install with npm</button>' +
      '<pre><code>npm install -g @github/copilot</code></pre>'
    translator!.flush()
    expect(document.querySelector('summary')?.textContent).toBe(summary)
    expect(document.querySelector('li')?.textContent).toBe(credits)
    expect(document.querySelector('#menu a')?.textContent).toBe(download)
    expect(document.querySelector('#menu button')?.textContent).toBe(install)
    expect(document.querySelector('#menu a')?.getAttribute('href')).toBe('/downloads/copilot/macos-arm64')
    expect(document.querySelector('code')?.textContent).toBe('npm install -g @github/copilot')
  })

  it.each([
    ['zh-CN', '无限次', '代码补全和下一处编辑建议', '美元', '每位用户/月'],
    ['zh-TW', '無限次', '程式碼自動完成與下一個編輯建議', '美元', '每位使用者／月']
  ] as const)('定价卡片保持数字、粗体和空粗体节点：%s', (language, unlimited, completion, currency, period) => {
    start(
      '<main><p id="price"><span>$10</span><span>USD</span><span>per user / month</span></p>' +
        '<li><svg aria-hidden="true"></svg><span><strong>Unlimited</strong> code completion and next edit suggestions<strong></strong></span></li></main>',
      language
    )
    expect(document.querySelector('#price')?.textContent).toBe('$10' + currency + period)
    expect(document.querySelector('li')?.textContent?.replace(/\s+/g, '')).toBe((unlimited + completion).replace(/\s+/g, ''))
    expect(document.querySelectorAll('strong')).toHaveLength(2)
    expect(document.querySelector('strong')?.textContent).toBe(unlimited)
  })

  it.each([
    ['zh-CN', '用户互动数据：', '建议', 'Copilot 信任中心'],
    ['zh-TW', '使用者互動資料：', '建議', 'Copilot 信任中心']
  ] as const)('FAQ 的行内链接、粗体前缀和被拆开的 suggestions：%s', (language, heading, suggestions, trust) => {
    const source =
      '<main><section id="faq"><p id="engagement"><b>User Engagement Data:</b> This includes pseudonymous identifiers captured on user interactions with Copilot, such as accepted or dismissed completions, error messages, system logs, and product usage metrics.</p>' +
      '<p id="training"><b>In addition, for Individual subscribers only:</b> GitHub may use Copilot interaction data — including prompts (inputs), <b>s</b>uggestions (outputs), and code snippets generated during Copilot sessions — to train and improve AI models. This training helps improve code suggestions for all Copilot users. </p>' +
      '<p id="trust">To learn more, read more at our <a href="https://copilot.github.trust.page/faq">Copilot Trust Center</a>.</p>' +
      '</section><p id="other"><b>Example</b><b>s</b></p>' +
      '<div class="markdown-body"><p id="user-copy">Run tasks in parallel</p></div></main>'
    start(source, language)
    expect(document.querySelector('#engagement b')?.textContent).toBe(heading)
    expect(document.querySelectorAll('#training b')).toHaveLength(2)
    expect(document.querySelectorAll('#training b')[1]?.textContent).toBe(suggestions)
    expect(document.querySelector('#training')?.textContent).not.toMatch(/uggestions|Copilot interaction|train and improve/)
    expect(document.querySelector('#trust a')?.textContent).toBe(trust)
    expect(document.querySelector('#trust a')?.getAttribute('href')).toBe('https://copilot.github.trust.page/faq')
    expect(document.querySelectorAll('#other b')[1]?.textContent).toBe('s')
    expect(document.querySelector('#user-copy')?.textContent).toBe('Run tasks in parallel')
    translator!.stop()
    expect(document.querySelector('#training')?.textContent).toContain('suggestions (outputs)')
    expect(document.querySelector('#trust a')?.textContent).toBe('Copilot Trust Center')
  })

  it.each([
    ['zh-CN', '数据保护协议', 'GitHub 隐私声明。', '你可以在', '教程', 'YouTube 视频'],
    ['zh-TW', '資料保護協議', 'GitHub 隱私權聲明。', '你可以在', '教學課程', 'YouTube 影片']
  ] as const)('长 FAQ 逐片段翻译，多个链接及 URL 保持独立：%s', (language, agreement, privacy, lead, tutorials, videos) => {
    start(
      '<main><section id="faq"><p id="gdpr">Yes. GitHub and customers can enter a <a href="/customer-terms/github-data-protection-agreement">Data Protection Agreement</a> that supports compliance with the GDPR and similar legislation.</p>' +
        '<p id="resources">You can find a plethora of resources on <a href="https://docs.github.com/en/copilot">GitHub Docs</a> including quickstart guides for multiple surfaces and best practices. Our community has built <a href="https://awesome-copilot.github.com/">Awesome GitHub Copilot</a> to share reusable agents, skills, instructions, hooks, and tools built by developers to help you ship faster with Copilot. You can also find <a href="https://docs.github.com/en/copilot/tutorials">tutorials</a> and <a href="https://www.youtube.com/github">YouTube videos</a> to help you get started today!</p>' +
        '<p><a id="privacy" href="/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement.</a></p></section></main>',
      language
    )
    expect(document.querySelector('#gdpr a')?.textContent).toBe(agreement)
    expect(document.querySelector('#gdpr')?.textContent).not.toContain('compliance with')
    expect(document.querySelector('#resources')?.textContent).toContain(lead)
    expect(document.querySelector('#resources')?.textContent).not.toMatch(/plethora|quickstart|to share reusable/)
    const links = Array.from(document.querySelectorAll('#resources a'))
    expect(links.map(a => a.textContent)).toEqual([
      language === 'zh-CN' ? 'GitHub 文档' : 'GitHub 說明文件',
      'Awesome GitHub Copilot',
      tutorials,
      videos
    ])
    expect(links.map(a => a.getAttribute('href'))).toEqual([
      'https://docs.github.com/en/copilot',
      'https://awesome-copilot.github.com/',
      'https://docs.github.com/en/copilot/tutorials',
      'https://www.youtube.com/github'
    ])
    expect(document.querySelector('#privacy')?.textContent).toBe(privacy)
  })

  it.each([
    [
      'zh-CN',
      '个人订阅者可随时通过 ',
      ' 选择不将自己的数据用于 AI 模型训练。退出不会影响你使用 Copilot 功能。',
      'Copilot 用户可以按照 GitHub 隐私声明所述执行这些操作。'
    ],
    [
      'zh-TW',
      '個人訂閱者可隨時透過 ',
      ' 選擇不將自己的資料用於 AI 模型訓練。退出不會影響你使用 Copilot 功能。',
      'Copilot 使用者可以依照 GitHub 隱私權聲明所述執行這些操作。'
    ]
  ] as const)('隐私 FAQ 的整句规则保留链接并按中文语序放置标点：%s', (language, lead, tail, privacy) => {
    start(
      '<main><section id="faq"><p id="optout">Individual subscribers can opt out of having their data used for AI model training at any time through <a href="/settings/copilot/features">https://github.com/settings/copilot/features</a>. Opting out does not affect your access to Copilot features.</p>' +
        '<p id="rights">These actions are available to Copilot users as described in the <a href="/site-policy/privacy-policies/github-general-privacy-statement">GitHub Privacy Statement</a>.</p></section></main>',
      language
    )
    expect(document.querySelector('#optout')?.textContent).toBe(lead + 'https://github.com/settings/copilot/features' + tail)
    expect(document.querySelector('#rights')?.textContent).toBe(privacy)
    expect(document.querySelector('#optout a')?.getAttribute('href')).toBe('/settings/copilot/features')
    expect(document.querySelector('#rights a')?.getAttribute('href')).toBe('/site-policy/privacy-policies/github-general-privacy-statement')
    translator!.stop()
    expect(document.querySelector('#optout')?.textContent).toContain('through https://github.com/settings/copilot/features. Opting out')
    expect(document.querySelector('#rights')?.textContent).toBe(
      'These actions are available to Copilot users as described in the GitHub Privacy Statement.'
    )
  })
})
