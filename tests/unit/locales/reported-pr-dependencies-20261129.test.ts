import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher, normalizeText } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle, PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PULL_PAGES: readonly PageKey[] = ['common', 'repository', 'pulls']
const INSIGHT_PAGES: readonly PageKey[] = ['common', 'repository', 'insights']
const ACTION_PAGES: readonly PageKey[] = ['common', 'repository', 'actions']

interface FeedbackLocale {
  readonly name: string
  readonly bundle: LocaleBundle
  readonly exact: readonly (readonly [string, string])[]
  readonly dynamic: readonly (readonly [string, string])[]
  readonly unresolved: string
  readonly errors: string
  readonly chain: string
  readonly review: string
  readonly expected: string
  readonly clean: string
  readonly checkName: string
}

const LOCALES: readonly FeedbackLocale[] = [
  {
    name: '简体',
    bundle: zhCN,
    exact: [
      ['No dependencies matched your search.', '没有与搜索匹配的依赖项。'],
      ['Clear your search', '清除搜索'],
      ['or try a different search query.', '或尝试其他搜索词。'],
      ['View Dependabot alert', '查看 Dependabot 警报'],
      ['Request another review before this can merge.', '合并前请再次请求审查。'],
      ['Checking if your PR is in another castle...', '正在检查你的 PR 是否在另一座城堡...'],
      ['Consulting the commit council...', '正在征询提交顾问团...'],
      ['Reticulating CI pipelines...', '正在梳理 CI 流水线...'],
      ['No security issues detected', '未检测到安全问题'],
      ['Select a check to view from the sidebar', '从侧栏选择要查看的检查'],
      ['No matching loaded environments', '已加载的环境中没有匹配项']
    ],
    dynamic: [
      ['7 workflow approvals pending', '7 个工作流等待批准'],
      ['18 required pending', '18 个必需检查挂起'],
      ['1 still required', '仍需 1 个'],
      ['1 approval requirement outstanding', '1 个批准要求未满足'],
      ['1 approval requirement outstanding. Expand approvals', '1 个批准要求未满足。展开批准'],
      ['last updated 3 threads', '最近更新了 3 个线程'],
      ['1 critical', '1 个严重警报'],
      ['1 critical · 1 total', '1 个严重警报 · 共 1 个']
    ],
    unresolved: '未解决',
    errors: '依赖文件检查发现 3 个错误。',
    chain: '— 供应链扫描已完成',
    review: '— 安全审查已完成',
    expected: '— 正在等待状态上报',
    clean: '— 未检测到安全问题',
    checkName: 'Cursor 安全智能体：安全审查者'
  },
  {
    name: '繁体',
    bundle: zhTW,
    exact: [
      ['No dependencies matched your search.', '沒有與搜尋相符的相依項目。'],
      ['Clear your search', '清除搜尋'],
      ['or try a different search query.', '或嘗試其他搜尋字詞。'],
      ['View Dependabot alert', '查看 Dependabot 警示'],
      ['Request another review before this can merge.', '合併前請再次請求審查。'],
      ['Checking if your PR is in another castle...', '正在檢查你的 PR 是否在另一座城堡...'],
      ['Consulting the commit council...', '正在徵詢提交顧問團...'],
      ['Reticulating CI pipelines...', '正在整理 CI 管線...'],
      ['No security issues detected', '未偵測到安全性問題'],
      ['Select a check to view from the sidebar', '從側邊欄選擇要查看的檢查'],
      ['No matching loaded environments', '已載入的環境中沒有符合項目']
    ],
    dynamic: [
      ['7 workflow approvals pending', '7 個工作流程等待核准'],
      ['18 required pending', '18 個必要檢查待處理'],
      ['1 still required', '仍需 1 個'],
      ['1 approval requirement outstanding', '1 個核准要求未滿足'],
      ['1 approval requirement outstanding. Expand approvals', '1 個核准要求未滿足。展開核准'],
      ['last updated 3 threads', '最近更新了 3 個討論串'],
      ['1 critical', '1 個重大警示'],
      ['1 critical · 1 total', '1 個重大警示 · 共 1 個']
    ],
    unresolved: '未解決',
    errors: '相依性檔案檢查發現 3 個錯誤。',
    chain: '— 供應鏈掃描已完成',
    review: '— 安全性審查已完成',
    expected: '— 正在等待回報狀態',
    clean: '— 未偵測到安全性問題',
    checkName: 'Cursor 安全性代理：安全性審查者'
  }
] as const

