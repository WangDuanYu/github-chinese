// @vitest-environment-options { "url": "https://github.com/" }
import { afterEach, describe, expect, it } from 'vitest'
import { createController, type Controller } from '../../../src/core/controller'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { DEFAULT_SETTINGS } from '../../../src/shared/settings'
import { settle } from './helpers'

// 当前工作区改动涉及的 44 个地址与查询变体：此前实页标题和路由样本。
// 本轮登录态失效的页面使用路由回归样本，不将登录跳转或无权限的空标题算作覆盖。
const TITLES = [
  ['/', 'GitHub', 'GitHub', 'GitHub'],
  ['/dashboard', 'GitHub', 'GitHub', 'GitHub'],
  ['/copilot', 'GitHub Copilot', 'GitHub Copilot', 'GitHub Copilot'],
  ['/copilot?q=is%3Aopen', 'GitHub Copilot', 'GitHub Copilot', 'GitHub Copilot'],
  ['/copilot/customize', 'Customize · GitHub Copilot', '自定义 · GitHub Copilot', '自訂 · GitHub Copilot'],
  ['/copilot/automations', 'Automations · GitHub Copilot', '自动化 · GitHub Copilot', '自動化 · GitHub Copilot'],
  ['/copilot/automations?tab=shared', 'Automations · GitHub Copilot', '自动化 · GitHub Copilot', '自動化 · GitHub Copilot'],
  ['/copilot/spaces', 'GitHub Copilot Spaces', 'GitHub Copilot 空间', 'GitHub Copilot 空間'],
  ['/copilot/spaces/setube/3', 'New Space 1 · GitHub Copilot', 'New Space 1 · GitHub Copilot', 'New Space 1 · GitHub Copilot'],
  [
    '/copilot/app/launch?open=ghapp%3A%2F%2Fworkflows%2Fd253607c-6651-46b7-99b7-519633a16084%3Fmode%3Dcloud',
    'Open GitHub Copilot · GitHub',
    '打开 GitHub Copilot · GitHub',
    '開啟 GitHub Copilot · GitHub'
  ],
  [
    '/setube/github-chinese/agents?author=setube',
    'Agents · setube/github-chinese',
    '智能体 · setube/github-chinese',
    '代理 · setube/github-chinese'
  ],
  [
    '/setube/github-chinese/agents?q=is%3Aopen',
    'Agents · setube/github-chinese',
    '智能体 · setube/github-chinese',
    '代理 · setube/github-chinese'
  ],
  [
    '/setube/github-chinese/agents?q=is%3Aclosed',
    'Agents · setube/github-chinese',
    '智能体 · setube/github-chinese',
    '代理 · setube/github-chinese'
  ],
  ['/setube/ogame/agents/automations', 'Automations · setube/ogame', '自动化 · setube/ogame', '自動化 · setube/ogame'],
  ['/setube/ogame/agents/automations?ownership=repository', 'Automations · setube/ogame', '自动化 · setube/ogame', '自動化 · setube/ogame'],
  [
    '/setube/ogame/agents/automations/new?surface=copilot',
    'New Automation · setube/ogame',
    '新建自动化 · setube/ogame',
    '新增自動化 · setube/ogame'
  ],
  [
    '/setube/ogame/agents/automations/new?template=add-test-coverage',
    'New Automation · setube/ogame',
    '新建自动化 · setube/ogame',
    '新增自動化 · setube/ogame'
  ],
  [
    '/setube/ogame/agents/automations/new?template=weekly-changelog',
    'New Automation · setube/ogame',
    '新建自动化 · setube/ogame',
    '新增自動化 · setube/ogame'
  ],
  [
    '/setube/ogame/agents/automations/groups/2b3512aa-8646-5be9-b082-d1a30e972152',
    '123 · setube/ogame',
    '123 · setube/ogame',
    '123 · setube/ogame'
  ],
  [
    '/setube/ogame/agents/automations/d253607c-6651-46b7-99b7-519633a16084',
    'Triage incoming issues · Automations · setube/ogame',
    'Triage incoming issues · 自动化 · setube/ogame',
    'Triage incoming issues · 自動化 · setube/ogame'
  ],
  [
    '/setube/ogame/agents/automations/a6a7e556-b7dc-4969-84cd-f28991356326?run=success&history=1',
    'Create weekly changelog · Automations · setube/ogame',
    'Create weekly changelog · 自动化 · setube/ogame',
    'Create weekly changelog · 自動化 · setube/ogame'
  ],
  [
    '/setube/github-chinese/settings/copilot/coding_agent',
    'Settings · Copilot coding agent · setube/github-chinese',
    '设置 · Copilot 编码智能体 · setube/github-chinese',
    '設定 · Copilot 程式開發代理 · setube/github-chinese'
  ],
  [
    '/setube/github-chinese/settings/copilot/code_review',
    'Settings · Copilot Code review · setube/github-chinese',
    '设置 · Copilot 代码审查 · setube/github-chinese',
    '設定 · Copilot 程式碼審查 · setube/github-chinese'
  ],
  [
    '/setube/ogame/settings/codespaces',
    'Settings · Codespaces · setube/ogame',
    '设置 · 代码空间 · setube/ogame',
    '設定 · 程式碼空間 · setube/ogame'
  ],
  [
    '/setube/ogame/new/main?filename=.github%2Fworkflows%2Fmain.yml&workflow_template=blank',
    'New File at / · setube/ogame',
    '新建文件 · setube/ogame',
    '新增檔案 · setube/ogame'
  ],
  ['/codespaces', 'Your codespaces', '你的代码空间', '你的程式碼空間'],
  ['/github-copilot/pro/signup', 'GitHub Copilot Pro', 'GitHub Copilot 专业版', 'GitHub Copilot 專業版'],
  ['/github-copilot/pro-plus/signup', 'GitHub Copilot Pro+', 'GitHub Copilot 专业增强版', 'GitHub Copilot 專業增強版'],
  ['/settings/copilot/memory', 'Copilot memory', 'Copilot 记忆', 'Copilot 記憶'],
  ['/settings/copilot/coding_agent', 'Copilot coding agent', 'Copilot 编码智能体', 'Copilot 程式開發代理'],
  ['/settings/copilot/code_review', 'Copilot code review', 'Copilot 代码审查', 'Copilot 程式碼審查'],
  ['/settings/copilot/features', 'Copilot features', 'Copilot 功能', 'Copilot 功能'],
  ['/settings/copilot/agent-secrets', 'Agent secrets', '智能体机密', '代理機密'],
  ['/settings/security-log', 'Security log', '安全日志', '安全性記錄'],
  ['/settings/billing/licensing', 'Billing', '计费', '帳務'],
  ['/account/billing/history', 'Payment history', '付款历史记录', '付款歷史記錄'],
  ['/settings/billing/subscriptions', 'Billing', '计费', '帳務'],
  ['/settings/billing/ai_usage?period=3&group=7&customer=15387909&chart_selection=2&view=models', 'AI usage', 'AI 使用情况', 'AI 使用量'],
  ['/settings/billing/ai_usage?period=6&group=7&customer=15387909&chart_selection=2&view=models', 'AI usage', 'AI 使用情况', 'AI 使用量'],
  ['/settings/billing/budgets/new', 'New monthly budget', '新建月度预算', '新增每月預算'],
  ['/settings/billing/usage?period=3&group=0&customer=15387909', 'Billing Usage', '计费使用情况', '帳務使用量'],
  ['/settings/billing/usage?period=3&group=2&customer=15387909', 'Billing Usage', '计费使用情况', '帳務使用量'],
  ['/settings/sessions', 'Sessions', '会话', '工作階段'],
  [
    '/setube/github-chinese/settings/rules/29360048',
    'Settings · Rulesets · github-chinese',
    '设置 · 规则集 · github-chinese',
    '設定 · 規則集 · github-chinese'
  ]
] as const

