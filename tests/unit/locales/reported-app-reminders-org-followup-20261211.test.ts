import { afterEach, describe, expect, it } from 'vitest'
import { patternKey } from '../../../src/core/inline-key'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const URL_BASE = 'https://github.com'
const APPLICATIONS = '/organizations/19622574512/settings/applications/4102439'
const REMINDERS = '/settings/reminders/19622574512'
const ORG_SETTINGS = '/organizations/19622574512/settings/interaction_limits'
const AUDIT_LOG = '/organizations/19622574512/settings/audit-log'
const ISSUES = '/setube/github-chinese/issues'

const CASES = [
  {
    name: 'zh-CN',
    bundle: zhCN,
    expected: {
      urlError: '网址必须是有效的网址',
      appCreated: '应用已创建成功',
      transferSuccess: '已成功将应用转让给 1962257451。',
      cancelled: '应用转让已取消。',
      missingTransfer: '糟糕！该应用转让请求不存在，或已被应用所有者取消。',
      transferRequest: '转让请求',
      description: '没有关于',
      owner: '由以下人员开发并拥有',
      website: '网站',
      complete: '完成转让',
      users: '用户',
      help: '我们的帮助文档',
      descriptionInline: '没有关于 {} 的描述',
      ownerInline: '由 {} 开发并拥有',
      usersInline: '{#} 个用户',
      restrictionInline:
        '你的组织已启用第三方应用限制。转让 {#} 后，此应用将无法再访问你组织的资源。有关第三方应用限制及重新启用访问权限的信息，请参阅 {}',
      reminders: [
        '接收等待你处理的拉取请求审查提醒。',
        '接收等待你团队处理的拉取请求审查提醒。',
        '为拉取请求启用实时提醒',
        '拉取请求中发生特定事件时立即接收 Slack 消息。',
        '留空以选择所有团队，或输入以逗号分隔的团队标识（最多 5 个团队）',
        '有人请求你审查拉取请求',
        '有人请求你的团队审查拉取请求',
        '有人在你的拉取请求中发表评论',
        '有人在你参与的拉取请求讨论串中发表评论',
        '有人在拉取请求评论中提及你',
        '你的拉取请求已合并',
        '你的拉取请求有检查失败',
        '检查名称',
        '用逗号分隔'
      ],
      blocked: '已在 octo-org 组织中阻止 octocat。',
      contentClosed: '正在关闭 1 创建的内容。',
      interactionSaved: '已保存组织交互限制设置。',
      blockPrefix: '你即将阻止：',
      privacyNote: '请勿填写法定姓名、电子邮件地址等个人信息。此备注仅组织管理员可见。',
      draftCount: '草稿拉取请求计入此限制。',
      auditPublic: '已更新为以下组织新建公共存储库的默认配置',
      auditPrivate: '已更新为以下组织新建专用和内部存储库的默认配置',
      domainApproved: '域名已获批准',
      domainPending: '域名等待验证',
      mannequins: '未找到匹配的占位帐户'
    }
  },
  {
    name: 'zh-TW',
    bundle: zhTW,
    expected: {
      urlError: '網址必須是有效的網址',
      appCreated: '應用程式已成功建立',
      transferSuccess: '已成功將應用程式轉移給 1962257451。',
      cancelled: '應用程式轉移已取消。',
      missingTransfer: '糟糕！該應用程式轉移請求不存在，或已由應用程式擁有者取消。',
      transferRequest: '轉移請求',
      description: '沒有關於',
      owner: '開發及擁有者',
      website: '網站',
      complete: '完成轉移',
      users: '位使用者',
      help: '我們的說明文件',
      descriptionInline: '沒有關於 {} 的描述',
      ownerInline: '由 {} 開發及擁有',
      usersInline: '{#} 位使用者',
      restrictionInline:
        '你的組織已啟用第三方應用程式限制。轉移 {#} 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱 {}',
      reminders: [
        '接收等待你處理的拉取請求審查提醒。',
        '接收等待你團隊處理的拉取請求審查提醒。',
        '為拉取請求啟用即時警示',
        '拉取請求中發生特定事件時立即接收 Slack 訊息。',
        '留白以選取所有團隊，或輸入以逗號分隔的團隊代稱（最多 5 個團隊）',
        '有人要求你審查拉取請求',
        '有人要求你的團隊審查拉取請求',
        '有人在你的拉取請求中留言',
        '有人在你參與的拉取請求討論串中留言',
        '有人在拉取請求留言中提及你',
        '你的拉取請求已合併',
        '你的拉取請求有檢查失敗',
        '檢查名稱',
        '以逗號分隔'
      ],
      blocked: '已在 octo-org 組織中封鎖 octocat。',
      contentClosed: '正在關閉 1 建立的內容。',
      interactionSaved: '已儲存組織互動限制設定。',
      blockPrefix: '你即將封鎖：',
      privacyNote: '請勿填寫法定姓名、電子郵件地址等個人資訊。只有組織管理員能看到此備註。',
      draftCount: '草稿拉取請求計入此限制。',
      auditPublic: '已更新為下列組織新公開儲存庫的預設設定',
      auditPrivate: '已更新為下列組織新私人和內部儲存庫的預設設定',
      domainApproved: '網域已獲核准',
      domainPending: '網域等待驗證',
      mannequins: '找不到相符的佔位帳號'
    }
  }
] as const

