import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const base = '/enterprises/octo'
const team = base + '/teams/ent:42'
const ssh = base + '/settings/ssh_certificate_authorities/new'
const epss = 'CVE exploitation likelihood. `n`, `>n`, `<n`, `>=n`, `<=n`, or range `n..n`, where `n` is a number from 0.0 to 1.0 (New)'
const suggestions = [
  ['resolution:', 'fix-started, no-bandwidth, tolerable-risk, inaccurate, not-used, fixed, auto-dismissed'],
  ['severity:', 'critical, high, moderate, low'],
  ['package:', 'package-name'],
  ['ecosystem:', 'ecosystem-name'],
  ['sort:', 'most-important, newest, oldest, severity, manifest-path, package-name, epss-percentage'],
  ['is:', 'open, closed'],
  ['has:', 'patch, deployment'],
  ['scope:', 'runtime, development'],
  ['relationship:', 'direct, transitive'],
  ['reachability:', 'reachable, potentially-reachable, unreachable, unavailable'],
  ['team:', 'team-name'],
  ['topic:', 'topic-name'],
  ['assignee:', ''],
  ['assignee:', 'filter by assignee'],
  ['epss_percentage:', epss],
  ['epss_percentage:', epss.replaceAll('`', '')],
  ['vulnerability_scope:', 'open_source, innersource'],
  ['org:', 'org-name'],
  ['repo:', 'repo-name'],
  ['artifact-registry-url:', 'artifact-registry-url'],
  ['artifact-registry:', 'artifact-registry'],
  ['runtime-risk:', 'runtime-risk']
] as const

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('企业策略、警报和身份验证补译（$name）', ({ bundle, cn }) => {
  const matcher = createMatcher(bundle)
  const original = location.href
  const translate = (path: string, text: string) => matcher.translateRaw(text, detectPages(new URL(path, 'https://github.com')))
  const text = (selector: string) => document.querySelector(selector)!.textContent
  let engine: Translator | undefined
  function start(path: string, html: string) {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher })
    engine.start()
    engine.flush()
    return engine
  }
  afterEach(() => {
    engine?.stop()
    engine = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', original)
  })

  it('待处理组织、证书颁发机构和团队页兼容原始标题', () => {
    for (const [path, title, expected] of [
      [base + '/pending_organizations', 'Pending Organizations', cn ? '待处理的组织' : '待處理的組織'],
      [ssh, 'New SSH certificate authority', cn ? '新建 SSH 证书颁发机构' : '新增 SSH 憑證授權單位'],
      [team + '/edit', 'Edit Enterprise team', cn ? '编辑企业团队' : '編輯企業團隊'],
      [team + '/roles', 'Enterprise team roles', cn ? '企业团队角色' : '企業團隊角色']
    ] as const) {
      const match = (value: string) => translate(path, value)
      expect(match(title)).toBe(expected)
      expect(translateTitleText(`${title} · octo`, match, path)).toBe(`${expected} · octo`)
      if (!path.startsWith(team)) expect(translateTitleText('GitHub · Where software is built', match, path)).toBe(`${expected} · GitHub`)
    }
  })

  it('按组织筛选管理员时支持零、单数、千分位、数值账号及独立链接', () => {
    const path = base + '/admins?query=organization%3A999+role%3Aowner'
    for (const [count, role, label] of [
      ['1', 'owner', cn ? '所有者' : '擁有者'],
      ['1,234', 'owners', cn ? '所有者' : '擁有者'],
      ['1', 'billing manager', cn ? '计费管理员' : '帳務管理員'],
      ['0', 'billing managers', cn ? '计费管理员' : '帳務管理員']
    ] as const) {
      expect(translate(path, `${count} ${role} with membership in 999 in 12345`)).toBe(
        cn ? `企业 12345 中有 ${count} 位${label}是 999 的成员` : `企業 12345 中有 ${count} 位${label}是 999 的成員`
      )
    }
    const html =
      '<p><strong>1,234</strong> owners with membership in <a href="/dev-team">dev-team</a> in <b>Blue Sky</b></p>' +
      '<p><strong>0</strong> billing managers with membership in dev-team in Blue Sky</p>'
    const t = start(path, html)
    expect(text('p')).toBe(
      cn ? '1,234 位所有者是 dev-team 的成员，所属企业为 Blue Sky' : '1,234 位擁有者是 dev-team 的成員，所屬企業為 Blue Sky'
    )
    expect(text('p + p')).toBe(
      cn ? '0 位计费管理员是 dev-team 的成员，所属企业为 Blue Sky' : '0 位帳務管理員是 dev-team 的成員，所屬企業為 Blue Sky'
    )
    expect(document.querySelector('a')!.getAttribute('href')).toBe('/dev-team')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('代码策略中两种或三种模式的排列均保留原顺序', () => {
    const path = base + '/settings/policies/code/new?target=branch&enforcement=disabled'
    const labels = [
      ['Generic patterns', '通用模式'],
      ['Custom patterns', cn ? '自定义模式' : '自訂模式'],
      ['Provider patterns', cn ? '提供商模式' : '提供者模式']
    ] as const
    for (const a of labels)
      for (const b of labels) {
        if (a === b) continue
        const c = labels.find(value => value !== a && value !== b)!
        for (const combination of [
          [a, b],
          [a, b, c]
        ]) {
          expect(translate(path, combination.map(([key]) => key).join(', '))).toBe(combination.map(([, value]) => value).join('、'))
        }
      }
  })

  it.each(['malware?q=is%3Aopen', 'malware?q=is%3Aclosed', 'dependabot', 'dependabot?q=is%3Aclosed'])(
    '%s 的旧版搜索建议翻译限定符、说明及朗读标签，保留原查询',
    section => {
      const path = `${base}/security/alerts/${section}`
      const rows = suggestions
        .map(([key, value]) => {
          const hint = value.replaceAll('<', '&lt;')
          return `<div class="js-navigation-item" role="option" data-value="${key}" aria-label="${key} ${hint}"><span class="text-bold">${key}</span><span class="autocomplete-text-qualifier color-fg-muted">&nbsp;${hint}</span></div>`
        })
        .join('')
      const t = start(
        path,
        '<input value="is:closed package:package-name"><div id="suggestions"></div><code>resolution:</code><p>runtime-risk</p>'
      )
      document.querySelector('#suggestions')!.innerHTML = rows
      const originalHtml = document.body.innerHTML
      t.flush()
      expect(location.pathname + location.search).toBe(path)
      expect(document.querySelector('input')!.value).toBe('is:closed package:package-name')
      expect(text('code')).toBe('resolution:')
      expect(text('p')).toBe('runtime-risk')
      const items = document.querySelectorAll('[role="option"]')
      for (const [index, [key, value]] of suggestions.entries()) {
        const row = items[index]!
        expect(row.getAttribute('data-value')).toBe(key)
        const label = row.firstElementChild!.textContent!
        expect(label, key).toMatch(/[\u4e00-\u9fff]：$/)
        if (!value) {
          expect(row.getAttribute('aria-label'), key).toBe(label)
          continue
        }
        const translated = row.lastElementChild!.textContent!.trim()
        expect(translated, value).toMatch(/[\u4e00-\u9fff]/)
        expect(row.getAttribute('aria-label'), key).toBe(label + translated)
        if (value.startsWith('CVE exploitation likelihood.')) {
          for (const syntax of ['>n', '<n', '>=n', '<=n', 'n..n', '0.0', '1.0']) expect(translated).toContain(syntax)
        } else if (value.includes(',')) {
          for (const option of value.split(', ')) expect(translated).toContain(`(${option})`)
        }
      }
      expect(text('[data-value="is:"] .text-bold')).toBe(cn ? '状态：' : '狀態：')
      expect(text('[data-value="package:"] .text-bold')).toBe(cn ? '软件包：' : '套件：')
      expect(text('[data-value="severity:"]')).not.toContain(cn ? '严重性：严重性' : '嚴重性：嚴重性')
      t.stop()
      expect(document.body.innerHTML).toBe(originalHtml)
    }
  )

  it('新版警报建议和旧版无冒号的严重性标签只改显示文字', () => {
    const path = base + '/security/alerts/dependabot'
    const html =
      '<div role="listbox"><div role="option" data-query="package:"><span data-component="ActionList.Item.Label">package:</span><span data-component="ActionList.Description">package-name</span></div></div>' +
      '<div class="js-navigation-item" data-value="severity:"><span class="text-bold">severity</span><span class="color-fg-muted">critical, high, moderate, low</span></div><p>package:</p>'
    const t = start(path, html)
    expect(text('[data-query] span')).toBe(cn ? '软件包：' : '套件：')
    expect(text('[data-query] span + span')).toBe(cn ? '软件包名称' : '套件名稱')
    expect(document.querySelector('[data-query]')!.getAttribute('data-query')).toBe('package:')
    expect(text('.text-bold')).toBe(cn ? '严重性' : '嚴重性')
    expect(text('.color-fg-muted')).toContain('(critical)')
    expect(text('p')).toBe('package:')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('输入限定符后的内置取值菜单翻译显示和朗读标签，选择后仍写入英文查询', () => {
    const values = [
      'severity:critical',
      'resolution:no-bandwidth',
      'sort:epss-percentage',
      'is:closed',
      'has:patch',
      'scope:runtime',
      'relationship:transitive',
      'vulnerability_scope:open_source',
      'reachability:potentially-reachable',
      'package:critical',
      'team:workflow_run',
      'severity:future-value'
    ]
    const rows = values
      .map(
        value =>
          `<div class="js-navigation-item" role="option" data-value="${value}" aria-label="${value} undefined"><span class="text-bold">${value}</span><span class="autocomplete-text-qualifier">&nbsp;</span></div>`
      )
      .join('')
    const t = start(base + '/security/alerts/dependabot', '<input value="severity:">' + rows + '<p>severity:critical</p>')
    const input = document.querySelector('input')!
    for (const [index, row] of document.querySelectorAll<HTMLElement>('[role="option"]').entries()) {
      const value = values[index]!
      expect(row.dataset.value).toBe(value)
      if (index < 9) {
        expect(row.textContent).toMatch(/[\u4e00-\u9fff]/)
        expect(row.getAttribute('aria-label')).toBe(row.firstElementChild!.textContent)
      } else {
        expect(row.firstElementChild!.textContent).toBe(value)
        expect(row.getAttribute('aria-label')).toBe(value + ' undefined')
      }
      row.addEventListener('click', () => {
        input.value = row.dataset.value!
      })
    }
    const option = document.querySelector<HTMLElement>('[data-value="severity:critical"]')!
    expect(option.firstElementChild!.textContent).toBe(cn ? '严重性：严重 (critical)' : '嚴重性：重大 (critical)')
    option.click()
    expect(input.value).toBe('severity:critical')
    expect(text('p')).toBe('severity:critical')
    t.stop()
    expect(option.firstElementChild!.textContent).toBe('severity:critical')
    expect(option.getAttribute('aria-label')).toBe('severity:critical undefined')
  })

  it('双因素身份验证提示和 IP 允许列表保留企业名、IPv4、IPv6 及表单输入', () => {
    const path = base + '/settings/security'
    const question =
      'Are you sure you want to require two-factor authentication and only allow secure methods for all organizations in Blue Sky?'
    const message = 'is permitted by the following IP allow list entries:'
    expect(
      translate(
        base + '/settings/ip_allowlist_entries',
        'Allow list value must be a valid IP address or range of addresses in CIDR notation'
      )
    ).toContain('CIDR')
    expect(translate(path, 'IP address')).toBe(cn ? 'IP 地址' : 'IP 位址')
    for (const source of [
      'IP allow list configuration for installed GitHub Apps enabled.',
      'Users will be required to set up two-factor authentication using a secure method in order to access organizations.',
      'Two-factor authentication must be enabled on your personal account to modify it for the enterprise account.',
      'Enabling an IP allow list would prevent you from accessing the account from your current IP address.',
      message
    ])
      expect(translate(path, source), source).toMatch(/[\u4e00-\u9fff]/)
    const html = `<p>${question.replace('Blue Sky', '<strong>Blue Sky</strong>')}</p><div><code>2001:db8::2</code> ${message}</div><input value="192.0.2.0/24">`
    const t = start(path, html)
    expect(text('p')).toBe(translate(path, question))
    expect(text('p')).toContain('Blue Sky')
    expect(text('div')).toBe(translate(path, `2001:db8::2 ${message}`))
    expect(translate(path, `192.0.2.1 ${message}`)).toBe(`192.0.2.1 ${translate(path, message)}`)
    expect(document.querySelector('input')!.value).toBe('192.0.2.0/24')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('企业证书页完整翻译按钮及验证信息，保留算法名称与顺序', () => {
    const hint =
      "Begins with 'ssh-rsa', 'ecdsa-sha2-nistp256', 'ecdsa-sha2-nistp384', 'ecdsa-sha2-nistp521', 'sk-ecdsa-sha2-nistp256@openssh.com', 'ssh-ed25519', or 'sk-ssh-ed25519@openssh.com'"
    const result = translate(ssh, hint)!
    expect(result).toMatch(cn ? /开头$/ : /開頭$/)
    expect(result.match(/[a-z0-9@.-]+/g)).toEqual(hint.match(/'([^']+)'/g)!.map(name => name.slice(1, -1)))
    expect(translate(ssh, '/ Add new')).toBe('/ 新增')
    for (const source of ["Openssh public key can't be blank and Openssh public key is invalid", 'Openssh public key is invalid']) {
      expect(translate(ssh, source)).toContain(cn ? 'OpenSSH 公钥' : 'OpenSSH 公開金鑰')
    }
    start(ssh, '<button>Add CA</button><input type="submit" value="添加 CA">')
    expect(text('button')).toBe(cn ? '添加证书颁发机构' : '新增憑證授權單位')
    expect(document.querySelector('input')!.value).toBe(text('button'))
  })

  it('团队角色空状态延迟加载并拆成多个元素时仍能翻译和还原', () => {
    const html =
      '<section class="blankslate"><h3>You have <span>no assigned</span> roles</h3>' +
      '<p data-component="Blankslate.Description"><span>You can assign </span><span>multiple enterprise roles</span> to your team.</p></section>'
    const t = start(team + '/roles', '')
    document.body.innerHTML = html
    t.flush()
    expect(text('h3')).toBe(cn ? '尚未分配任何角色' : '尚未指派任何角色')
    expect(text('p')).toBe(cn ? '你可以为团队分配多个企业角色。' : '你可以為團隊指派多個企業角色。')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('团队编辑页支持不同删除数量，保留团队名称和确认输入', () => {
    const path = team + '/edit'
    const html = `<h1>Edit team</h1><h2>Team picture</h2><dialog><p>You're about to delete <strong>1</strong> enterprise team</p><label>Please type <code>Team-17</code> to confirm</label><input value="Team-17"></dialog>`
    const t = start(path, html)
    expect(text('h1')).toBe(cn ? '编辑团队' : '編輯團隊')
    expect(text('h2')).toBe(cn ? '团队头像' : '團隊大頭貼')
    expect(text('p')).toBe(cn ? '你即将删除 1 个企业团队' : '你即將刪除 1 個企業團隊')
    expect(translate(path, '1 enterprise team')).toBe(cn ? '1 个企业团队' : '1 個企業團隊')
    expect(translate(path, 'You’re about to delete 2,300 enterprise teams')).toBe(
      cn ? '你即将删除 2,300 个企业团队' : '你即將刪除 2,300 個企業團隊'
    )
    expect(text('label')).toBe(cn ? '请输入 Team-17 以确认' : '請輸入 Team-17 以確認')
    expect(document.querySelector('input')!.value).toBe('Team-17')
    for (const source of [
      "You're about to delete",
      'Please type',
      'to confirm',
      'This operation may take time depending on the number of users, organizations, and roles associated.',
      "This action cannot be undone and will remove this team's configuration, including its membership list and permission settings. Any access grants through the team will also be removed."
    ])
      expect(translate(path, source), source).toMatch(/[\u4e00-\u9fff]/)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('真实确认框的朗读标签、普通双因素说明和耗时提醒支持动态企业名及还原', () => {
    const question = 'Are you sure you want to require two-factor authentication for all organizations in Blue Sky?'
    const message = 'Users will be required to set up two-factor authentication in order to access organizations.'
    const html = `<details-dialog role="dialog" aria-label="${question}"><h3>${question}</h3><p>${message}</p></details-dialog>`
    const t = start(base + '/settings/security', html)
    const expected = cn ? '确定要强制 Blue Sky 中的所有组织启用双因素身份验证吗？' : '確定要強制 Blue Sky 中的所有組織啟用雙重驗證嗎？'
    expect(document.querySelector('details-dialog')!.getAttribute('aria-label')).toBe(expected)
    expect(text('h3')).toBe(expected)
    expect(text('p')).toBe(cn ? '用户必须设置双因素身份验证，才能访问组织。' : '使用者必須設定雙重驗證，才能存取組織。')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
    const warning = '<dialog><section role="region" aria-label="Time warning"><h2>Time warning</h2></section></dialog><p>Time warning</p>'
    start(team + '/edit', warning)
    expect(text('h2')).toBe(cn ? '耗时提醒' : '耗時提醒')
    expect(document.querySelector('section')!.getAttribute('aria-label')).toBe(cn ? '耗时提醒' : '耗時提醒')
    expect(text('p')).toBe('Time warning')
  })

  it('仪表盘的两条更新日志保留链接和用户正文', () => {
    const titles = ['Package firewall now supports Python packages', 'npm to end direct publishing with bypass-2FA tokens']
    const html = titles
      .map(
        (title, i) =>
          `<aside><a href="https://github.blog/changelog/update-${i}/">${title}</a></aside><div class="markdown-body"><p>${title}</p></div>`
      )
      .join('')
    const t = start('/dashboard', html)
    expect(text('a')).toBe(cn ? '软件包防火墙现已支持 Python 软件包' : '套件防火牆現已支援 Python 套件')
    expect(document.querySelectorAll('a')[1]!.textContent).toBe(
      cn ? 'npm 将停止支持使用 bypass-2FA 令牌直接发布' : 'npm 將停止支援使用 bypass-2FA 權杖直接發佈'
    )
    for (const [i, link] of document.querySelectorAll('a').entries()) {
      expect(link.getAttribute('href')).toBe(`https://github.blog/changelog/update-${i}/`)
      expect(document.querySelectorAll('p')[i]!.textContent).toBe(titles[i])
    }
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })
})