describe.each(LOCALES)('PR、依赖项与部署反馈（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
  })

  function start(pages: readonly PageKey[]): void {
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  it.each(locale.exact)('%s → %s', (source, expected) => {
    expect(matcher.translate(source, [...PULL_PAGES, ...INSIGHT_PAGES, ...ACTION_PAGES])).toBe(expected)
  })

  it.each(locale.dynamic)('%s 保留动态计数', (source, expected) => {
    expect(matcher.translate(source, [...PULL_PAGES, ...INSIGHT_PAGES])).toBe(expected)
  })

  it('未解决的片段限定拉取请求页面', () => {
    expect(matcher.translate('unresolved', PULL_PAGES)).toBe(locale.unresolved)
    expect(matcher.translate('unresolved', ['common', 'repository', 'issues'])).toBeUndefined()
  })

  it('真实依赖错误状态保留错误详情链接与图标', () => {
    document.body.innerHTML =
      '<main><div class="Subhead-description"><svg aria-hidden="true"><path></path></svg>Dependency file checks have <a href="/crewAIInc/crewAI/network/dependencies/status">3 errors</a>. </div></main>'
    const status = document.querySelector('.Subhead-description')!
    const link = status.querySelector('a')!
    start(detectPages(new URL('https://github.com/crewAIInc/crewAI/network/dependencies')))
    expect(normalizeText(status.textContent ?? '')).toBe(locale.errors)
    expect(status.querySelector('a')).toBe(link)
    expect(link.getAttribute('href')).toBe('/crewAIInc/crewAI/network/dependencies/status')
    expect(status.querySelector('svg')).not.toBeNull()
    translator!.stop()
    expect(status.textContent).toBe('Dependency file checks have 3 errors. ')
  })

  it('翻译已收录的检查名称与通用描述，保留链接与分隔符空格', () => {
    window.history.replaceState({}, '', '/crewAIInc/crewAI/pull/9928')
    const name = 'Cursor Security Agent: Security Reviewer'
    document.body.innerHTML = `<main><div data-listview-component="items-list"><div data-listview-item-title-container="true"><h4><a href="/crewAIInc/crewAI/pull/9928/checks?check_run_id=141245275455" data-action="view_check_details"><span>${name}</span></a></h4><span id="review" class="titleDescription__0NyLaH"><span>Successful in 8m</span> — Security review completed</span><span id="chain" class="titleDescription__0NyLaH"><span>Successful in 8m</span> — Supply chain scan completed</span><span id="expected" class="titleDescription__0NyLaH"><span>Expected</span> — Waiting for status to be reported</span><span id="clean" class="titleDescription__0NyLaH"><span>Successful in 8m</span> — No security issues detected</span><span id="name-description" class="titleDescription__0NyLaH"><span>Successful in 8m</span> — ${name}</span></div></div><p id="outside">— Security review completed</p></main>`
    const link = document.querySelector('h4 a')!
    start(PULL_PAGES)
    for (const id of ['review', 'chain', 'expected', 'clean'] as const) {
      const expected = id === 'expected' ? locale.expected : locale[id]
      const status = document.getElementById(id)!
      expect(status.textContent).toContain(` ${expected}`)
      expect(status.lastChild!.textContent).toBe(` ${expected}`)
    }
    expect(document.querySelector('h4 a')).toBe(link)
    expect(link.textContent).toBe(locale.checkName)
    expect(link.getAttribute('href')).toContain('check_run_id=141245275455')
    expect(document.getElementById('name-description')!.textContent).toContain(` — ${locale.checkName}`)
    expect(document.getElementById('outside')!.textContent).toBe('— Security review completed')
  })

  it('保留用户正文中的同形状态文字', () => {
    document.body.innerHTML =
      '<div class="markdown-body">Request another review before this can merge.<p>18 required pending</p><p>No security issues detected</p></div>'
    const original = document.body.innerHTML
    start(PULL_PAGES)
    expect(document.body.innerHTML).toBe(original)
  })
})
