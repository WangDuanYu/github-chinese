import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { detectPages } from '../../../src/core/page'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const CASES = [
  {
    name: 'zh-CN',
    bundle: zhCN,
    expected: {
      sponsorLead: '生成发票时的最低充值金额为',
      sponsorAmount: '5,000 美元',
      sponsorTail: '。我们将收取 3% 的费用并将剩余金额存入你的帐户。',
      field: '/ 新建字段',
      securityScope: '以及之后新增的所有专用和内部存储库。',
      applying: '正在将 19622574512-org-config-2 应用于约 0 个存储库',
      edit: '编辑 19622574512-org-config-1',
      enforcement: '19622574512-org-config-2 的强制实施详情',
      publicDefault: '新公共存储库的默认配置。',
      auditPublic:
        '19622574512-org-config-2 已更新为新建公共存储库的默认配置，适用于 19622574512 组织',
      auditPrivate:
        '19622574512-org-config-1 已更新为新建专用和内部存储库的默认配置，适用于 19622574512 组织',
      issueTip: '查找所有满足以下条件的打开议题',
      issueStatusTip: '查找所有有进行中开发工作的打开议题可使用',
      issueFooter: '在任一议题或拉取请求中使用，即可返回议题列表页。',
      issueMixFilters: '组合使用筛选器以缩小查找范围。',
      issueExcludeLabel: '排除带有以下标签的所有内容',
      issueLongDiscussions: '关注长讨论可使用',
      issueUpdatedRecently: '最近三天内更新的：',
      issueCreatedByMe: '查找你创建的所有内容可搜索',
      issueNoLabel: '将显示所有没有标签的内容。',
      issueNoMilestone: '将显示所有没有里程碑的内容。',
      issueNotAssigned: '查看所有未分配的内容。',
      issueOld: '一个月内未更新的内容：',
      issueMentions: '想知道谁在讨论你？查看 @',
      issueMentionFilter: '的提及可使用',
      issueNotify: '在议题中提及某人以通知对方，例如：@',
      issueOwn: '你自己的议题可使用',
      dashboard: '在 GitHub Copilot 应用中处理 Word、Excel 和 PowerPoint 文件',
      with: '并满足',
      issueWith: '并满足 缺陷',
      query: '请尝试其他查询。',
      additionalSecurity: '额外的 GitHub 高级安全',
      required: '必需',
      editSelected: '编辑所选存储库',
      available: '• 0 个可用',
      zeroExisting: '这些设置将应用于0 个现有存储库以及之后新增的所有存储库。',
      removedDefault: '19622574512-org-config-2 已不再是 19622574512 组织中新建存储库的默认配置',
      defaultBranch: '将 19622574512 组织中新建存储库的默认分支设置更新为 main',
      preventedRepos: '禁止 19622574512 组织的成员创建公共、专用和内部存储库',
      publicRepos: '允许 19622574512 组织的成员仅创建公共存储库',
      forkEnabled: '已为 19622574512 组织启用专用存储库复刻。',
      collaboratorsLimit: '已为 19622574512 组织禁用仅限协作者的互动限制',
      dashboardNews: [
        'GitHub Copilot 中的图像生成功能现已全面开放',
        'GitHub Desktop 4.0：Copilot 辅助提交和按帐户区分的提交',
        '查看并移除组织对你的 npm 软件包的访问权限'
      ]
    }
  },
  {
    name: 'zh-TW',
    bundle: zhTW,
    expected: {
      sponsorLead: '產生發票時的最低儲值金額為',
      sponsorAmount: '5,000 美元',
      sponsorTail: '。我們將收取 3% 的費用並將剩餘金額存入你的帳戶。',
      field: '/ 新增欄位',
      securityScope: '以及之後新增的所有私人和內部儲存庫。',
      applying: '正在將 19622574512-org-config-2 套用至約 0 個儲存庫',
      edit: '編輯 19622574512-org-config-1',
      enforcement: '19622574512-org-config-2 的強制執行詳細資料',
      publicDefault: '新公開儲存庫的預設設定。',
      auditPublic:
        '19622574512-org-config-2 已更新為新公開儲存庫的預設設定，適用於 19622574512 組織',
      auditPrivate:
        '19622574512-org-config-1 已更新為新私人和內部儲存庫的預設設定，適用於 19622574512 組織',
      issueTip: '尋找所有符合下列條件的開啟議題',
      issueStatusTip: '尋找所有有進行中開發工作的開啟議題可使用',
      issueFooter: '在任何議題或 PR 中使用，即可返回議題清單頁。',
      issueMixFilters: '組合使用篩選器以縮小搜尋範圍。',
      issueExcludeLabel: '排除所有帶有下列標籤的內容',
      issueLongDiscussions: '追蹤長篇討論可使用',
      issueUpdatedRecently: '最近三天內更新的內容：',
      issueCreatedByMe: '尋找你建立的所有內容可搜尋',
      issueNoLabel: '會顯示所有沒有標籤的內容。',
      issueNoMilestone: '會顯示所有沒有里程碑的內容。',
      issueNotAssigned: '查看所有未指派的內容。',
      issueOld: '一個月內未更新的內容：',
      issueMentions: '想知道誰在談論你？查看 @',
      issueMentionFilter: '的提及可使用',
      issueNotify: '在議題中提及某人以通知對方，例如：@',
      issueOwn: '你自己的議題可使用',
      dashboard: '在 GitHub Copilot 應用程式中處理 Word、Excel 和 PowerPoint 檔案',
      with: '並符合',
      issueWith: '並符合 錯誤',
      query: '請嘗試其他查詢。',
      additionalSecurity: '額外的 GitHub 進階安全性',
      required: '必需',
      editSelected: '編輯所選儲存庫',
      available: '• 0 個可用',
      zeroExisting: '這些設定將套用至0 個現有儲存庫以及之後新增的所有儲存庫。',
      removedDefault: '19622574512-org-config-2 不再是 19622574512 組織中新建儲存庫的預設設定',
      defaultBranch: '將 19622574512 組織中新建儲存庫的預設分支設定更新為 main',
      preventedRepos: '禁止 19622574512 組織的成員建立公開、私人和內部儲存庫',
      publicRepos: '允許 19622574512 組織的成員僅建立公開儲存庫',
      forkEnabled: '已為 19622574512 組織啟用私人儲存庫分叉。',
      collaboratorsLimit: '已為 19622574512 組織停用僅限協作者的互動限制',
      dashboardNews: [
        'GitHub Copilot 的圖片生成功能現已正式推出',
        'GitHub Desktop 4.0：Copilot 輔助提交與依帳戶區分的提交',
        '檢視並移除組織對你 npm 套件的存取權'
      ]
    }
  }
] as const

