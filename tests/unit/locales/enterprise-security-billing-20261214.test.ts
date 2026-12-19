import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const base = '/enterprises/example-ent'
const licenses = '/settings/advanced_security/license_policy/default'
const audit = '/settings/audit-log'
const auditEvent = (text: string) => `<div class="audit-log-details-cont"><div class="actor-and-action"></div><div>${text}</div></div>`

// 许可证标识符与说明可能同名。选择器还会在搜索时重新创建树节点。
const license = (id: string, description: string) =>
  `<li role="treeitem" aria-level="2" data-component="ActionList.Item"><span data-component="ActionList.Item.Label">${id}</span><span data-component="ActionList.Description">${description}</span></li>`

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('企业安全和管理页面（$name）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const originalUrl = location.href
  let translator: Translator | undefined
  const translate = (path: string, text: string) => matcher.translateRaw(text, detectPages(new URL(base + path, 'https://github.com')))
  function start(path: string, html: string) {
    history.replaceState(null, '', base + path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    translator.flush()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })

  it('只翻译许可证树的说明、类别和选择数量，保留 SPDX 标识符、输入和列表外同名文字', () => {
    const html = `<div role="dialog"><input placeholder="Search licenses" value="BSD-2-Clause"><ul role="tree" aria-multiselectable="true"><li role="treeitem" aria-level="1" aria-label="Permissive, Safe for most. 1 selected."><span>Permissive</span><ul role="group">${license('BSD-2-Clause', 'BSD-2-Clause')}${license('0BSD', 'BSD Zero Clause License')}</ul></li></ul></div><p>BSD-2-Clause</p>`
    const t = start(licenses, html)
    const group = document.querySelector('[role="group"]')!
    const item = document.querySelector('[aria-level="1"]')!
    const input = document.querySelector('input')!
    expect(input.value).toBe('BSD-2-Clause')
    expect(input.placeholder).toBe(cn ? '搜索许可证' : '搜尋授權條款')
    expect(item.getAttribute('aria-label')).toBe(
      cn ? '宽松型，多数情况下安全。已选择 1 个许可证。' : '寬鬆型，多數情況下安全。已選取 1 份授權條款。'
    )
    expect(document.querySelector('p')!.textContent).toBe('BSD-2-Clause')
    expect(Array.from(group.querySelectorAll('span'), el => el.textContent)).toEqual([
      'BSD-2-Clause',
      cn ? 'BSD 2-Clause 许可证' : 'BSD 2-Clause 授權條款',
      '0BSD',
      cn ? 'BSD 零条款许可证' : 'BSD Zero Clause 授權條款'
    ])
    group.insertAdjacentHTML('beforeend', license('Unlicense', 'Unlicense'))
    item.setAttribute('aria-label', 'Permissive, Safe for most. 27 selected.')
    t.flush()
    expect(group.lastElementChild!.firstElementChild!.textContent).toBe('Unlicense')
    expect(group.lastElementChild!.lastElementChild!.textContent).toBe(cn ? 'Unlicense 公有领域声明' : 'Unlicense 公共領域聲明')
    expect(item.getAttribute('aria-label')).toContain('27')
    t.stop()
    expect(group.lastElementChild!.lastElementChild!.textContent).toBe('Unlicense')
    expect(item.getAttribute('aria-label')).toBe('Permissive, Safe for most. 27 selected.')
    expect(input.placeholder).toBe('Search licenses')
  })

  it('区分许可证的版本、地区和限制条件且不扩大到其他企业页面', () => {
    const desc = 'GNU Free Documentation License v1.2 or later - no invariants'
    const regional = 'Creative Commons Attribution Non Commercial Share Alike 3.0 Germany'
    const html = `<ul role="tree">${license('GFDL-1.2-no-invariants-or-later', desc)}${license('CC-BY-NC-SA-3.0-DE', regional)}</ul>`
    const t = start(licenses, html)
    expect(document.body.textContent).toContain(
      cn ? 'GNU 自由文档许可证 v1.2 或更高版本（无不可变章节）' : 'GNU 自由文件授權條款 v1.2 或更新版本（無不可變章節）'
    )
    expect(document.body.textContent).toContain(
      cn ? '知识共享署名-非商业性使用-相同方式共享 3.0 德国版' : '創用 CC 姓名標示-非商業性-相同方式分享 3.0 德國版'
    )
    t.stop()
    expect(document.body.innerHTML).toBe(html)
    start('/settings/profile', html)
    expect(document.body.innerHTML).toBe(html)
  })

  it('翻译软件包例外列表的无障碍标签和动态搜索结果数', () => {
    const html = '<input type="checkbox" aria-label="Select all list items: Package exceptions list"><span>0 packages found</span>'
    const t = start(licenses, html)
    expect(document.querySelector('input')?.getAttribute('aria-label')).toBe(
      cn ? '全选软件包例外列表中的项目' : '選取套件例外清單中的所有項目'
    )
    expect(document.querySelector('span')?.textContent).toBe(cn ? '找到 0 个软件包' : '找到 0 個套件')
    expect(translate(licenses, '1 package found')).toBe(cn ? '找到 1 个软件包' : '找到 1 個套件')
    expect(translate(licenses, '2,345 packages found')).toBe(cn ? '找到 2,345 个软件包' : '找到 2,345 個套件')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('保留动态数量、百分比、筛选阈值与容量单位', () => {
    expect(translate(licenses, '1 license · 2,300 packages')).toBe(cn ? '1 个许可证 · 2,300 个软件包' : '1 份授權條款 · 2,300 個套件')
    expect(translate(licenses, '21 licenses selected')).toBe(cn ? '已选择 21 个许可证' : '已選取 21 份授權條款')
    expect(translate(licenses, '3 licenses failed to be added through manual input.')).toContain('3')
    expect(translate('/settings/policies/package_firewall', 'Set to 0 to disable the cooldown. Maximum is 90 days.')).toContain('90 天')
    expect(translate('/security/metrics/codeql', '92.5% of findings were resolved')).toBe(
      cn ? '已解决 92.5% 的问题' : '已解決 92.5% 的問題'
    )
    expect(translate('/security/coverage', '1,789 not enabled')).toContain('1,789')
    expect(translate('/billing', '2.5 GiB used / 1,024 GiB included')).toBe(
      cn ? '已用 2.5 GiB / 包含 1,024 GiB' : '已使用 2.5 GiB / 內含 1,024 GiB'
    )
    expect(translate('/billing/ai_usage', '/ 1 AI credit')).toBe(cn ? '/ 1 AI 额度' : '/ 1 AI 點數')
    expect(translate('/billing/ai_usage', '/ 2,500 AI credits')).toBe(cn ? '/ 2,500 AI 额度' : '/ 2,500 AI 點數')
    expect(translate('/actions/metrics/performance', 'More than 25')).toBe(cn ? '多于 25' : '多於 25')
    expect(translate('/actions/metrics/usage', 'Filter contains 3 issues:')).toContain('3')
    expect(translate('/settings/profile', 'Link 12 URL')).toBe(cn ? '链接 12 网址' : '連結 12 網址')
    expect(translate('/settings/support', 'Remove North & Co - GitHub Partner as a support partner')).toBe(
      cn ? '移除支持合作伙伴 North & Co' : '移除支援合作夥伴 North & Co'
    )
    expect(translate('/billing', '21 licenses selected')).toBeUndefined()
    expect(translate('/settings/profile', 'Package: 40 licenses selected')).toBeUndefined()
  })

  it('企业审核日志保留组织名和链接，复用已有表头并仅翻译枚举值', () => {
    const html =
      auditEvent(
        'Added the <a href="/orgs/example-org">example-org</a> organization to the <span class="context">example-ent</span> enterprise through an organization to enterprise upgrade.'
      ) +
      auditEvent('The trial period has started for the <span class="context">example-ent</span> enterprise.') +
      '<table class="entry-details-table"><tbody><tr><th>organization_upgrade</th><td>true</td></tr><tr><th>new_policy</th><td>selected</td></tr><tr><th>default_workflow_permissions_value</th><td>read</td></tr><tr><th>actor</th><td>read</td></tr><tr><th>new_policy</th><td>custom</td></tr></tbody></table><p>enterprise</p>'
    const t = start(audit, html)
    expect(document.querySelector('a')?.textContent).toBe('example-org')
    expect(document.body.textContent).toContain(
      cn ? '已将组织 example-org 添加到企业 example-ent。' : '已將組織 example-org 新增至企業 example-ent。'
    )
    expect(document.body.textContent).toContain(cn ? '企业 example-ent 的试用期已开始。' : '企業 example-ent 的試用期已開始。')
    expect(document.querySelector('th')?.textContent).toBe(cn ? '组织升级' : '組織升級')
    expect(Array.from(document.querySelectorAll('td'), el => el.textContent)).toEqual([
      '是',
      cn ? '选定' : '選取的',
      cn ? '读取' : '讀取',
      'read',
      'custom'
    ])
    expect(document.querySelector('p')?.textContent).toBe('enterprise')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('按企业审核记录的实际结构翻译策略变更，保留链接及首尾换行', () => {
    const link = '<span class="context"><a href="/enterprises/example-ent">example-ent</a></span>'
    const html = ['all', 'selected']
      .map(scope => auditEvent(`\n  Updated Advanced Security access policy to allow access for ${scope} child entities\nfor ${link}\n  `))
      .join('')
    const t = start(audit, html)
    const messages = Array.from(document.querySelectorAll('.context'), el => el.parentElement!.textContent!.trim())
    expect(messages).toEqual(
      cn
        ? ['所有', '选定的'].map(scope => `已将企业 example-ent 的高级安全访问范围设为${scope}下级实体`)
        : ['所有', '選取的'].map(scope => `已將企業 example-ent 的進階安全性存取範圍設為${scope}子實體`)
    )
    expect(document.querySelector('.context')?.outerHTML).toBe(link)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('审核流选项只在指定菜单内补充服务名称说明', () => {
    start(
      `${audit}/streams`,
      `<form action="${base}${audit}/streams"><button class="select-menu-item">Amazon S3</button></form><p>Amazon S3</p>`
    )
    expect(document.querySelector('button')?.textContent).toBe(cn ? 'Amazon S3 对象存储' : 'Amazon S3 物件儲存')
    expect(document.querySelector('p')?.textContent).toBe('Amazon S3')
  })

  it('计费、合规报告和公告保留日期并处理跨年', () => {
    expect(translate('/billing', 'Estimated next payment due for the April 1 - April 30, 2028 billing cycle.')).toContain(
      '2028年4月1日至4月30日'
    )
    expect(translate('/billing', 'Estimated next payment due for the Dec 14, 2027 - Jan 13, 2028 billing cycle.')).toContain(
      '2027年12月14日至2028年1月13日'
    )
    expect(translate('/settings/compliance', 'Bug Bounty, October - December, 2028')).toContain('2028年10月至12月')
    expect(translate('/settings/compliance', 'Last updated 2028-03')).toContain('2028年3月')
    expect(translate('/settings/compliance', 'Last updated 2028-12')).toContain('2028年12月')
    expect(translate('/settings/compliance', 'Last updated 2028-13')).toBeUndefined()
    expect(translate('/settings/preview_announcement', 'Posted to other-company on Feb 9, 2028')).toBe(
      cn ? '于 2028年2月9日 发布到 other-company' : '於 2028年2月9日 發佈至 other-company'
    )
  })

  it('公告预览按路由补全标题，保留管理员填写的正文和链接', () => {
    const path = '/settings/preview_announcement'
    const title = 'GitHub · Where software is built'
    const match = (text: string) => translate(path, text)
    expect(translateTitleText(title, match, base + path)).toBe(cn ? '预览公告 · GitHub' : '預覽公告 · GitHub')
    expect(translateTitleText(title, match, `${base}/settings/announcement`)).toBe(title)
    expect(match('The announcement message is empty.')).toBe(cn ? '公告内容为空。' : '公告內容為空。')
    const message = '<p>New Private Network</p><p><a href="/docs">Support</a></p>'
    const html =
      `<div class="js-notice"><div class="d-flex flex-items-start"><div class="flex-1"><b>Announcement</b><p class="f6 color-fg-muted">Posted to example-ent on Dec 14, 2026</p>${message}</div></div></div>` +
      '<div class="Box">The announcement banner will appear to users as shown above.</div>'
    const t = start(path, html)
    expect(document.querySelector('b')?.textContent).toBe('公告')
    expect(document.querySelector('.f6')?.textContent).toBe(cn ? '于 2026年12月14日 发布到 example-ent' : '於 2026年12月14日 發佈至 example-ent')
    expect(document.querySelector('.flex-1')?.innerHTML).toContain(message)
    expect(document.querySelector('.Box')?.textContent).toBe(cn ? '用户将看到如上所示的公告横幅。' : '使用者會看到如上所示的公告橫幅。')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('保留策略链接、示例和用户输入内容', () => {
    const html =
      '<div>Define and apply security configurations to make sure your repositories are protected. Manage Advanced Security access for your organizations<!-- --> <a href="/policy">under Policies</a>.</div><code>octo-package, @scope/pkg, @scope/*</code><textarea>More than 55</textarea>'
    const t = start('/settings/security_analysis', html)
    expect(document.querySelector('div')?.textContent).toContain(cn ? '可在策略中管理。' : '可在政策中管理。')
    expect(document.querySelector('code')?.textContent).toBe('octo-package, @scope/pkg, @scope/*')
    expect(document.querySelector('textarea')?.value).toBe('More than 55')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('星期和运行器类型仅在对应的选择控件中翻译', () => {
    const t = start(
      '/security/overview',
      '<div role="grid"><span role="columnheader">We</span><span role="columnheader">Th</span></div><p>We</p>'
    )
    expect(document.body.textContent).toBe('三四We')
    t.stop()
    start('/actions/metrics/usage', '<div data-component="SelectPanel"><span>self-hosted</span></div><code>self-hosted</code>')
    expect(document.body.textContent).toBe(cn ? '自托管self-hosted' : '自架self-hosted')
  })

  it('翻译多段标题并保留企业名及分隔符', () => {
    for (const [path, title, zh, tw] of [
      ['/settings/security_analysis_policies', 'Advanced Security policies', '高级安全策略', '進階安全性政策'],
      ['/settings/policies/package_firewall', 'Package Firewall', '软件包防火墙', '套件防火牆'],
      [
        '/security/metrics/codeql',
        'Security · Metrics · Code Scanning Pull Requests',
        '安全 · 指标 · 拉取请求代码扫描',
        '安全性 · 指標 · 拉取請求程式碼掃描'
      ],
      [
        '/security/bypass-requests/secret-scanning',
        'Security · Secret Scanning Push Protection Bypass Requests',
        '安全 · 机密扫描推送保护绕过请求',
        '安全性 · 機密掃描推送保護繞過請求'
      ],
      ['/billing/budgets', 'Budgets', '预算', '預算'],
      ['/billing/cost_centers', 'example-ent | Cost Centers', 'example-ent | 成本中心', 'example-ent | 成本中心'],
      ['/settings/network_configurations/azure_private_network/new', 'New Private Network', '新建专用网络', '新增私人網路']
    ] as const) {
      expect(translateTitleText(`${title} · example-ent`, text => translate(path, text), base + path)).toBe(`${cn ? zh : tw} · example-ent`)
    }
  })
})
