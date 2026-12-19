import { afterEach, describe, expect, it } from 'vitest'
import { patternKey } from '../../../src/core/inline-key'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const BASE = 'https://github.com'
const CASES = [
  {
    name: 'zh-CN',
    bundle: zhCN,
    expected: {
      transfer: '已成功将应用转让给 1962257451。',
      created: '应用已创建成功',
      callback: '回调 URL 必须是有效的网址',
      pending: '有 1 个待处理的应用转让请求。你可以在下方查看。',
      pendingTitle: '待处理的转让请求',
      transferRequestedBy: '转让申请人',
      manager: '这些人员可以管理 1234das7da 的设置、权限和 Web 钩子。',
      registered: '已注册的 GitHub 应用',
      registeredIntro: '在此管理由此组织注册的应用。安装到此组织的应用（包括组织自己的应用）请在“已安装的 GitHub 应用”中单独管理。',
      installedIntro: '在此管理安装到此组织的应用的访问权限。由此组织注册的应用请在“已注册的 GitHub 应用”中单独管理。',
      permissions: '此应用将拥有读取权限并可访问公开资源',
      warning: '你的组织已启用第三方应用限制。转让 5 后，此应用将无法再访问你组织的资源。有关第三方应用限制及重新启用访问权限的信息，请参阅 {}。',
      restricted: '{} 组织限制了可访问其数据的应用。此应用目前仅能以只读方式访问该组织的公开数据。',
      completed: '完成此次转让后，{} 应用将不再受这些限制。',
      reminder: ['你的拉取请求已获批准或收到修改请求', '你已被分配到一个拉取请求'],
      dashboard: ['议题状态和存储库看板预览改进', 'GitHub Copilot 中的程序化工具调用', '议题附件现已全面开放']
    }
  },
  {
    name: 'zh-TW',
    bundle: zhTW,
    expected: {
      transfer: '已成功將應用程式轉移給 1962257451。',
      created: '應用程式已成功建立',
      callback: '回呼 URL 必須是有效的網址',
      pending: '有 1 個待處理的應用程式轉移請求。你可以在下方檢視。',
      pendingTitle: '待處理的轉移請求',
      transferRequestedBy: '轉移申請人',
      manager: '這些人員可以管理 1234das7da 的設定、權限和 Web 鉤子。',
      registered: '已註冊的 GitHub 應用程式',
      registeredIntro: '在此管理由此組織註冊的應用程式。安裝在此組織上的應用程式（包括組織自己的應用程式）請在「已安裝的 GitHub 應用程式」中個別管理。',
      installedIntro: '在此管理安裝於此組織之應用程式的存取權。由此組織註冊的應用程式請在「已註冊的 GitHub 應用程式」中個別管理。',
      permissions: '此應用程式將擁有讀取權限並可存取公開資源',
      warning: '你的組織已啟用第三方應用程式限制。轉移 5 後，此應用程式將無法再存取你組織的資源。有關第三方應用程式限制及重新啟用存取權的資訊，請參閱 {}。',
      restricted: '{} 組織限制了可存取其資料的應用程式。此應用程式目前僅能以唯讀方式存取該組織的公開資料。',
      completed: '完成此次轉移後，{} 應用程式將不再受這些限制。',
      reminder: ['你的拉取請求已獲核准或收到修改要求', '你已獲指派至拉取請求'],
      dashboard: ['議題狀態與儲存庫看板預覽改進', 'GitHub Copilot 中的程式化工具呼叫', '議題成品現已全面開放']
    }
  }
] as const

let translator: Translator | undefined
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.replaceChildren()
  history.replaceState(null, '', '/')
})

