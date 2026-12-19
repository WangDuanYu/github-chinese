import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import zhCN from '../../../src/locales/zh-CN/common/expert-services'
import zhTW from '../../../src/locales/zh-TW/common/expert-services'

const cases = [
  {
    source: 'Expert Services | GitHub · GitHub',
    zhCN: '专家服务 | GitHub · GitHub',
    zhTW: '專家服務 | GitHub · GitHub'
  },
  {
    source: 'Hands-on consulting, guided workshops, and training for your teams.',
    zhCN: '为你的团队提供实践咨询、引导式研讨会和培训。',
    zhTW: '為你的團隊提供實踐諮詢、引導式研討會和培訓。'
  },
  {
    source: 'We’ll work alongside your developers',
    zhCN: '我们将与开发者并肩合作',
    zhTW: '我們將與開發者並肩合作'
  },
  {
    source: 'to bring insights, best practices, and knowledge from across hundreds of organizations to help you adopt GitHub quickly and efficiently.',
    zhCN: '分享数百家组织的见解、最佳实践和经验，帮助你快速高效地采用 GitHub。',
    zhTW: '分享數百家組織的見解、最佳實踐和經驗，幫助你快速高效地採用 GitHub。'
  },
  {
    source: 'The GitHub',
    zhCN: 'GitHub',
    zhTW: 'GitHub'
  },
  {
    source: 'Expert Services Team',
    zhCN: '专家服务团队',
    zhTW: '專家服務團隊'
  },
  {
    source: 'Our catalog of services',
    zhCN: '我们的服务目录',
    zhTW: '我們的服務目錄'
  },
  {
    source: 'GitHub Copilot Agents and MCP',
    zhCN: 'GitHub Copilot 智能体与 MCP',
    zhTW: 'GitHub Copilot 智慧體與 MCP'
  },
  {
    source: 'Frequently asked questions',
    zhCN: '常见问题',
    zhTW: '常見問題'
  },
  {
    source: 'Do you provide hands-on migration services?',
    zhCN: '你们提供实际的迁移服务吗？',
    zhTW: '你們提供實際的遷移服務嗎？'
  }
] as const

describe('GitHub Expert Services page dictionary', () => {
  it.each([
    ['简体中文', zhCN, 'zhCN'],
    ['繁體中文', zhTW, 'zhTW']
  ] as const)('%s covers the page title and representative content without leaking to common pages', (_name, dictionary, variant) => {
    const matcher = createMatcher([['marketing-pages', dictionary]])
    for (const item of cases) {
      expect(matcher.translate(item.source, ['marketing-pages'])).toBe(item[variant])
      expect(matcher.translate(item.source, ['common'])).toBeUndefined()
    }
  })
})
