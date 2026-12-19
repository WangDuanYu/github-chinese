import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { LICENSE_NAMES as cnNames } from '../../../src/locales/zh-CN/code/licenses'
import { LICENSE_NAMES as twNames } from '../../../src/locales/zh-TW/code/licenses'
import { catalog as cnCatalog } from '../../../src/locales/zh-CN/license-policy/catalog'
import { catalog as twCatalog } from '../../../src/locales/zh-TW/license-policy/catalog'

const base = '/enterprises/octo'
const policy = '/settings/advanced_security/license_policy/default'
const profiles = '/settings/profile'
const configuration = '/settings/security_analysis/configurations/new'
const domains = '/domains/123/verification_steps'
const billing = '/billing'

describe.each([
  { name: '简体', bundle: zhCN, catalog: { ...cnNames, ...cnCatalog }, cn: true },
  { name: '繁体', bundle: zhTW, catalog: { ...twNames, ...twCatalog }, cn: false }
])('企业管理页面与许可证允许列表（$name）', ({ bundle, catalog, cn }) => {
  const matcher = createMatcher(bundle)
  const original = location.href
  let t: Translator | undefined
  const translate = (path: string, text: string) => matcher.translateRaw(text, detectPages(new URL(base + path, 'https://github.com')))
  function start(path: string, html: string) {
    history.replaceState(null, '', base + path)
    document.body.innerHTML = html
    t = createTranslator({ host: window, matcher })
    t.start()
    t.flush()
    return t
  }
  afterEach(() => {
    t?.stop()
    t = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', original)
  })

  it('允许列表使用与选择器相同的全名译文，保留版本、标识符与未知名称', () => {
    const prefix = cn ? '于 2031年1月8日添加 • ' : '於 2031年1月8日新增 • '
    for (const [name, translated] of Object.entries(catalog)) {
      expect(translate(policy, 'Added Jan 8, 2031 • ' + name), name).toBe(prefix + translated)
    }
    expect(translate(policy, 'Added January 8, 2031 • MIT License')).toBe(prefix + (cn ? 'MIT 许可证' : 'MIT 授權條款'))
    expect(translate(policy, 'Added 2 days ago · MIT License')).toBe(cn ? '于前天添加 · MIT 许可证' : '於前天新增 · MIT 授權條款')
    expect(translate(policy, 'Added Jan 8, 2031 • octo-package')).toBeUndefined()
    expect(translate(policy, 'Added Jan 8, 2031 • constructor')).toBeUndefined()
    expect(translate(profiles, 'Added Jan 8, 2031 • BSD-2-Clause')).toBeUndefined()
    expect(translate(policy, 'License policy changes have been saved.')).toBe(cn ? '已保存许可证策略更改。' : '已儲存授權條款政策變更。')
  })

  it('筛选结果和异步加载的允许列表保留 SPDX、选择值和焦点标签，停用后恢复原文', () => {
    const engine = start(
      policy,
      `<div role="listbox"><div role="option" data-component="ActionList.Item" aria-label="Selected. BSD-2-Clause. More information available below."><span data-component="ActionList.Item.Label">BSD-2-Clause</span><span data-component="ActionList.Description">BSD-2-Clause</span></div></div>
      <input type="checkbox" value="BSD-2-Clause" aria-label="Select: BSD-2-Clause"><p>BSD-2-Clause</p><div id="list"></div>`
    )
    const item = document.querySelector('[role="option"]')!
    const input = document.querySelector('input')!
    expect(item.firstElementChild!.textContent).toBe('BSD-2-Clause')
    expect(item.lastElementChild!.textContent).toBe(catalog['BSD-2-Clause'])
    expect(item.getAttribute('aria-label')).toBe(cn ? '已选择。BSD-2-Clause。下方有更多信息。' : '已選取。BSD-2-Clause。下方有更多資訊。')
    expect(input.value).toBe('BSD-2-Clause')
    expect(input.getAttribute('aria-label')).toBe(cn ? '选择：BSD-2-Clause' : '選取：BSD-2-Clause')
    expect(document.querySelector('p')!.textContent).toBe('BSD-2-Clause')
    const list = document.querySelector('#list')!
    list.innerHTML =
      '<p>Added Jan 8, 2031 • Unlicense</p><div data-component="ListItem.Description">Attribution Assurance License</div><p>Added <span>Jan 8, 2031</span> • Unlicense</p><p><strong>1,500</strong> licenses selected</p>'
    const prior = list.innerHTML
    engine.flush()
    expect(list.children[0]!.textContent).toContain(catalog.Unlicense)
    expect(list.children[1]!.textContent).toBe(catalog['Attribution Assurance License'])
    expect(list.children[2]!.textContent).toContain(catalog.Unlicense)
    expect(list.children[3]!.textContent).toBe(cn ? '1,500 个许可证已选中' : '1,500 份授權條款已選取')
    engine.stop()
    expect(list.innerHTML).toBe(prior)
    expect(item.lastElementChild!.textContent).toBe('BSD-2-Clause')
    expect(input.getAttribute('aria-label')).toBe('Select: BSD-2-Clause')
  })

  it('分组、允许列表和计数分别渲染时跟随搜索结果更新，保留标识符和原始节点', () => {
    const html =
      '<div role="treeitem" aria-expanded="false"><span data-component="ActionList.Item.Label">Permissive</span></div>' +
      '<div role="treeitem"><span data-component="ActionList.Item.Label">MIT</span><span data-component="ActionList.Description">MIT License</span></div>' +
      '<div data-component="ListItem.Description">Added <span>Jan 8, 2031</span> • <span>Unlicense</span></div>' +
      '<div data-testid="list-row"><p data-testid="list-row-description">Added Jan 8, 2031 · <span>Unlicense</span></p></div>' +
      '<p><strong>1</strong> license found</p><p><strong>53</strong> packages found</p>' +
      '<p><strong>42</strong> licenses · <strong>1</strong> package</p>' +
      '<p><strong>9</strong> licenses failed to be added through manual input.</p>'
    const engine = start(policy, html)
    const rows = Array.from(document.body.children)
    const added = cn ? '于 2031年1月8日添加' : '於 2031年1月8日新增'
    expect(rows[0]!.textContent).toBe(cn ? '宽松型' : '寬鬆型')
    expect(rows[1]!.firstElementChild!.textContent).toBe('MIT')
    expect(rows[1]!.lastElementChild!.textContent).toBe(cn ? 'MIT 许可证' : 'MIT 授權條款')
    expect(rows[2]!.textContent).toBe(`${added} • ${catalog.Unlicense}`)
    expect(rows[3]!.textContent).toBe(`${added} · ${catalog.Unlicense}`)
    expect(rows[4]!.textContent).toBe(cn ? '1 个匹配的许可证' : '1 份符合條件的授權條款')
    expect(rows[5]!.textContent).toBe(cn ? '53 个匹配的软件包' : '53 個符合條件的套件')
    expect(rows[6]!.textContent).toBe(cn ? '42 个许可证 · 1 个软件包' : '42 份授權條款 · 1 個套件')
    expect(rows[7]!.textContent).toBe(cn ? '9 个手动输入的许可证添加失败。' : '9 份手動輸入的授權條款無法新增。')
    const count = rows[4]!.firstElementChild!
    count.textContent = '1,234'
    rows[4]!.lastChild!.textContent = ' licenses found'
    engine.flush()
    expect(rows[4]!.firstElementChild).toBe(count)
    expect(rows[4]!.textContent).toBe(cn ? '1,234 个匹配的许可证' : '1,234 份符合條件的授權條款')
    engine.stop()
    expect(document.body.innerHTML).toBe(html.replace('1</strong> license found', '1,234</strong> licenses found'))
  })

  it('按角色和操作共用权限名，未收录的角色名保持原样', () => {
    const grant = '/enterprise_role_assignments/new'
    expect(translate(grant, 'Grant an enterprise role to a user or enterprise team in Octo Labs.')).toContain('Octo Labs')
    expect(translate(grant, 'Users 149 of 2,310')).toBe(cn ? '用户：149/2,310' : '使用者：149/2,310')
    expect(translate(grant, '2,310 roles')).toBe(cn ? '2,310 个角色' : '2,310 個角色')
    expect(translate(grant, '• View code quality alerts')).toBe(cn ? '• 查看代码质量警报' : '• 查看程式碼品質警示')
    expect(translate('/enterprise_roles/new', 'Remove: Manage enterprise AI controls')).toBe(
      '移除：' + translate('/enterprise_roles/new', 'Manage enterprise AI controls')
    )
    expect(translate('/org_roles/new', 'Remove: Close a pull request')).toBe(cn ? '移除：关闭拉取请求' : '移除：關閉拉取請求')
    expect(translate('/org_roles/new', 'Remove: Octo Labs')).toBeUndefined()
    expect(translate('/org_roles/new', 'Remove: constructor')).toBeUndefined()
    expect(
      translate('/org_roles/new', 'Create a role and add permissions to it. You can create up to 51 custom roles in your enterprise.')
    ).toContain('51')
    expect(
      translate('/enterprise_roles/new', 'Create a role and add permissions to it. You can create up to 1 custom role to fit your needs.')
    ).toContain('1')
    expect(translate('/settings/policies/code/new', 'Delete include of All branches')).toBe(
      cn ? '删除包含项“所有分支”' : '刪除包含項目「所有分支」'
    )
    expect(translate('/settings/policies/code/new', '删除包含项 Default')).toBe(cn ? '删除包含项“默认分支”' : '刪除包含項目「預設分支」')
    expect(
      translate('/settings/member_privileges', "Your organizations' curent settings are shown below. If you change this setting to")
    ).toMatch(/组织|組織/)
  })

  it('组织试用天数和入门任务兼容换行与单复数', () => {
    const pages = detectPages(new URL('https://github.com/octo-org'))
    for (const duration of ['1 day', '46 days']) {
      expect(matcher.translateRaw(`${duration} left to try out Enterprise and GitHub Advanced Security features.`, pages)).toContain(
        duration.split(' ')[0]
      )
    }
    expect(matcher.translateRaw('Auto-deploy a private website with GitHub\nPages.', pages)).toContain(cn ? 'GitHub 页面' : 'GitHub 頁面')
  })

  it('允许列表与购买的企业授权分别处理，支持日期、金额、数量和用量', () => {
    const history = '/licensing/ghec'
    expect(translate(history, 'Effective on: January 15, 2031')).toBe('生效日期：2031年1月15日')
    expect(translate(history, 'Performed on: Jun 9, 2032')).toBe('操作日期：2032年6月9日')
    expect(translate(history, '已添加 1 license')).toBe(cn ? '已添加 1 个许可证' : '已新增 1 個授權')
    expect(translate(history, 'Removed 4,200 licenses')).toBe(cn ? '已移除 4,200 个许可证' : '已移除 4,200 個授權')
    expect(translate('/licensing', '31 Enterprise licenses')).toBe(cn ? '31 个企业版许可证' : '31 個企業版授權')
    expect(translate('/licensing', '$1,024.50/user per month')).toBe(cn ? '每位用户每月 $1,024.50' : '每位使用者每月 $1,024.50')
    expect(translate(billing, 'Based on 1 additional AI credit beyond your included Secret Protection usage.')).toContain(
      cn ? '1 AI 额度' : '1 AI 點數'
    )
    expect(
      translate(
        billing,
        'Based on 2,731.80 additional AI credits beyond your included usage across Code Security and Deep Security Research.'
      )
    ).toContain(cn ? '2,731.80 AI 额度' : '2,731.80 AI 點數')
    expect(translate(billing, 'Showing 1 of 9,876 organizations')).toBe(
      cn ? '已显示 1 个组织，共 9,876 个' : '已顯示 1 個組織，共 9,876 個'
    )
    expect(translate(billing, 'Showing 25 of 70 repositories')).toBe(cn ? '已显示 25 个存储库，共 70 个' : '已顯示 25 個儲存庫，共 70 個')
    const engine = start(history, '<p>Added <strong>1</strong> license</p>')
    expect(document.body.textContent).toBe(cn ? '已添加 1 个许可证' : '已新增 1 個授權')
    document.querySelector('p')!.innerHTML = 'Added <strong>88</strong> licenses'
    engine.flush()
    expect(document.body.textContent).toBe(cn ? '已添加 88 个许可证' : '已新增 88 個授權')
    engine.stop()
    expect(document.body.textContent).toBe('Added 88 licenses')
  })

  it('保留联系人邮箱、企业名称和域名，识别被拆开的试用确认文案', () => {
    for (const msg of [
      'Email octo+test@example.com added as a billing recipient.',
      'Are you sure you want to remove (octo+test@example.com) from the billing contacts?'
    ]) {
      expect(translate('/billing/contacts', msg)).toContain('octo+test@example.com')
    }
    for (const target of ['organizations', '组织', '組織', 'repositories', '存储库', '儲存庫']) {
      expect(
        translate(
          billing,
          `Select the ${target} to include in this cost center. You can only add/remove the ${target} that you have access to.`
        )
      ).toContain('成本中心')
    }
    expect(translate(profiles, 'To confirm, type your current enterprise URL slug octo-31')).toContain('octo-31')
    expect(translate(profiles, 'Cancel trial for Octo Labs')).toContain('Octo Labs')
    expect(translate(profiles, 'You and all administrators will lose access to the Octo Labs enterprise.')).toContain('Octo Labs')
    expect(translate('/settings/apps/new', 'Only octo-31-owned organizations')).toContain('octo-31')
    expect(
      translate('/settings/apps/new', 'Only allow this GitHub App to be installed on organizations owned by the Octo Labs enterprise.')
    ).toContain('Octo Labs')
    expect(translate(domains, 'Please note that the code will expire in 1 day.')).toContain('1 天')
    for (const msg of [
      'Confirm approval of docs.example.org',
      'Are you sure you want to approve the domain docs.example.org?',
      'Approve docs.example.org'
    ]) {
      expect(translate(domains, msg)).toContain('docs.example.org')
    }
    expect(translate(domains, 'Approve octo')).toBeUndefined()
    expect(
      translate(
        '/settings/domains',
        '7,100 members must add a verified or approved domain email to receive email notifications now or in the future:'
      )
    ).toContain('7,100')
    expect(
      translate(
        '/settings/domains',
        'Email notifications will be restricted to only verified or approved domain emails in this enterprise. The following members will not receive Octo Labs email notifications unless they add an email address from an eligible domain.'
      )
    ).toContain('Octo Labs')
    start(profiles, '<dialog><p>You and all administrators will lose access to the <strong>Octo Labs</strong> enterprise.</p></dialog>')
    expect(document.querySelector('p')!.textContent).toBe(
      translate(profiles, 'You and all administrators will lose access to the Octo Labs enterprise.')
    )
  })

  it('安全配置保留计费周期并兼容已翻译的产品名称', () => {
    expect(
      translate(
        configuration,
        'Free for public repositories and billed per 120-day active committer for private and internal repositories.'
      )
    ).toContain('120 天')
    expect(translate(configuration, 'with Pattern configurations under 其他设置.')).toContain(cn ? '模式配置' : '模式設定')
    for (const feature of ['Code Security', '代码安全', '程式碼安全性', 'Secret Protection', '机密保护', '機密保護']) {
      for (const action of ['Enable GitHub', 'Disable GitHub', 'Do not override']) {
        expect(translate(configuration, `${action} ${feature} features for thisconfiguration.`)).toMatch(
          /机密保护|代码安全|機密保護|程式碼安全性/
        )
      }
    }
    start(configuration, '<p>Enable GitHub <strong>Code Security</strong> features for this configuration.</p>')
    expect(document.body.textContent).toBe(cn ? '为此配置启用 GitHub 代码安全功能。' : '為此設定啟用 GitHub 程式碼安全性功能。')
  })

  it.each(['malware', 'dependabot'])('%s 只翻译筛选建议的说明，保留同名软件包和查询值', kind => {
    const html =
      '<div role="listbox"><div role="option" data-telemetry-action="shared.filter.select_suggestion" data-query="package:package-name"><span data-component="ActionList.Item.Label">package-name</span><span data-component="ActionList.Description">package-name</span></div></div><code>package-name</code>'
    const engine = start('/security/alerts/' + kind + '?q=is%3Aclosed', html)
    const item = document.querySelector('[role="option"]')!
    expect(item.getAttribute('data-query')).toBe('package:package-name')
    expect(item.firstElementChild!.textContent).toBe('package-name')
    expect(item.lastElementChild!.textContent).toBe(cn ? '软件包名称' : '套件名稱')
    expect(document.querySelector('code')!.textContent).toBe('package-name')
    engine.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('筛选说明同时显示中文含义和可输入的英文参数', () => {
    const values = [
      'fix-started, no-bandwidth, tolerable-risk, inaccurate, not-used, fixed, auto-dismissed',
      'most-important, newest, oldest, severity, manifest-path, package-name, epss-percentage',
      'open, closed'
    ]
    const items = values.map(value => `<li role="option"><span data-component="ActionList.Description">${value}</span></li>`)
    start('/security/alerts/dependabot', `<ul role="listbox">${items.join('')}</ul>`)
    for (const [i, row] of document.querySelectorAll('li').entries()) {
      const labels = row.textContent!.split('、')
      expect(labels.map(part => part.match(/\(([^)]+)\)/)?.[1])).toEqual(values[i]!.split(', '))
      for (const label of labels) expect(label).toMatch(/[\u4e00-\u9fff]/)
    }
  })
})