describe.each(CASES)('reported organization application surfaces ($name)', ({ bundle, expected }) => {
  const matcher = createMatcher(bundle)
  const pagesAt = (path: string) => detectPages(new URL(path, BASE))
  const at = (path: string, source: string) => matcher.translate(source, pagesAt(path))
  const inlineAt = (path: string, sourcePattern: string) => matcher.translateInline(patternKey(sourcePattern), pagesAt(path))

  it('covers OAuth transfers, validation, organization registrations, and publisher verification', () => {
    expect(at('/settings/applications/4102439', 'Successfully transferred application to 1962257451.')).toBe(expected.transfer)
    expect(at('/settings/applications', 'Callback URL must be a valid URL')).toBe(expected.callback)
    expect(at('/settings/applications/4102439', 'Application created successfully')).toBe(expected.created)
    expect(at('/organizations/19622574512/settings/applications', 'Pending transfer requests')).toBe(expected.pendingTitle)
    expect(at('/organizations/19622574512/settings/applications', 'Application transfer requested by')).toBe(expected.transferRequestedBy)
    expect(at('/organizations/19622574512/settings/applications', 'has 1 pending application transfer request. You can review those below.')).toBe(expected.pending)
    expect(at('/organizations/19622574512/settings/apps', 'Registered GitHub Apps')).toBe(expected.registered)
    expect(
      at(
        '/organizations/19622574512/settings/apps',
        'Manage apps registered by this organization here. Apps installed on this organization, including its own apps, are managed separately under Installed GitHub Apps.'
      )
    ).toBe(expected.registeredIntro)
    expect(at('/organizations/19622574512/settings/apps/1234das7da/client_secrets', 'by')).toBe('由')
    expect(at('/organizations/19622574512/settings/apps/1234das7da/key_pairs', 'by')).toBe('由')
    expect(at('/organizations/19622574512/settings/apps/1234das7da', '19622574512 settings')).toBe(
      bundle === zhCN ? '19622574512 设置' : '19622574512 設定'
    )
    expect(at('/organizations/19622574512/settings/apps/1234das7da', 'Credentials')).toBe(bundle === zhCN ? '凭据' : '認證資料')
    expect(at('/organizations/19622574512/settings/apps/1234das7da', 'These people can manage settings, permissions and webhooks for 1234das7da.')).toBe(expected.manager)
    expect(at('/organizations/19622574512/settings/apps/1234das7da/installations', 'Install 1234das7da')).toBe(
      bundle === zhCN ? '安装 1234das7da' : '安裝 1234das7da'
    )
    expect(at('/organizations/19622574512/settings/publisher', 'Valid profile picture, display name, location and verified email')).toBe(
      bundle === zhCN ? '有效的个人资料图片、显示名称、地点和已验证的电子邮件' : '有效的個人資料圖片、顯示名稱、地點和已驗證的電子郵件'
    )
  })

  it('translates split transfer warnings and application access restrictions', () => {
    expect(
      inlineAt(
        '/organizations/19622574512/settings/applications/4103487',
        'Your organization has third-party application restrictions enabled. After transferring 5, it will no longer be able to access your organization’s resources. For more information on third-party application restrictions and re-enabling access, see {}.'
      )
    ).toBe(expected.warning)
    expect(
      inlineAt(
        '/organizations/19622574512/settings/applications/transfers/71603',
        'The {} organization restricts the applications that may access its data. This application currently has limited, read-only access to this organization’s public data.'
      )
    ).toBe(expected.restricted)
    expect(
      inlineAt(
        '/organizations/19622574512/settings/applications/transfers/71603',
        'Completing this transfer will remove these restrictions for the {} application.'
      )
    ).toBe(expected.completed)
  })

  it('covers installed-app pages, install authorization, reminders, and dashboard headlines', () => {
    expect(
      at(
        '/organizations/19622574512/settings/installations',
        'Manage the access of apps installed on this organization here. Apps registered by this organization are managed separately under Registered GitHub Apps.'
      )
    ).toBe(expected.installedIntro)
    expect(at('/settings/installations/191505605', 'No permissions')).toBe(bundle === zhCN ? '无权限' : '無權限')
    expect(at('/settings/installations/191505605', 'This App does not require access to your repositories.')).toBe(
      bundle === zhCN ? '此应用不需要访问你的存储库。' : '此應用程式不需要存取你的儲存庫。'
    )
    expect(at('/apps/1234das7da/installations/new/permissions', 'Select user to authorize')).toBe(bundle === zhCN ? '选择要授权的用户' : '選擇要授權的使用者')
    document.body.innerHTML = '<main><p>This app will have <strong>read</strong> access to <strong>public</strong> resources</p></main>'
    history.replaceState(null, '', '/apps/1234das7da/installations/new/permissions')
    translator = createTranslator({ host: window, matcher })
    translator.start()
    expect(document.querySelector('main p')?.textContent?.replace(/\s+/g, '')).toBe(expected.permissions)

    expect(at('/settings/reminders/19622574512', 'Your pull request is approved or has changes requested')).toBe(expected.reminder[0])
    expect(at('/settings/reminders/19622574512', 'You are assigned to a pull request')).toBe(expected.reminder[1])
    expect(at('/dashboard', 'Issue statuses and repository boards preview improvements')).toBe(expected.dashboard[0])
    expect(at('/dashboard', 'Programmatic tool calling in GitHub Copilot')).toBe(expected.dashboard[1])
    expect(at('/dashboard', 'Issue artifacts are now generally available')).toBe(expected.dashboard[2])
    expect(
      inlineAt('/apps/48646a84sd6a84d/installations', 'If your browser does not redirect you automatically, please visit {} to continue.')
    ).toBe(bundle === zhCN ? '如果浏览器没有自动跳转，请访问{}继续。' : '如果瀏覽器沒有自動跳轉，請前往{}繼續。')
  })

  it('translates install authorization page titles before the generic install rule', () => {
    const path = '/apps/1234das7da/installations/new/permissions?target_id=363355799&target_type=User'
    const url = new URL(path, BASE)
    const title = translateTitleText(
      'Install & Authorize on your personal account 1962257451',
      text => matcher.translate(text, detectPages(url)),
      url.pathname,
      url.hostname
    )
    expect(title).toBe(bundle === zhCN ? '安装并授权到个人帐户 1962257451' : '在個人帳號 1962257451 上安裝並授權')
  })

  it('translates the remaining application related page titles', () => {
    const title = (path: string, source: string): string => {
      const url = new URL(path, BASE)
      return translateTitleText(source, text => matcher.translate(text, detectPages(url)), url.pathname, url.hostname)
    }
    expect(title('/organizations/19622574512/settings/applications', '19622574512 - OAuth applications')).toBe(
      bundle === zhCN ? '19622574512 - OAuth 应用' : '19622574512 - OAuth 應用程式'
    )
    expect(title('/settings/reminders/19622574512', 'Scheduled reminders - 19622574512 - Edit')).toBe(
      bundle === zhCN ? '预定提醒 - 19622574512 - 编辑' : '排定的提醒 - 19622574512 - 編輯'
    )
    expect(title('/apps/1234das7da/installations/new', 'Select Account')).toBe(bundle === zhCN ? '选择帐户' : '選擇帳號')
  })
})
