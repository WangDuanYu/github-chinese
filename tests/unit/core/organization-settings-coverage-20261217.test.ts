import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

describe.each([
  { name: '简体', bundle: zhCN, role: '审核', default: 'GitHub 默认', organization: '组织', unverified: '未验证' },
  { name: '繁体', bundle: zhTW, role: '審核', default: 'GitHub 預設', organization: '組織', unverified: '未驗證' }
])('组织设置复用原生组件（$name）', locale => {
  let engine: Translator | undefined
  const start = (path: string, html: string) => {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    engine.start()
    return engine
  }
  afterEach(() => {
    engine?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('AI 结果中的表达式和输入值保持原文，已反馈的说明文字可翻译', () => {
    const explanation =
      'This regular expression matches URLs that start with either "http://" or "https://". It includes the term "CompanyXYZ" anywhere in the URL by allowing any character except whitespace characters before and after "CompanyXYZ".'
    start(
      '/organizations/octocat/settings/security_analysis/custom_patterns/new',
      '<dialog id=generate-expressions-sidebar open><h2 id=results>Results</h2>' +
        '<span id=expression class=js-generated-expression>Results</span>' +
        `<span id=explanation class=js-generated-expression-explanation>${explanation}</span>` +
        '<textarea id=sample>Results</textarea></dialog>'
    )
    expect($('#results').textContent).not.toBe('Results')
    expect($('#expression').textContent).toBe('Results')
    expect($('#explanation').textContent).not.toContain('This regular expression')
    expect($('#explanation').textContent).toContain('CompanyXYZ')
    expect(($('#sample') as HTMLTextAreaElement).value).toBe('Results')
  })

  it('颜色输入格式提示使用界面词典，普通标签说明仍保留原文', () => {
    start(
      '/organizations/octocat/settings/repository-defaults',
      '<tool-tip id=hint for=label-color-1>Hex colors should only contain numbers and letters from a-f</tool-tip>' +
        '<input id=label-color-1 name="label[color]" value="#abc123">' +
        '<tool-tip id=description for=label-1>Hex colors should only contain numbers and letters from a-f</tool-tip>'
    )
    expect($('#hint').textContent).not.toBe('Hex colors should only contain numbers and letters from a-f')
    expect($('#description').textContent).toBe('Hex colors should only contain numbers and letters from a-f')
    expect(($('input') as HTMLInputElement).value).toBe('#abc123')
  })

  it.each(['organizations', 'orgs'])('%s 路径加载共用角色词条并保留名称与输入值', prefix => {
    const t = start(
      `/${prefix}/octocat/settings/org_roles/new`,
      '<h2 id=title>Create custom role</h2><p id=permission>Manage organization agent secrets</p>' +
        '<button id=remove aria-label="Remove: Manage organization agent secrets"></button>' +
        '<input id=name value="Create custom role"><div id=body class=markdown-body>Create custom role</div>'
    )
    expect($('#title').textContent).not.toBe('Create custom role')
    expect($('#permission').textContent).not.toBe('Manage organization agent secrets')
    expect($('#remove').getAttribute('aria-label')).not.toContain('Remove:')
    expect(($('input') as HTMLInputElement).value).toBe('Create custom role')
    expect($('#body').textContent).toBe('Create custom role')
    t.stop()
    expect($('#title').textContent).toBe('Create custom role')
    expect($('#remove').getAttribute('aria-label')).toBe('Remove: Manage organization agent secrets')
  })

  it('原生团队角色菜单优先采用角色语义，值、提交行为及自定义名称不变', () => {
    const t = start(
      '/orgs/octocat/teams/example/repositories',
      '<select-panel id=permission-select-team-1-repo-2><dialog open><h1>Choose role</h1>' +
        '<button role=option><input name=permission value=moderate data-autosubmit=true><h1 id=role data-menu-button-text=true>Moderate</h1>' +
        '<span id=description>Can read and clone this repository. Can alsomoderate and edit issues and manage pullrequests without write access.</span></button>' +
        '<h1 id=custom data-menu-button-text=true>Sample role</h1></dialog></select-panel><pre id=code>Moderate</pre>'
    )
    expect($('#role').textContent).toBe(locale.role)
    expect($('#description').textContent).not.toContain('Can read')
    expect($('#custom').textContent).toBe('Sample role')
    expect(($('input') as HTMLInputElement).value).toBe('moderate')
    expect($('input').getAttribute('data-autosubmit')).toBe('true')
    expect($('#code').textContent).toBe('Moderate')
    t.stop()
    expect($('#role').textContent).toBe('Moderate')
  })

  it('模式配置加载高级筛选及新继承值节点，延迟插入也能翻译', async () => {
    const t = start(
      '/organizations/octocat/settings/security_analysis/pattern_configurations',
      '<table><tbody><tr><td><span id=default data-testid=inherited-setting>GitHub default</span></td></tr></tbody></table>' +
        '<input id=query value="false-positives:10"><div id=late></div>'
    )
    expect(t.pages).toContain('org-policies')
    expect($('#default').textContent).toBe(locale.default)
    $('#late').innerHTML =
      '<div role=dialog><span id=operator>greater than or equal to</span><input placeholder="Enter a number">' +
      '<button id=delete aria-label="Delete filter 7: False positives, EqualTo, 12"></button></div>'
    await settle()
    t.flush()
    expect($('#operator').textContent).not.toContain('greater')
    expect($('#delete').getAttribute('aria-label')).not.toContain('EqualTo')
    expect($('#delete').getAttribute('aria-label')).toContain('12')
    expect(($('#query') as HTMLInputElement).value).toBe('false-positives:10')
  })

  it('组织注册页只翻译运行器说明注释，复制命令保持原样', () => {
    start(
      '/organizations/octocat/settings/actions/runners/new',
      '<div class=js-actions-runner-instructions><div class=js-actions-runner-windows-instructions><code class="f6 p-0 lh-default">' +
        '<span id=comment class="color-fg-muted px-2"># Create a folder under the drive root</span><br><span>' +
        '<clipboard-copy class=CopyBlock data-view-component=true for=clipboard-copy-content-win-create-a-folder-under-the-drive-root role=button>' +
        '<span id=clipboard-copy-content-win-create-a-folder-under-the-drive-root>mkdir actions-runner; cd actions-runner</span>' +
        '</clipboard-copy><div aria-live=polite data-clipboard-copy-feedback></div></span></code></div></div>'
    )
    expect($('#comment').textContent).not.toBe('# Create a folder under the drive root')
    expect($('#clipboard-copy-content-win-create-a-folder-under-the-drive-root').textContent).toBe(
      'mkdir actions-runner; cd actions-runner'
    )
    expect($('clipboard-copy').getAttribute('for')).toBe('clipboard-copy-content-win-create-a-folder-under-the-drive-root')
  })

  it('公告代码枚举及域名状态按原生事件翻译，公告正文和任意元数据保持原样', () => {
    const t = start(
      '/organizations/octocat/settings/audit-log',
      '<div class=audit-log-details-cont><div class=actor-and-action><span class=audit-type><a href="?q=action%3Aenterprise_announcement.create">enterprise_announcement.create</a></span></div>' +
        '<div id=summary>Created announcement for the octocat organization with message "Read true none", dismissibility <code id=bool>true</code>, and expiration date <code id=none>none</code></div></div>' +
        '<div class=audit-log-details-cont><div class=actor-and-action><span class=audit-type><a>other.event</a></span></div><div><code id=raw>true</code></div></div>' +
        '<table class=entry-details-table><tbody><tr><th>action</th><td>pages_protected_domain.create</td></tr><tr><th>domain</th><td id=domain>example.org</td></tr><tr><th>state</th><td id=state>unverified</td></tr><tr><th>custom_pattern_scope</th><td id=scope>organization</td></tr><tr><th>custom_pattern_name</th><td id=custom>organization</td></tr></tbody></table>'
    )
    expect($('#bool').textContent).toBe('是')
    expect($('#none').textContent).not.toBe('none')
    expect($('#summary').textContent).toContain('Read true none')
    expect($('#summary').textContent).not.toContain('Created announcement')
    expect($('#raw').textContent).toBe('true')
    expect($('#domain').textContent).toBe('example.org')
    expect($('#state').textContent).toBe(locale.unverified)
    expect($('#scope').textContent).toBe(locale.organization)
    expect($('#custom').textContent).toBe('organization')
    t.stop()
    expect($('#summary').textContent).toContain('dismissibility true, and expiration date none')
    expect($('#state').textContent).toBe('unverified')
  })
})
