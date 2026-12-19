import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

describe.each([
  { name: '简体', bundle: zhCN },
  { name: '繁体', bundle: zhTW }
])('组织与企业共用组件（$name）', locale => {
  let engine: Translator | undefined
  function start(path: string, html: string) {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    engine.start()
    return engine
  }
  afterEach(() => {
    engine?.stop()
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })
  it.each([
    ['1', '1', 'license'],
    ['12', '2,345', 'licenses']
  ])('组织安全配置的拆分许可证用量保留数量 %s/%s 与企业名称', (secrets, code, license) => {
    const source =
      secrets +
      '<!-- --> Secret Protection<!-- --> <!-- -->' +
      license +
      '<!-- --> • <!-- -->' +
      code +
      '<!-- --> Code Security<!-- --> <!-- -->' +
      license +
      '<!-- --> in use<!-- --> by <span id=enterprise>Sample Enterprise</span>.'
    const t = start(
      '/organizations/octo-org/settings/security_products',
      '<p id=usage><span>' + source + '</span></p><div class=markdown-body id=user>' + source.replace('id=enterprise', '') + '</div>'
    )
    expect($('#usage').textContent).not.toMatch(/in use| by |Secret Protection|Code Security/)
    expect($('#usage').textContent).toContain(secrets)
    expect($('#usage').textContent).toContain(code)
    expect($('#enterprise').textContent).toBe('Sample Enterprise')
    expect($('#user').textContent).toContain('in use by Sample Enterprise.')
    t.stop()
    expect($('#usage span').innerHTML).toBe(source.replace('id=enterprise', 'id="enterprise"'))
  })
  it.each(['Secret Protection', 'Code Security'])('组织安全配置单项 %s 许可证用量保留数量和名称', product => {
    const t = start(
      '/organizations/octo-org/settings/security_products',
      '<p id=usage>12<!-- --> ' + product + '<!-- --> licenses<!-- --> in use<!-- --> by <span>Sample Enterprise</span>.</p>'
    )
    expect($('#usage').textContent).toContain('12')
    expect($('#usage').textContent).toContain('Sample Enterprise')
    expect($('#usage').textContent).not.toMatch(/in use| by |Secret Protection|Code Security/)
    t.stop()
    expect($('#usage').textContent).toBe('12 ' + product + ' licenses in use by Sample Enterprise.')
  })
  it('企业图表复用组织安全词典且日期、数值保持动态', () => {
    const t = start(
      '/enterprises/acme/security/metrics/enablement',
      '<h2 id=heading>Repositories enabled (%)</h2><p id=date>as of Jan 5, 2028</p><button id=calendar aria-label="Tuesday, Jan 5, 2028"></button>'
    )
    expect(t.pages).toContain('org-security')
    expect($('#heading').textContent).not.toContain('Repositories')
    expect($('#date').textContent).toContain('2028')
    expect($('#date').textContent).not.toContain('Jan')
    expect($('#calendar').getAttribute('aria-label')).not.toContain('Tuesday')
  })
  it.each([
    ['main', '"', '"'],
    ['release/2028', '“', '”']
  ])('分支保护入门提示保留默认分支 %s 及输入值', (branch, open, close) => {
    const source = `\n        To start, we recommend protecting your <strong>${branch}</strong> branch by setting the\n        ${open}branch name pattern${close} to ${open}${branch}${close} and selecting ${open}Require a pull request before merging.${close}\n      `
    const t = start(
      '/octocat/demo-repository/settings/branch_protection_rules/new?enable_tip=true',
      `<p id=tip class=color-fg-muted>${source}</p><input id=pattern value="${branch}"><div class=markdown-body id=user>${source}</div>`
    )
    expect($('#tip').textContent).not.toMatch(/To start|branch name pattern|Require a pull request/)
    expect($('#tip').textContent?.split(branch)).toHaveLength(3)
    expect($('#tip strong').textContent).toBe(branch)
    expect(($('input') as HTMLInputElement).value).toBe(branch)
    expect($('#user').textContent).toContain('To start, we recommend protecting your')
    t.stop()
    expect($('#tip').innerHTML).toBe(source)
  })
  it.each(['organizations', 'orgs'])('%s 策略的新筛选菜单动态加载并保留输入值', async prefix => {
    const t = start(
      '/' + prefix + '/octo-org/settings/pull-requests/new',
      '<h1 id=title>New pull request policy</h1><p id=count>0 repositories matching</p><input id=query value="visibility:private props.sample:true"><div id=late></div><div class=markdown-body id=user>New pull request policy</div>'
    )
    expect(t.pages).toContain('org-policies')
    expect($('#title').textContent).not.toContain('New pull')
    expect($('#count').textContent).not.toContain('matching')
    $('#late').innerHTML =
      '<div role=listbox><span id=exclude>Exclude visibility</span><span id=bool>True</span><span id=license>GNU General Public License</span></div>'
    await settle()
    t.flush()
    for (const id of ['exclude', 'bool', 'license']) expect($('#' + id).textContent).not.toMatch(/Exclude|True|License/)
    expect(($('input') as HTMLInputElement).value).toBe('visibility:private props.sample:true')
    expect($('#user').textContent).toBe('New pull request policy')
    t.stop()
    expect($('#title').textContent).toBe('New pull request policy')
  })
  it('组织模式详情共用警报操作，表达式和自定义名称保持原样', () => {
    start(
      '/organizations/octo-org/settings/security_analysis/custom_patterns/42',
      '<h2 id=insights>Push protection insights</h2><button id=delete>Yes, delete this pattern</button><input id=name value="Push protection insights"><code id=expression>View open alerts</code>'
    )
    expect($('#insights').textContent).not.toContain('insights')
    expect($('#delete').textContent).not.toContain('delete')
    expect(($('input') as HTMLInputElement).value).toBe('Push protection insights')
    expect($('#expression').textContent).toBe('View open alerts')
  })
  it('讨论来源提示的组织名和后附链接均作为槽位保留', () => {
    const html =
      '<p id=discussions-feature-desc>Discussions cannot be disabled because they are set as the source for the <strong>octo-org</strong> organization&#39;s member discussions. <a href="/organizations/octo-org/settings/discussions">Update organization discussion settings</a></p>'
    const original = document.createElement('div')
    original.innerHTML = html
    const t = start('/octocat/example/settings', html)
    const link = $('a')
    expect($('#discussions-feature-desc').textContent).not.toMatch(/Discussions cannot|member discussions/)
    expect($('strong').textContent).toBe('octo-org')
    expect(link.getAttribute('href')).toBe('/organizations/octo-org/settings/discussions')
    t.stop()
    expect($('a')).toBe(link)
    expect(document.body.innerHTML).toBe(original.innerHTML)
  })
  it('Turbo Frame 中表单外的发布提示完整翻译并保留原生强调节点', () => {
    const t = start(
      '/organizations/octo-org/settings/security_analysis/custom_patterns/42',
      '<turbo-frame id=custom-pattern-form-frame><p class="color-fg-muted f5">Publishing will scan all repositories with secret scanning enabled and alert <b>all</b> related users. Broad patterns may cause significant noise.</p></turbo-frame><p id=user>all</p>'
    )
    const emphasis = $('b')
    expect($('turbo-frame').textContent).not.toMatch(/Publishing|all|related users/)
    expect(emphasis.textContent).toBe('所有')
    expect($('#user').textContent).toBe('all')
    t.stop()
    expect($('b')).toBe(emphasis)
    expect(emphasis.textContent).toBe('all')
  })
  it('运行器组选中的数字元素和工作流片段一起翻译', () => {
    start(
      '/organizations/octo-org/settings/actions/runner-groups/new',
      '<p id=count><span>0</span> selected workflows</p><input id=workflow value="octocat/example/.github/workflows/ci.yml@main">'
    )
    expect($('#count').textContent).toContain('0')
    expect($('#count').textContent).not.toMatch(/selected|workflows/)
    expect(($('input') as HTMLInputElement).value).toBe('octocat/example/.github/workflows/ci.yml@main')
  })
  it('运行器组原生计数包含隐藏单数和可见复数节点', () => {
    start(
      '/organizations/octo-org/settings/actions/runner-groups/new',
      '<selected-item-count><div data-target="selected-item-count.description" id="native-count"><span data-target="selected-item-count.selectedCount">12</span> selected <span data-target="selected-item-count.singularItemDescription" hidden>workflow</span><span data-target="selected-item-count.pluralItemsDescription">workflows</span></div></selected-item-count>'
    )
    expect($('#native-count').textContent).toContain('12')
    expect($('#native-count').textContent).not.toMatch(/selected|workflows?/)
  })
  it('继承菜单在打开后插入的 GitHub 默认徽章正常翻译', async () => {
    start('/organizations/octo-org/settings/security_analysis/pattern_configurations', '<div id="late"></div>')
    $('#late').innerHTML =
      '<ul role="menu"><li role="menuitemradio" data-telemetry-action="security.push_protection.inherit"><span data-component="Label" id="badge">GitHub default</span></li></ul>'
    await settle()
    engine!.flush()
    expect($('#badge').textContent).not.toBe('GitHub default')
  })
  it.each(['/organizations/octo-org', '/enterprises/acme'])('%s 高级筛选器的新菜单结构翻译默认值，查询和自定义名称保留', async prefix => {
    const t = start(
      prefix + '/settings/security_analysis/pattern_configurations',
      '<div id=late></div><input id=query value="github-default:true"><span id=custom>GitHub default</span>'
    )
    $('#late').innerHTML =
      '<ul role=menu><li role=menuitem data-telemetry-action="shared.filter.add_filter"><div><span data-component="ActionList.Item--DividerContainer"><span data-component="ActionList.Item.Label" id=qualifier>GitHub default</span></span></div></li></ul>'
    await settle()
    t.flush()
    expect($('#qualifier').textContent).toBe(locale.name === '简体' ? 'GitHub 默认' : 'GitHub 預設')
    expect(($('input') as HTMLInputElement).value).toBe('github-default:true')
    expect($('#custom').textContent).toBe('GitHub default')
    t.stop()
    expect($('#qualifier').textContent).toBe('GitHub default')
  })
  it.each(['/organizations/octo-org', '/enterprises/acme'])('%s 高级筛选器的已选限定符和值列表翻译默认值并保留自定义值', async prefix => {
    const t = start(
      prefix + '/settings/security_analysis/pattern_configurations',
      '<div role="dialog" id="filters">' +
        '<button class="advanced-filter-item-qualifier" data-telemetry-action="shared.filter.open_qualifier_menu" aria-label="GitHub default, Qualifier 1"><span data-component="text">GitHub default</span></button>' +
        '<div><div><button class="advanced-filter-item-qualifier"><svg class="octicon-globe"></svg><span data-component="text">Enterprise setting</span></button></div><div><button class="advanced-filter-item-value" aria-expanded="true" aria-label="GitHub default, Value 2"><span data-component="text">GitHub default</span></button></div></div>' +
        '<div data-component="SelectPanel"><ul role="listbox" aria-multiselectable="true"><li role="option"><span data-component="ActionList.Item.Label">GitHub default</span></li><li role="option"><span data-component="ActionList.Item.Label">Custom setting</span></li></ul></div>' +
        '</div><span id="custom">GitHub default</span>'
    )
    await settle()
    t.flush()
    expect(document.querySelector('[data-telemetry-action="shared.filter.open_qualifier_menu"] [data-component="text"]')?.textContent).toBe(
      locale.name === '简体' ? 'GitHub 默认' : 'GitHub 預設'
    )
    expect(document.querySelector('.advanced-filter-item-value [data-component="text"]')?.textContent).toBe(
      locale.name === '简体' ? 'GitHub 默认' : 'GitHub 預設'
    )
    expect(document.querySelector('[role="option"] [data-component="ActionList.Item.Label"]')?.textContent).toBe(
      locale.name === '简体' ? 'GitHub 默认' : 'GitHub 預設'
    )
    expect(document.querySelectorAll('[role="option"] [data-component="ActionList.Item.Label"]')[1]?.textContent).toBe('Custom setting')
    expect($('#custom').textContent).toBe('GitHub default')
    expect(document.querySelector('.advanced-filter-item-value')?.getAttribute('aria-label')).not.toContain('default')
    t.setLocale(createMatcher(locale.name === '简体' ? zhTW : zhCN), locale.name === '简体' ? 'zh-TW' : 'zh-CN')
    expect(document.querySelector('.advanced-filter-item-value [data-component="text"]')?.textContent).toBe(
      locale.name === '简体' ? 'GitHub 預設' : 'GitHub 默认'
    )
    t.stop()
    expect(document.querySelector('.advanced-filter-item-value')?.getAttribute('aria-label')).toBe('GitHub default, Value 2')
    expect(document.querySelector('[role="option"] [data-component="ActionList.Item.Label"]')?.textContent).toBe('GitHub default')
  })
  it('CA 确认对话框强调词和原生按钮完整翻译，关闭后可还原', () => {
    const t = start(
      '/organizations/octo-org/settings/security',
      '<details-dialog><div class=Box-body id=warning>This action <strong>CANNOT</strong> be undone. This will permanently delete the CA and if you’d like to use it in the future, you will need to upload it again.<form action="/organizations/octo-org/settings/ssh_certificate_authorities/42"><button id=delete>I understand, please delete this CA</button></form></div></details-dialog>'
    )
    expect($('#warning').textContent).not.toMatch(/This action|CANNOT|be undone/)
    expect($('#delete').textContent).toContain(locale.name === '简体' ? '证书颁发机构' : '憑證授權單位')
    t.stop()
    expect($('#warning').textContent).toContain('This action CANNOT be undone.')
  })
  it('组织公告日期不被简介规则跳过，公告正文保持原文', () => {
    start(
      '/orgs/octo-org/people',
      '<div class="orghead"><div class="flex-1"><p class="color-fg-muted" id="bio">Weekly scan</p></div><div class="js-notice"><div class="flex-1"><b>Announcement</b><p class="f6 color-fg-muted" id="date">Posted to octo-org on Jan 5, 2028</p><p id="body">Weekly scan</p></div></div></div>'
    )
    expect($('#date').textContent).toContain('2028')
    expect($('#date').textContent).not.toContain('Posted to')
    expect($('#body').textContent).toBe('Weekly scan')
    expect($('#bio').textContent).toBe('Weekly scan')
  })
  it('分开的许可证数量通知保持动态', () => {
    start('/orgs/octo-org/people/pending_invitations', '<p id="license">There are\n 2,345\n licenses remaining.</p>')
    expect($('#license').textContent).toContain('2,345')
    expect($('#license').textContent).not.toContain('licenses')
  })
  it('双因素期限提示中的强调节点和独立句号均能翻译', () => {
    const t = start(
      '/orgs/octo-org/people?enable_tip=true',
      '<p id=deadline>Once active after 2028-02-03, they will have 14 days to enable two-factor authentication before <strong>their access will be restricted</strong>.</p>'
    )
    expect($('#deadline').textContent).toContain('2028')
    expect($('#deadline').textContent).toContain('14')
    expect($('#deadline').textContent).not.toMatch(/Once active|their access will be restricted/)
    expect($('#deadline strong').textContent).toBe(locale.name === '简体' ? '其访问权限将受限' : '其存取權將受限')
    t.stop()
    expect($('#deadline strong').textContent).toBe('their access will be restricted')
  })
  it('显示名包含空格的邀请可以翻译，成员正文和输入中的同名文本保留', () => {
    start(
      '/orgs/octo-org/people/pending_invitations',
      "<p id=notice>You've successfully updated Sample Person's invitation.</p><div id=user class=markdown-body>You've successfully updated Sample Person's invitation.</div>"
    )
    expect($('#notice').textContent).toContain('Sample Person')
    expect($('#notice').textContent).not.toContain('updated')
    expect($('#user').textContent).toContain('updated')
  })
  it('审核日志保留公钥内容和参与者并翻译事件、字段名', () => {
    start(
      '/organizations/octo-org/settings/audit-log',
      '<div class=audit-log-details-cont><div class=actor-and-action><span class=audit-type><a>org_ssh_certificate_authority.create</a></span></div><div id=summary>Created an SSH certificate authority for the <a href="/octo-org">octo-org</a> with fingerprint <code>SHA256:example</code></div></div><table class=entry-details-table><tbody><tr><th id=key>openssh_public_key</th><td id=value>ssh-ed25519 AAAA example</td></tr></tbody></table>'
    )
    expect($('#summary').textContent).not.toContain('Created an SSH')
    expect($('#summary').textContent).toContain('octo-org')
    expect($('#summary').textContent).toContain('SHA256:example')
    expect($('#key').textContent).not.toBe('openssh_public_key')
    expect($('#value').textContent).toBe('ssh-ed25519 AAAA example')
  })
  it('成员加入事件只翻译权限角色，组织名称与同名用户内容保留', () => {
    const t = start(
      '/organizations/octo-org/settings/audit-log',
      '<div class=audit-log-details-cont><div class=actor-and-action><span class=audit-type><a href="?query=action%3Aorg.add_member">org.add_member</a></span></div><div id=event>Added <a href="/octocat">octocat</a> to the <span class=context id=org>admin</span> organization with <span class=context id=role>admin</span> permission</div></div>'
    )
    expect($('#org').textContent).toBe('admin')
    expect($('#role').textContent).toBe(locale.name === '简体' ? '管理员' : '管理員')
    expect($('#event').textContent).not.toMatch(/Added|organization with|permission/)
    t.stop()
    expect($('#role').textContent).toBe('admin')
  })

  it('审核日志安装权限详情只翻译权限字段和 read/write，未知字段、用户内容可还原', async () => {
    const t = start(
      '/organizations/octo-org/settings/audit-log',
      '<table class=entry-details-table><tbody>' +
        '<tr><th>permissions</th><td id=permissions><strong>members:</strong>read<br><strong>actions:</strong>write<br><strong>unknown:</strong>read</td></tr>' +
        '<tr><th>title</th><td id=user><strong>members:</strong>read</td></tr>' +
        '<tr><th>requested_permissions</th><td id=raw>{"members":"read","contents":"write"}</td></tr>' +
        '</tbody></table>'
    )
    const expected = locale.name === '简体' ? ['成员：', '操作：', '读取', '写入'] : ['成員：', '動作：', '讀取', '寫入']
    expect($('.entry-details-table th').textContent).toContain(locale.name === '简体' ? '权限' : '權限')
    expect($('#permissions strong:nth-of-type(1)').textContent).toBe(expected[0])
    expect($('#permissions strong:nth-of-type(2)').textContent).toBe(expected[1])
    expect($('#permissions').textContent).toContain('unknown:read')
    expect($('#permissions').textContent).toContain(expected[2])
    expect($('#permissions').textContent).toContain(expected[3])
    expect($('#user').textContent).toBe('members:read')
    expect($('#raw').textContent).toBe('{"members":"read","contents":"write"}')

    $('#permissions').innerHTML = '<strong>members:</strong>admin<br><strong>contents:</strong>read'
    await settle()
    expect($('#permissions strong:first-of-type').textContent).toBe(expected[0])
    expect($('#permissions').textContent).toContain('admin')
    expect($('#permissions').textContent).toContain(expected[2])

    t.setLocale(createMatcher(locale.name === '简体' ? zhTW : zhCN), locale.name === '简体' ? 'zh-TW' : 'zh-CN')
    const alternate = locale.name === '简体' ? ['成員：', '讀取'] : ['成员：', '读取']
    expect($('#permissions strong:first-of-type').textContent).toBe(alternate[0])
    expect($('#permissions').textContent).toContain(alternate[1])
    expect($('#permissions').textContent).toContain('admin')

    t.stop()
    expect($('#permissions').textContent).toBe('members:admincontents:read')
    expect($('#user').textContent).toBe('members:read')
    expect($('#raw').textContent).toBe('{"members":"read","contents":"write"}')
  })
})
