import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const billing = '/enterprises/acme/billing/usage'
const organization = '/orgs/octo-org/people/octocat'
const overview = '/enterprises/acme/security/overview'
const cases = [
  [billing, 'Usage for Jan 1 - Jan 31, 2028.', ['2028', '1月1日', '1月31日']],
  [billing, 'octo-org Wednesday, Jan 5, 2028', ['octo-org', '2028', '1月5日']],
  [billing, 'Actions Linux Wednesday, Jan 5, 2028', ['Linux', '2028', '1月5日']],
  [billing, 'Usage Wednesday, Jan 5 2028, Gross: N/A Billed: N/A Discount: N/A.', ['2028', '1月5日']],
  [
    billing,
    'Actions Linux Wednesday, Jan 5, 2028, Gross: $12.50 Billed: $10.00 Discount: $2.50.',
    ['Linux', '2028', '$12.50', '$10.00', '$2.50']
  ],
  [billing, 'none usage grouped by organizations', []],
  [billing, '3.25 minutes', ['3.25']],
  [billing, '1 minute', ['1']],
  [billing, 'Showing 12 of 2,345 enterprise teams', ['12', '2,345']],
  [billing, 'Showing 1 of 1 enterprise team', ['1']],
  [billing, '12 active cost centers', ['12']],
  [billing, '1 active cost center', ['1']],
  [billing, '0 deleted cost centers', ['0']],
  [billing, '2 删除了 cost centers', ['2']],
  [billing, '8 Enterprise Teams', ['8']],
  [billing, '1 Enterprise Team', ['1']],
  [billing, '12 Repositories', ['12']],
  [billing, '2 Users', ['2']],
  [billing, '1 User', ['1']],
  [billing, 'Remove octocat', ['octocat']],
  [billing, 'Remove octo-org/demo-repository', ['octo-org/demo-repository']],
  [billing, 'Remove 456', ['456']],
  [
    billing,
    "Cost center 'Research 2028' saved successfully! Resource updates are processed in the background and may take a few minutes to complete.",
    ['Research 2028']
  ],
  [overview, 'Nov 18 - Nov 21', ['11月18日', '11月21日']],
  [overview, 'Jan 5 - Jan 12', ['1月5日', '1月12日']],
  [overview, '< 45 days', ['45']],
  [overview, '180+ days', ['180']],
  [overview, '90 - 179 days', ['90', '179']],
  [organization, 'Made octo-bot an owner.', ['octo-bot']],
  [organization, 'invitation to octo-org', ['octo-org']],
  [organization, 'Granted by direct assignment and Review team', ['Review']],
  [organization, "octocat's access for octo-org", ['octocat', 'octo-org']],
  [organization, 'octocat&#39;s access for octo-org', ['octocat', 'octo-org']],
  ['/octocat/example/settings', 'Posted to octo-org on Jan 5, 2028', ['octo-org', '2028']],
  [
    '/organizations/octo-org/settings/pull-requests/new',
    'For a pull request from feature/search into release/2028, the base branch is release/2028.',
    ['feature/search', 'release/2028']
  ]
] as const

describe.each([
  { name: '简体', bundle: zhCN },
  { name: '繁体', bundle: zhTW }
])('本轮设置与账单动态词条（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const translate = (path: string, source: string) => matcher.translateRaw(source, detectPages(new URL(path, 'https://github.com')))
  it.each([
    ['/enterprises/acme/settings/actions/oidc-configuration', 'Issuer claim configuration saved successfully.'],
    ['/organizations/octo-org/settings/variables/agents/new', 'Variable name can only start with a letter or underscore.'],
    [
      '/orgs/octo-org/people?enable_tip=true',
      'Some invalid users were selected. Members who have been granted membership through an enterprise team cannot be converted to outside collaborators.'
    ],
    ['/organizations/octo-org/settings/security_analysis', 'Could not update Repository settings'],
    ['/organizations/octo-org/settings/security_analysis/custom_patterns/123', 'In progress'],
    ['/organizations/octo-org/settings/security_analysis/custom_patterns/123', 'Dry run in progress'],
    [
      '/organizations/octo-org/settings/security_analysis/custom_patterns/123',
      'Nothing to display yet. Click refresh above to check again'
    ],
    ['/organizations/octo-org/settings/security_analysis/custom_patterns/456', 'Unpublished pattern'],
    ['/orgs/octo-org/invitations/octocat/edit', 'GitHub · Where software is built']
  ])('远端操作提示在对应路由加载：%s：%s', (path, source) => {
    expect(translate(path, source)).toBeDefined()
    expect(translate(path, source)).not.toBe(source)
  })
  it.each(cases)('%s：%s', (path, source, preserved) => {
    const translated = translate(path, source)
    expect(translated).toBeDefined()
    expect(translated).not.toBe(source)
    expect(translated).not.toContain('undefined')
    for (const value of preserved) expect(translated).toContain(value)
  })
  it.each([
    [billing, 'Usage for tomorrow - yesterday.'],
    [billing, 'Usage tomorrow, Gross: N/A Billed: N/A Discount: N/A.'],
    [billing, 'Usage Wednesday, Jan 5 2028, Gross: unknown Billed: N/A Discount: N/A.'],
    [billing, 'octo org Wednesday, Jan 5, 2028'],
    [billing, 'Remove octocat from this organization'],
    [billing, 'many minutes'],
    [billing, 'Showing many of all enterprise teams'],
    [billing, 'many active cost centers'],
    [overview, '< many days'],
    [overview, 'Jan 5 - whenever'],
    [organization, 'Made octocat a reviewer.'],
    [organization, 'invitation to custom organization'],
    ['/octocat/example/settings', 'Posted to octo-org on someday']
  ])('不扩大句型：%s：%s', (path, source) => {
    expect(translate(path, source)).toBeUndefined()
  })
})