describe.each(CASES)('2026-12-11 reported application and reminder copy ($name)', ({ bundle, expected }) => {
  const matcher = createMatcher(bundle)
  const at = (path: string, source: string): string | undefined => matcher.translate(source, detectPages(new URL(path, URL_BASE)))
  const inlineAt = (path: string, pattern: string): string | undefined =>
    matcher.translateInline(patternKey(pattern), detectPages(new URL(path, URL_BASE)))
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  it('covers OAuth application pages with dynamic values intact', () => {
    expect(at(APPLICATIONS, 'Url must be a valid URL')).toBe(expected.urlError)
    expect(at(APPLICATIONS, 'Application created successfully')).toBe(expected.appCreated)
    expect(at('/settings/applications/4102439', 'Successfully transferred application to 1962257451.')).toBe(expected.transferSuccess)
    expect(at('/settings/applications', 'Application transfer was canceled.')).toBe(expected.cancelled)
    expect(
      at('/settings/applications', 'Oops! That application transfer request doesn’t exist or was canceled by the application owner.')
    ).toBe(expected.missingTransfer)
    expect(at(APPLICATIONS, 'Transfer request')).toBe(expected.transferRequest)
    expect(at(APPLICATIONS, 'No description for')).toBe(expected.description)
    expect(at(APPLICATIONS, 'Developed and owned by')).toBe(expected.owner)
    expect(at(APPLICATIONS, 'Website')).toBe(expected.website)
    expect(at(APPLICATIONS, 'Complete transfer')).toBe(expected.complete)
    expect(at(APPLICATIONS, 'users')).toBe(expected.users)
    expect(at(APPLICATIONS, 'our help documentation')).toBe(expected.help)
    expect(inlineAt(APPLICATIONS, 'No description for {}')).toBe(expected.descriptionInline)
    expect(inlineAt(APPLICATIONS, 'Developed and owned by {}')).toBe(expected.ownerInline)
    expect(inlineAt(APPLICATIONS, '{#} users')).toBe(expected.usersInline)
    expect(
      inlineAt(
        APPLICATIONS,
        'Your organization has third-party application restrictions enabled. After transferring {#}, it will no longer be able to access your organization’s resources. For more information on third-party application restrictions and re-enabling access, see {}'
      )
    ).toBe(expected.restrictionInline)
  })

  it('translates reminder descriptions and localizes AM/PM only inside reminder time controls', () => {
    const reminders = [
      'Receive reminders for pull request reviews waiting on you.',
      'Receive reminders for pull request reviews waiting on your team.',
      'Enable real-time alerts for pull requests',
      'Receive immediate Slack messages when certain events happen within pull requests.',
      'Leave blank for all teams, or enter comma-separated team slugs (maximum 5 teams)',
      'Your pull request review is requested',
      "Your team's pull request review is requested",
      'Someone comments on your pull request',
      "Someone comments in a thread you're in on a pull request",
      'You are mentioned in a comment on a pull request',
      'Your pull request is merged',
      'Your pull request has failed checks',
      'Check names',
      'Separate with commas'
    ]
    expect(reminders.map(text => at(REMINDERS, text))).toEqual(expected.reminders)

    const url = new URL(REMINDERS, URL_BASE)
    document.body.innerHTML =
      '<span class="js-delivery-time-summary-text">9:00 AM</span><span class="js-delivery-time-zone-summary-text">(GMT +08:00) Asia/Shanghai</span><label class="SelectMenu-item"><input class="js-delivery-time-input" value="6:00 PM"><span>6:00 PM</span></label>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(url) })
    translator.start()

    expect(document.querySelector('.js-delivery-time-summary-text')?.textContent).toBe('上午 9:00')
    expect(document.querySelector('label.SelectMenu-item span')?.textContent).toBe('下午 6:00')
    expect(document.querySelector('.js-delivery-time-zone-summary-text')?.textContent).toBe('(GMT +08:00) Asia/Shanghai')
    expect(matcher.translate('Asia/Shanghai', detectPages(url))).toBeUndefined()
  })

  it('handles organization domains, mannequin search, blocking, interaction limits, and targeted audit-log fragments', () => {
    expect(at('/organizations/19622574512/settings/domains', 'Domain is approved')).toBe(expected.domainApproved)
    expect(at('/organizations/19622574512/settings/domains', 'Domain is pending verification')).toBe(expected.domainPending)
    expect(at(ORG_SETTINGS, 'No matching mannequins were found')).toBe(expected.mannequins)
    expect(at(ORG_SETTINGS, 'You are about to block:')).toBe(expected.blockPrefix)
    expect(at(ORG_SETTINGS, 'octocat has been blocked from the octo-org organization.')).toBe(expected.blocked)
    expect(at(ORG_SETTINGS, 'Content created by 1 is being closed.')).toBe(expected.contentClosed)
    expect(
      at(
        ORG_SETTINGS,
        'Please don’t include any personal information such as legal names or email addresses. This note will only be visible to org admins.'
      )
    ).toBe(expected.privacyNote)
    expect(at(ORG_SETTINGS, 'Organization interaction limit settings saved.')).toBe(expected.interactionSaved)
    expect(at(ORG_SETTINGS, 'Draft pull requests count toward this limit.')).toBe(expected.draftCount)
    expect(at(AUDIT_LOG, 'updated to default configuration for new public repositories in')).toBe(expected.auditPublic)
    expect(at(AUDIT_LOG, 'updated to default configuration for new private and internal repositories in')).toBe(expected.auditPrivate)
    expect(at(AUDIT_LOG, 'in')).toBeUndefined()
  })

  it('keeps rotating issue-tip fragments localized in their hint container', () => {
    const pages = detectPages(new URL(ISSUES, URL_BASE))
    const candidate = matcher.contextual('Adding', pages)
    expect(candidate).toContainEqual(['#issues-index-tip', bundle === zhCN ? '添加' : '新增'])
    expect(matcher.contextual('with', pages)).toContainEqual(['#issues-index-tip', bundle === zhCN ? '并满足' : '並符合'])
    expect(matcher.translate('Adding', pages)).toBeUndefined()
  })
})
