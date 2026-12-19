import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const TITLES = [
  [
    '/orgs/19622574512/sponsoring/invoiced_billing_accounts/new',
    'Create an invoiced Sponsors account · 19622574512',
    '创建发票计费的赞助帐户 · 19622574512',
    '建立發票計費的贊助帳戶 · 19622574512'
  ],
  [
    '/organizations/19622574512/settings/custom-property',
    'Settings · Custom properties · 19622574512 · Create custom property',
    '设置 · 自定义属性 · 19622574512 · 新建自定义属性',
    '設定 · 自訂屬性 · 19622574512 · 新增自訂屬性'
  ],
  [
    '/organizations/19622574512/settings/custom-property/1',
    'Settings · Custom properties · 19622574512 · 1',
    '设置 · 自定义属性 · 19622574512 · 1',
    '設定 · 自訂屬性 · 19622574512 · 1'
  ],
  [
    '/organizations/19622574512/settings/issue-fields/new',
    'Settings · Issue Fields · 19622574512 · Create',
    '设置 · 议题字段 · 19622574512 · 创建',
    '設定 · 議題欄位 · 19622574512 · 建立'
  ],
  [
    '/organizations/19622574512/settings/security_products/configurations/setup/new',
    'Settings · Set up Advanced Security · 19622574512',
    '设置 · 设置高级安全 · 19622574512',
    '設定 · 設定進階安全性 · 19622574512'
  ],
  [
    '/organizations/19622574512/settings/security_products',
    'Settings · Security configurations · 19622574512',
    '设置 · 安全配置 · 19622574512',
    '設定 · 安全性設定 · 19622574512'
  ],
  [
    '/organizations/19622574512/settings/code-quality',
    'Settings · Code quality · 19622574512',
    '设置 · 代码质量 · 19622574512',
    '設定 · 程式碼品質 · 19622574512'
  ],
  [
    '/orgs/19622574512/domain/new',
    'Verified & approved domains',
    '已验证和批准的域',
    '已驗證和核准的網域'
  ],
  ['/organizations/19622574512/settings/audit-log', 'Audit log', '审核日志', '稽核記錄']
] as const

describe.each([
  ['zh-CN', zhCN, 2],
  ['zh-TW', zhTW, 3]
] as const)('organization settings page title audit: %s', (_locale, bundle, expectedIndex) => {
  const matcher = createMatcher(bundle)

  it.each(TITLES)('%s title is fully translated', (path, source, ...expected) => {
    const url = new URL(path, 'https://github.com')
    expect(
      translateTitleText(source, text => matcher.translate(text, detectPages(url)), url.pathname, url.hostname)
    ).toBe(expected[expectedIndex - 2])
  })
})
