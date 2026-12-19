import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const cases = [
  ['No User actors have been added.', ['common', 'repository', 'repo-settings'], '尚未添加任何用户。', '尚未新增任何使用者。'],
  ['No Role actors have been added.', ['common', 'repository', 'repo-settings'], '尚未添加任何角色。', '尚未新增任何角色。'],
  ['No Team actors have been added.', ['common', 'repository', 'repo-settings'], '尚未添加任何团队。', '尚未新增任何團隊。'],
  ['No AI actors have been added.', ['common', 'repository', 'repo-settings'], '尚未添加任何 AI 参与者。', '尚未新增任何 AI 執行者。'],
  ['No Automation actors have been added.', ['common', 'repository', 'repo-settings'], '尚未添加任何自动化参与者。', '尚未新增任何自動化執行者。'],
  ['Add User actors', ['common', 'repository', 'repo-settings'], '添加用户', '新增使用者'],
  ['Add Role actors', ['common', 'repository', 'repo-settings'], '添加角色', '新增角色'],
  ['Add Team actors', ['common', 'repository', 'repo-settings'], '添加团队', '新增團隊'],
  ['Add AI actors', ['common', 'repository', 'repo-settings'], '添加 AI 参与者', '新增 AI 執行者'],
  ['Add Automation actors', ['common', 'repository', 'repo-settings'], '添加自动化参与者', '新增自動化執行者'],
  ['Decision models in GitHub Copilot', ['common', 'dashboard'], 'GitHub Copilot 中的决策模型', 'GitHub Copilot 中的決策模型'],
  [
    'Use the environment picker to choose where your session runs.',
    ['common', 'copilot'],
    '使用环境选择器指定会话的运行位置。',
    '使用環境選擇器指定工作階段的執行位置。'
  ]
] as const

describe('近期报告文案（简繁体）', () => {
  const cnMatcher = createMatcher(zhCN)
  const twMatcher = createMatcher(zhTW)

  it.each(cases)('%s', (source, scope, cn, tw) => {
    expect(cnMatcher.translate(source, scope)).toBe(cn)
    expect(twMatcher.translate(source, scope)).toBe(tw)
  })
})
