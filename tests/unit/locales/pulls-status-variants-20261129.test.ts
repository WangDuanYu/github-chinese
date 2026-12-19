import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import type { PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import cnPulls from '../../../src/locales/zh-CN/pulls'
import cnMergebox from '../../../src/locales/zh-CN/pulls/mergebox'
import cnOverview from '../../../src/locales/zh-CN/pulls/overview'
import { zhTW } from '../../../src/locales/zh-TW'
import twPulls from '../../../src/locales/zh-TW/pulls'
import twMergebox from '../../../src/locales/zh-TW/pulls/mergebox'
import twOverview from '../../../src/locales/zh-TW/pulls/overview'

const PULL_PAGES: readonly PageKey[] = ['common', 'repository', 'pulls']
const ISSUE_PAGES: readonly PageKey[] = ['common', 'repository', 'issues']
const CURSOR_NAME = 'Cursor Security Agent: Security Reviewer'
const CLEAN_CODE = 'No new alerts in code changed by this pull request'
const LOADING_MESSAGES = ['Checking if your PR is in another castle', 'Consulting the commit council', 'Reticulating CI pipelines'] as const

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    pulls: cnPulls,
    mergebox: cnMergebox,
    overview: cnOverview,
    workflow: '7 个工作流等待批准',
    required: '18 个必需检查挂起',
    unresolved: '3 条未解决的评论',
    collapseChecks: '折叠检查',
    expandChecks: '展开检查',
    collapseComments: '折叠评论',
    expandComments: '展开评论',
    loading: ['正在检查你的 PR 是否在另一座城堡', '正在征询提交顾问团', '正在梳理 CI 流水线'],
    cursor: 'Cursor 安全智能体：安全审查者',
    secrets: '未检测到机密',
    cla: '已满足所有 CLA 要求。',
    clean: '此拉取请求更改的代码中没有新警报'
  },
  {
    name: '繁体',
    bundle: zhTW,
    pulls: twPulls,
    mergebox: twMergebox,
    overview: twOverview,
    workflow: '7 個工作流程等待核准',
    required: '18 個必要檢查待處理',
    unresolved: '3 則未解決的留言',
    collapseChecks: '摺疊檢查',
    expandChecks: '展開檢查',
    collapseComments: '摺疊留言',
    expandComments: '展開留言',
    loading: ['正在檢查你的 PR 是否在另一座城堡', '正在徵詢提交顧問團', '正在整理 CI 管線'],
    cursor: 'Cursor 安全性代理：安全性審查者',
    secrets: '未偵測到機密',
    cla: '已滿足所有 CLA 要求。',
    clean: '此拉取請求變更的程式碼中沒有新警示'
  }
] as const

describe.each(LOCALES)('新版 PR 状态摘要实际文案变体（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const firstRule = (source: string) => locale.pulls.regexp?.find(([pattern]) => pattern.test(source))

  it('待处理的组合摘要、反序读屏文字和按钮名称首次命中同一具体规则', () => {
    const pendingRule = locale.mergebox.regexp.find(([pattern]) => pattern.test('7 workflow approvals pending'))
    const cases = [
      ['7 workflow approvals pending', locale.workflow],
      ['18 required pending', locale.required],
      ['18 required checks pending', locale.required],
      ['7 workflow approvals pending, 18 required pending', `${locale.workflow}、${locale.required}`],
      ['18 required checks pending, 7 workflow approvals pending', `${locale.required}、${locale.workflow}`],
      [
        '7 workflow approvals pending, 18 required pending. Collapse checks',
        `${locale.workflow}、${locale.required}。${locale.collapseChecks}`
      ],
      [
        '18 required checks pending, 7 workflow approvals pending. Expand checks',
        `${locale.required}、${locale.workflow}。${locale.expandChecks}`
      ]
    ] as const
    expect(pendingRule).toBeDefined()
    for (const [source, expected] of cases) {
      expect(firstRule(source)).toBe(pendingRule)
      expect(matcher.translate(source, PULL_PAGES)).toBe(expected)
      expect(matcher.translate(source, ISSUE_PAGES)).toBeUndefined()
    }
  })

  it('未解决评论的独立摘要、读屏文字和无障碍按钮名称命中相同规则', () => {
    const unresolvedRule = locale.overview.regexp.find(([pattern]) => pattern.test('3 unresolved'))
    const cases = [
      ['3 unresolved', locale.unresolved],
      ['3 unresolved comments', locale.unresolved],
      ['3 unresolved. Expand comments', `${locale.unresolved}。${locale.expandComments}`],
      ['3 unresolved. Collapse comments', `${locale.unresolved}。${locale.collapseComments}`]
    ] as const
    expect(unresolvedRule).toBeDefined()
    for (const [source, expected] of cases) {
      expect(firstRule(source)).toBe(unresolvedRule)
      expect(matcher.translate(source, PULL_PAGES)).toBe(expected)
    }
  })

  it('保留既有三个点加载提示，并补齐页面实际使用的 Unicode 省略号', () => {
    LOADING_MESSAGES.forEach((message, index) => {
      for (const ellipsis of ['...', '…']) {
        expect(matcher.translate(`${message}${ellipsis}`, PULL_PAGES)).toBe(`${locale.loading[index]}${ellipsis}`)
      }
    })
  })

  it('安全状态和指定 Cursor 完整检查名称仅在拉取请求作用域精确翻译', () => {
    for (const [source, expected] of [
      ['No secrets detected', locale.secrets],
      ['All CLA requirements met.', locale.cla],
      [CURSOR_NAME, locale.cursor]
    ] as const) {
      expect(matcher.translate(source, PULL_PAGES)).toBe(expected)
      expect(matcher.translate(source, ISSUE_PAGES)).toBeUndefined()
    }
    expect(matcher.translate(CLEAN_CODE, PULL_PAGES)).toBe(locale.clean)
    expect(matcher.translate(`${CLEAN_CODE},`, PULL_PAGES)).toBe(`${locale.clean}，`)
  })

  it('真实检查描述保留破折号与 emoji，区域词条限定于标题说明及队列检查行', () => {
    for (const [source, expected] of [
      ['— No secrets detected ✅', `— ${locale.secrets} ✅`],
      ['— All CLA requirements met.', `— ${locale.cla}`],
      [`— ${CURSOR_NAME}`, `— ${locale.cursor}`]
    ] as const) {
      expect(matcher.translate(` ${source}`, PULL_PAGES)).toBeUndefined()
      const regions =
        source === '— All CLA requirements met.'
          ? ['.merge-status-item .col-10.css-truncate', '[class*="titleDescription__"]']
          : ['[class*="titleDescription__"]']
      expect(matcher.contextual(` ${source}`, PULL_PAGES)).toEqual(regions.map(selector => [selector, ` ${expected}`]))
      expect(matcher.contextual(source, ISSUE_PAGES)).toEqual([])
    }
  })

  it.each([
    'Cursor Security Agent: Custom Reviewer',
    'Custom Security Agent: Security Reviewer',
    'Cursor Security Agent: Security Reviewer extra',
    'cursor Security Agent: Security Reviewer',
    '7 workflow approvals completed, 18 required pending',
    '7 workflow approvals pending, many required pending',
    '18 required checks passing, 7 workflow approvals pending',
    '3 unresolved alerts',
    '3 unresolved. Expand checks',
    'No new alerts in code changed by this pull request unexpectedly'
  ])('不误译自定义检查名称或未知状态：%s', source => {
    expect(matcher.translate(source, PULL_PAGES)).toBeUndefined()
    expect(matcher.contextual(`— ${source}`, PULL_PAGES)).toEqual([])
  })
})