describe.each(CASES)('2026-12-11 reported organization and issue surfaces ($name)', ({ name, bundle, expected }) => {
  const matcher = createMatcher(bundle)
  const translateAt = (path: string, source: string): string | undefined => {
    const url = new URL(path, 'https://github.com')
    return matcher.translate(source, detectPages(url))
  }
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  it('handles fragmented invoice copy and the issue field breadcrumb suffix', () => {
    expect(translateAt('/orgs/19622574512/sponsoring/invoiced_billing_accounts/new', 'The minimum deposit amount when generating an invoice is')).toBe(
      expected.sponsorLead
    )
    expect(translateAt('/orgs/19622574512/sponsoring/invoiced_billing_accounts/new', '$5,000 USD')).toBe(expected.sponsorAmount)
    expect(
      translateAt(
        '/orgs/19622574512/sponsoring/invoiced_billing_accounts/new',
        '. We will apply a 3% fee and deposit the remaining amount into your account.'
      )
    ).toBe(expected.sponsorTail)
    expect(translateAt('/organizations/19622574512/settings/issue-fields/new', '/ New field')).toBe(expected.field)
  })

  it('translates security configuration status, defaults, and dynamic tooltips', () => {
    const path = '/organizations/19622574512/settings/security_products'
    expect(translateAt(path, 'and all new private and internal repositories going forward.')).toBe(expected.securityScope)
    expect(translateAt(path, 'Applying 19622574512-org-config-2 to about 0 repositories')).toBe(expected.applying)
    expect(translateAt(path, 'Edit 19622574512-org-config-1')).toBe(expected.edit)
    expect(translateAt(path, 'Enforcement details for 19622574512-org-config-2')).toBe(expected.enforcement)
    expect(translateAt(path, 'Default for new public repositories.')).toBe(expected.publicDefault)
    expect(translateAt(path, '• 0 available')).toBe(expected.available)
    expect(translateAt(path, 'Use a different query.')).toBe(expected.query)
    expect(translateAt(path, 'additional GitHub Advanced Security')).toBe(expected.additionalSecurity)
    expect(translateAt(path, 'required')).toBe(expected.required)
    expect(translateAt(path, 'Edit selected repositories')).toBe(expected.editSelected)
    expect(translateAt(path, 'These settings will apply to 0 existing repositories and all new repositories going forward.')).toBe(expected.zeroExisting)
    expect(translateAt(path, 'Edit 123')).toMatch(/123/)
    expect(translateAt(path, 'Enforcement details for 123')).toMatch(/123/)
    expect(translateAt(path, 'Enforced for repository owners')).toBe(name === 'zh-CN' ? '对存储库所有者强制实施' : '對儲存庫擁有者強制執行')
    expect(translateAt(path, 'This blocks repository owners from changing features that are explicitly enabled or disabled.')).toBe(
      name === 'zh-CN' ? '这会阻止存储库所有者更改明确启用或禁用的功能。' : '這會阻止儲存庫擁有者變更明確啟用或停用的功能。'
    )
  })

  it('matches security setup and configuration creation routes, including split status copy', () => {
    const setupPath = '/organizations/19622574512/settings/security_products/configurations/setup/new'
    const configurationPath = '/organizations/19622574512/settings/security_products/configurations/new'
    expect(translateAt(setupPath, 'Use a different query.')).toBe(expected.query)
    expect(translateAt(setupPath, 'additional GitHub Advanced Security')).toBe(expected.additionalSecurity)
    expect(translateAt(setupPath, 'required')).toBe(expected.required)
    expect(translateAt(setupPath, '• 0 available')).toBe(expected.available)
    expect(translateAt(setupPath, 'Edit selected repositories')).toBe(expected.editSelected)
    expect(translateAt(setupPath, 'These settings will apply to 0 existing repositories and all new repositories going forward.')).toBe(
      expected.zeroExisting
    )
    expect(translateAt(configurationPath, 'Override existing repository settings and enablethis feature.')).toBe(
      name === 'zh-CN' ? '覆盖现有存储库设置并启用此功能。' : '覆寫現有儲存庫設定並啟用此功能。'
    )
    expect(translateAt(configurationPath, 'Default setup will use standard GitHub runners torun scans.')).toBe(
      name === 'zh-CN' ? '默认设置将使用标准 GitHub 运行器运行扫描。' : '預設設定會使用標準 GitHub 執行器執行掃描。'
    )
    expect(translateAt(configurationPath, 'Anyone with write access')).toBe(name === 'zh-CN' ? '任何拥有写入权限的人' : '任何擁有寫入權限的人')
  })

  it('translates the existing repository count when it is split across DOM nodes', () => {
    const url = new URL('/organizations/19622574512/settings/security_products/configurations/setup/new', 'https://github.com')
    document.body.innerHTML =
      '<p id="scope">These settings will apply to <span>0</span> existing repositories and all new repositories going forward.</p>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(url) })
    translator.start()
    expect(document.getElementById('scope')?.textContent).toBe(expected.zeroExisting)
  })

  it('translates complete audit events while retaining organization and configuration names', () => {
    const path = '/organizations/19622574512/settings/audit-log'
    expect(
      translateAt(path, '19622574512-org-config-2 updated to default configuration for new public repositories in 19622574512 organization')
    ).toBe(expected.auditPublic)
    expect(
      translateAt(
        path,
        '19622574512-org-config-1 updated to default configuration for new private and internal repositories in 19622574512 organization'
      )
    ).toBe(expected.auditPrivate)
  })

  it('translates split audit event summaries as a whole, including the organization connector', () => {
    const url = new URL('/organizations/19622574512/settings/audit-log', 'https://github.com')
    document.body.innerHTML = [
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Updated <span class="context">123</span> in <span class="context">19622574512</span> organization</div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div><span class="context">123</span> updated to default configuration for new public repositories in <span class="context">19622574512</span> organization</div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Updated default branch setting for new repositories in the <a>19622574512</a> organization to <code>main</code></div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div><a>19622574512-org-config-2</a> was removed as the default for new repositories in <a>19622574512</a> organization</div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Prevented the creation of public, private, and internal repositories by members of the <a>19622574512</a> organization</div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Allowed the creation of only public repositories by members of the <a>19622574512</a> organization</div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Enabled forking of private repositories in the <a>19622574512</a> organization.</div></div>',
      '<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>Disabled collaborators only interaction limit for the <a>19622574512</a> organization</div></div>'
    ].join('')
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(url) })
    translator.start()
    const rows = [...document.querySelectorAll('.audit-log-details-cont > div + div')].map(element => element.textContent?.replace(/\s+/g, ' ').trim())
    expect(rows).toEqual([
      name === 'zh-CN' ? '更新了 123，所属组织为 19622574512' : '更新了 123，所屬組織為 19622574512',
      name === 'zh-CN'
        ? '123 已更新为新建公共存储库的默认配置，适用于 19622574512 组织'
        : '123 已更新為新公開儲存庫的預設設定，適用於 19622574512 組織',
      expected.defaultBranch,
      expected.removedDefault,
      expected.preventedRepos,
      expected.publicRepos,
      expected.forkEnabled,
      expected.collaboratorsLimit
    ])
  })

  it('translates rotating issue tips and preserves filter values inside code', () => {
    const path = '/setube/github-chinese/issues'
    expect(translateAt(path, 'Find all open issues with')).toBe(expected.issueTip)
    expect(translateAt(path, 'Find all open issues with in progress development work with')).toBe(expected.issueStatusTip)
    expect(translateAt(path, 'Mix and match filters to narrow down what you’re looking for.')).toBe(expected.issueMixFilters)
    expect(translateAt(path, 'Exclude everything labeled')).toBe(expected.issueExcludeLabel)
    expect(translateAt(path, 'Follow long discussions with')).toBe(expected.issueLongDiscussions)
    expect(translateAt(path, 'Updated in the last three days:')).toBe(expected.issueUpdatedRecently)
    expect(translateAt(path, 'Find everything you created by searching')).toBe(expected.issueCreatedByMe)
    expect(translateAt(path, 'will show everything without a label.')).toBe(expected.issueNoLabel)
    expect(translateAt(path, 'will show everything without a milestone.')).toBe(expected.issueNoMilestone)
    expect(translateAt(path, 'to see everything that’s not assigned.')).toBe(expected.issueNotAssigned)
    expect(translateAt(path, 'What’s not been updated in a month:')).toBe(expected.issueOld)
    expect(translateAt(path, 'Ears burning? Get @')).toBe(expected.issueMentions)
    expect(translateAt(path, 'mentions with')).toBe(expected.issueMentionFilter)
    expect(translateAt(path, 'Notify someone on an issue with a mention, like: @')).toBe(expected.issueNotify)
    expect(translateAt(path, 'Exclude your own issues with')).toBe(name === 'zh-CN' ? '排除你自己的议题可使用' : '排除你自己的議題可使用')
    expect(translateAt(path, 'on any issue or pull request to go back to the issue listing page.')).toBe(expected.issueFooter)

    const url = new URL(path, 'https://github.com')
    document.body.innerHTML = '<div id="issues-index-tip">with <code>bug</code></div>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(url) })
    translator.start()
    expect(document.querySelector('#issues-index-tip')?.textContent).toBe(expected.issueWith)
    expect(matcher.contextual('Adding', detectPages(url))).toContainEqual(['#issues-index-tip', name === 'zh-CN' ? '添加' : '新增'])
    expect(matcher.contextual('your own issues with', detectPages(url))).toContainEqual(['#issues-index-tip', expected.issueOwn])
  })

  it('translates dashboard headlines', () => {
    expect(
      translateAt('/dashboard', 'Work with Word, Excel and PowerPoint files in the GitHub Copilot app')
    ).toBe(expected.dashboard)
    expect(
      [
        'Image generation in GitHub Copilot is generally available',
        'GitHub Desktop 4.0: Copilot-assisted and per-account commits',
        'View and remove organization access to your npm packages'
      ].map(source => translateAt('/dashboard', source))
    ).toEqual(expected.dashboardNews)
  })
})
