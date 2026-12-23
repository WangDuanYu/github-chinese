import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import type { PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const cn = createMatcher(zhCN)
const tw = createMatcher(zhTW)

function expectPair(text: string, simplified: string, traditional: string, pages: readonly PageKey[]): void {
  expect(cn.translate(text, pages), `简体：${text}`).toBe(simplified)
  expect(tw.translate(text, pages), `繁体：${text}`).toBe(traditional)
}

describe('2026-12-22 页面文案补充', () => {
  it.each([
    ['Address Copilot code review feedback', '处理 Copilot 代码审查反馈', '處理 Copilot 程式碼審查意見'],
    ['Address code scanning alerts', '处理代码扫描警报', '處理程式碼掃描警示'],
    ['Sync your Copilot customizations', '同步 Copilot 自定义设置', '同步 Copilot 自訂設定'],
    ['Sync customizations to cloud sessions', '将自定义设置同步到云端会话', '將自訂設定同步至雲端工作階段'],
    [
      'Use the skills, custom agents and custom instructions in your local .copilot folder in Copilot cloud sessions and Codespaces.',
      '在 Copilot 云端会话和代码空间中使用本地 .copilot 文件夹里的技能、自定义智能体和自定义指令。',
      '在 Copilot 雲端工作階段和程式碼空間中使用本機 .copilot 資料夾中的技能、自訂代理和自訂指示。'
    ],
    [
      'Learn how to personalize cloud sessions with dotfiles.',
      '了解如何使用 dotfiles 个性化云端会话。',
      '瞭解如何使用 dotfiles 個人化雲端工作階段。'
    ],
    ['Select up to 500 repositories.', '最多选择 500 个存储库。', '最多選取 500 個儲存庫。'],
    ['1 repository selected', '已选择 1 个存储库', '已選取 1 個儲存庫'],
    ['1 additional organization', '1 个其他组织', '1 個其他組織'],
    ['1 organization', '1 个组织', '1 個組織']
  ])('Copilot 设置：%s', (text, simplified, traditional) => {
    expectPair(text, simplified, traditional, ['common', 'settings'])
  })

  it.each([
    ['repo:', '存储库：', '儲存庫：'],
    ['is:', '状态：', '狀態：'],
    ['reason:', '原因：', '原因：'],
    ['author:', '作者：', '作者：'],
    ['org:', '组织：', '組織：'],
    ['read', '已读', '已讀'],
    ['unread', '未读', '未讀'],
    ['done', '已完成', '已完成'],
    ['check-suite', '检查套件', '檢查套件'],
    ['commit', '提交', '提交'],
    ['gist', '代码片段', '程式碼片段'],
    ['release', '发行版', '發行版本'],
    ['repository-invitation', '存储库邀请', '儲存庫邀請'],
    ['repository-vulnerability-alert', '存储库漏洞警报', '儲存庫弱點警示'],
    ['repository-advisory', '存储库安全公告', '儲存庫安全性公告'],
    ['discussion', '讨论', '討論'],
    ['issue-or-pull-request', '议题或拉取请求', '議題或拉取請求'],
    ['Reasons', '原因', '原因'],
    ['assign', '分配', '指派'],
    ['author', '作者', '作者'],
    ['comment', '评论', '留言'],
    ['invitation', '邀请', '邀請'],
    ['manual', '手动订阅', '手動訂閱'],
    ['mention', '提及', '提及'],
    ['review-requested', '请求审查', '審查請求'],
    ['security-advisory-credit', '安全公告致谢', '安全性公告致謝'],
    ['security-alert', '安全警报', '安全性警示'],
    ['state-change', '状态变更', '狀態變更'],
    ['subscribed', '已订阅', '已訂閱'],
    ['team-mention', '团队提及', '團隊提及'],
    ['ci-activity', 'CI 活动', 'CI 活動'],
    ['approval-requested', '请求批准', '核准請求'],
    ['member-feature-requested', '成员功能请求', '成員功能請求'],
    ['agent-session-finished', '智能体会话已完成', '代理工作階段已完成'],
    ['automation-proposal', '自动化提案', '自動化提案'],
    ['Authors', '作者', '作者']
  ])('通知筛选项：%s', (text, simplified, traditional) => {
    expectPair(text, simplified, traditional, ['common', 'notifications'])
  })

  it.each([
    ['495.00 minutes', '495.00 分钟', '495.00 分鐘'],
    ['355.54 gigabyte-hours', '355.54 GB·小时', '355.54 GB·小時'],
    ['198.46 ai-units', '198.46 AI 单位', '198.46 AI 單位'],
    ['0.56 hours', '0.56 小时', '0.56 小時'],
    ['0.28 gigabyte-months', '0.28 GB·月', '0.28 GB·月'],
    ['Compare plans for 谦君', '比较 谦君 的计划', '比較 謙君 的方案']
  ])('个人帐单：%s', (text, simplified, traditional) => {
    expectPair(text, simplified, traditional, ['common', 'settings'])
  })

  it.each([
    ['Try GitHub Copilot Business risk-free', '免费试用 GitHub Copilot 商业版', '免費試用 GitHub Copilot 商業版'],
    [
      'You can activate Copilot Business free for the duration of your trial by verifying your identity with a payment method, which will not be charged automatically at the end of the trial.',
      '你可以通过付款方式验证身份，在试用期内免费启用 Copilot 商业版。试用期结束后不会自动扣费。',
      '你可以透過付款方式驗證身分，在試用期間免費啟用 Copilot 商業版。試用期結束後不會自動扣款。'
    ],
    ['Verify your identity', '验证你的身份', '驗證你的身分']
  ])('Copilot 商业版试用：%s', (text, simplified, traditional) => {
    expectPair(text, simplified, traditional, ['common', 'org-settings'])
  })

  it('安全日志保留操作者账号并翻译审计句子', () => {
    expectPair(
      'Copilot cloud agent has been enabled for',
      '已启用 Copilot 云端智能体 适用对象为',
      '已啟用 Copilot 雲端代理程式 適用對象為',
      ['common', 'settings', 'enterprise']
    )
    expectPair('by setube.', '操作人 setube。', '執行者 setube。', ['common', 'settings', 'enterprise'])
  })

  it('Copilot 方案页标题按语言显示', () => {
    expectPair(
      'GitHub Copilot · Plans & pricing for every developer & team · GitHub',
      'GitHub Copilot · 面向每位开发者和团队的计划与定价 · GitHub',
      'GitHub Copilot · 為每位開發者和團隊提供的方案與定價 · GitHub',
      ['common', 'features']
    )
  })

  it.each([
    ['https://github.com/settings/copilot/coding_agent', 'Address code scanning alerts', '处理代码扫描警报', '處理程式碼掃描警示'],
    ['https://github.com/settings/copilot/agent-secrets', '1 additional organization', '1 个其他组织', '1 個其他組織'],
    [
      'https://github.com/settings/security-log',
      'Copilot cloud agent has been enabled for',
      '已启用 Copilot 云端智能体 适用对象为',
      '已啟用 Copilot 雲端代理程式 適用對象為'
    ],
    [
      'https://github.com/enterprises/1114369638/settings/copilot',
      'Try GitHub Copilot Business risk-free',
      '免费试用 GitHub Copilot 商业版',
      '免費試用 GitHub Copilot 商業版'
    ],
    ['https://github.com/settings/billing/usage', '355.54 gigabyte-hours', '355.54 GB·小时', '355.54 GB·小時'],
    ['https://github.com/settings/billing/plans', 'Compare plans for 谦君', '比较 谦君 的计划', '比較 謙君 的方案'],
    [
      'https://github.com/features/copilot/plans',
      'GitHub Copilot · Plans & pricing for every developer & team · GitHub',
      'GitHub Copilot · 面向每位开发者和团队的计划与定价 · GitHub',
      'GitHub Copilot · 為每位開發者和團隊提供的方案與定價 · GitHub'
    ],
    ['https://github.com/notifications', 'agent-session-finished', '智能体会话已完成', '代理工作階段已完成'],
    ['https://github.com/pulls/authored', 'Review involves', '审查涉及', '審查涉及']
  ])('通过实际页面路由匹配：%s', (url, text, simplified, traditional) => {
    const pages = detectPages(new URL(url))
    expect(cn.translate(text, pages), `简体：${text}`).toBe(simplified)
    expect(tw.translate(text, pages), `繁体：${text}`).toBe(traditional)
  })

  it('购买页保留组织标识符', () => {
    const pages = detectPages(new URL('https://github.com/github-copilot/purchase?priority=business'))
    expect(cn.translate('setube-organization', pages)).toBeUndefined()
    expect(tw.translate('setube-organization', pages)).toBeUndefined()
  })

  it.each([
    ['Review involves', '审查涉及', '審查涉及'],
    ['Has review involves', '有审查涉及', '有審查涉及'],
    ['Has review-involves', '有审查涉及', '有審查涉及'],
    ['Has Review involves, Review involves', '有审查涉及，审查涉及', '有審查涉及，審查涉及'],
    ['Review involves, Filter', '审查涉及，筛选器', '審查涉及，篩選器'],
    ['Type', '类型', '類型'],
    ['有 review involves', '有审查涉及', '有審查涉及'],
    ['review-involves', '审查涉及', '審查涉及'],
    ['Exclude review-involves', '排除审查涉及', '排除審查涉及']
  ])('拉取请求筛选：%s', (text, simplified, traditional) => {
    expectPair(text, simplified, traditional, ['common', 'repository', 'pulls'])
  })

  it.each([
    ['contribution', '贡献', '貢獻'],
    ['documentation', '文档', '說明文件'],
    ['duplicate', '重复', '重複'],
    ['enhancement', '改进', '改進'],
    ['feedback', '反馈', '意見回饋'],
    ['good first issue', '适合新手的议题', '適合新手的議題'],
    ['help wanted', '需要帮助', '需要協助'],
    ['invalid', '无效', '無效'],
    ['question', '疑问', '疑問'],
    ['rule', '规则', '規則'],
    ['wontfix', '不予修复', '不予修正']
  ])('拉取请求标签：%s', (label, simplified, traditional) => {
    expect(cn.translateLabel(label, 'name')).toBe(simplified)
    expect(tw.translateLabel(label, 'name')).toBe(traditional)
  })

  it('拉取请求页面复用默认议题类型译名', () => {
    expect(cn.translateLabel('Feature', 'type')).toBe('功能')
    expect(cn.translateLabel('Task', 'type')).toBe('任务')
    expect(tw.translateLabel('Feature', 'type')).toBe('功能')
    expect(tw.translateLabel('Task', 'type')).toBe('任務')
  })
})