let controller: Controller | undefined
afterEach(() => {
  controller?.dispose()
  controller = undefined
  document.head.replaceChildren()
  document.body.replaceChildren()
  history.replaceState(null, '', '/')
})

describe.each([
  {
    language: '简体',
    bundle: zhCN,
    index: 2 as const,
    automations: '自动化',
    headings: ['分支生命周期', '自动化验证', '安全与质量', '提交元数据', '同行审查']
  },
  {
    language: '繁体',
    bundle: zhTW,
    index: 3 as const,
    automations: '自動化',
    headings: ['分支生命週期', '自動化驗證', '安全性與品質', '提交中繼資料', '同儕審查']
  }
])('工作区页面标题审计（$language）', locale => {
  const matcher = createMatcher(locale.bundle)
  const title = (source: string, path: string) => {
    const url = new URL(path, 'https://github.com')
    return translateTitleText(source, text => matcher.translate(text, detectPages(url)), url.pathname, url.hostname)
  }

  it.each(TITLES)('%s 的系统标题覆盖完整', (...row) => {
    expect(title(row[1], row[0])).toBe(row[locale.index])
  })

  it('未登录首页的当前宣传语标题也可翻译', () => {
    const tagline = locale.language === '简体' ? '变化始终在发生，GitHub 助你保持领先。' : '變化始終在發生，GitHub 助你保持領先。'
    expect(title('GitHub · Change is constant. GitHub keeps you ahead. · GitHub · GitHub', '/')).toBe(
      'GitHub · ' + tagline + ' · GitHub · GitHub'
    )
  })

  it.each(['Settings', 'New Space 37', 'Settings · Search', 'Automations · Settings'])('空间自定义名称保持原样：%s', name => {
    expect(title(name + ' · GitHub Copilot', '/copilot/spaces/setube/3')).toBe(name + ' · GitHub Copilot')
    expect(title(name + ' · Spaces · GitHub Copilot', '/copilot/spaces/setube/3')).toBe(
      name + ' · ' + (locale.language === '简体' ? '空间' : '空間') + ' · GitHub Copilot'
    )
    expect(title(name + ' · GitHub Copilot Spaces · GitHub', '/copilot/spaces/setube/3/')).toBe(
      name + ' · GitHub Copilot ' + (locale.language === '简体' ? '空间' : '空間') + ' · GitHub'
    )
    expect(title(name, '/copilot/spaces/setube/3')).toBe(name)
  })

  it.each(['Settings', 'Triage incoming issues', 'Settings · Search', 'Automations · Settings', 'Settings · Automations'])(
    '自动化名称保持原样，系统后缀继续翻译：%s',
    name => {
      const path = '/setube/ogame/agents/automations/d253607c-6651-46b7-99b7-519633a16084'
      expect(title(name + ' · Automations · setube/ogame', path)).toBe(name + ' · ' + locale.automations + ' · setube/ogame')
      expect(title(name + ' · Automations · setube/ogame · GitHub', path + '/')).toBe(
        name + ' · ' + locale.automations + ' · setube/ogame · GitHub'
      )
      expect(title(name, path)).toBe(name)
    }
  )

  it.each(['Settings', 'Automations', 'Settings · Automations', 'Automations · Search'])('自动化组名的所有分段保持原样：%s', name => {
    const path = '/setube/ogame/agents/automations/groups/2b3512aa-8646-5be9-b082-d1a30e972152'
    expect(title(name + ' · setube/ogame · GitHub', path)).toBe(name + ' · setube/ogame · GitHub')
    expect(title(name, path)).toBe(name)
  })

  it('新建页面不受自定义名称保护规则影响', () => {
    expect(title('New Space · GitHub Copilot', '/copilot/spaces/new')).toBe(
      (locale.language === '简体' ? '新建空间' : '新增空間') + ' · GitHub Copilot'
    )
    expect(title('New Automation · setube/ogame', '/setube/ogame/agents/automations/new/')).toBe(
      (locale.language === '简体' ? '新建自动化' : '新增自動化') + ' · setube/ogame'
    )
    expect(title('Settings · setube/ogame', '/setube/ogame/agents/automations/groups/new')).toBe(
      (locale.language === '简体' ? '设置' : '設定') + ' · setube/ogame'
    )
  })

  it('异步标题更新保留最新名称，停用和卸载时恢复最新英文系统后缀', async () => {
    history.replaceState(null, '', '/setube/ogame/agents/automations/d253607c-6651-46b7-99b7-519633a16084')
    document.title = 'Settings · Automations · setube/ogame'
    controller = createController({
      bundle: locale.bundle,
      settings: { ...DEFAULT_SETTINGS, translateTitle: true },
      customEntries: {},
      isPathExcluded: () => false,
      host: window
    })
    expect(document.title).toBe('Settings · ' + locale.automations + ' · setube/ogame')
    const latest = 'Search · Settings · Automations · setube/ogame'
    document.title = latest
    await settle()
    controller.translator.flush()
    expect(document.title).toBe('Search · Settings · ' + locale.automations + ' · setube/ogame')
    controller.updateSettings({ ...DEFAULT_SETTINGS, translateTitle: false })
    expect(document.title).toBe(latest)
    controller.updateSettings({ ...DEFAULT_SETTINGS, translateTitle: true })
    expect(document.title).toBe('Search · Settings · ' + locale.automations + ' · setube/ogame')
    controller.dispose()
    controller = undefined
    expect(document.title).toBe(latest)
  })

  it('规则集分区异步出现后简繁均覆盖，恢复时保留表单和最新原文', async () => {
    history.replaceState(null, '', '/setube/github-chinese/settings/rules/29360048')
    document.title = 'Settings · Rulesets · github-chinese'
    document.body.innerHTML = '<main><input value="Security &amp; Quality" /><section id="rules"></section></main>'
    controller = createController({
      bundle: locale.bundle,
      settings: { ...DEFAULT_SETTINGS, translateTitle: true },
      customEntries: {},
      isPathExcluded: () => false,
      host: window
    })
    const labels = ['Branch lifecycle', 'Automated verification', 'Security & Quality', 'Commit metadata', 'Peer review']
    const section = document.querySelector('#rules')!
    for (const label of labels) {
      const heading = document.createElement(label === 'Peer review' ? 'h2' : 'h3')
      heading.textContent = label
      section.append(heading)
    }
    await settle()
    controller.translator.flush()
    expect([...section.children].map(el => el.textContent)).toEqual(locale.headings)
    expect(document.querySelector('input')!.value).toBe('Security & Quality')
    controller.dispose()
    controller = undefined
    expect([...section.children].map(el => el.textContent)).toEqual(labels)
    expect(document.title).toBe('Settings · Rulesets · github-chinese')
  })
})
