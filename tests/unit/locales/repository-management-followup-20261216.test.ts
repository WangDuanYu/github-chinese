import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const REPO = '/octo/example'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    moderate: '审核',
    read: '读取',
    role: '角色：',
    license: '许可证策略',
    invite: '邀请协作者',
    admin: '存储库管理员',
    remove: '删除',
    pattern: '通用模式',
    provider: '提供程序模式',
    secretTypes: '机密类型',
    automation: '自动化',
    httpFailure: '最近一次请求失败。无效的 HTTP 响应：403。',
    codeql: 'CodeQL 在默认分支检测到受支持的语言后，将自动执行首次扫描。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    moderate: '審核',
    read: '讀取',
    role: '角色：',
    license: '授權條款政策',
    invite: '邀請協作者',
    admin: '儲存庫管理員',
    remove: '刪除',
    pattern: '通用模式',
    provider: '提供者模式',
    secretTypes: '機密類型',
    automation: '自動化',
    httpFailure: '上次請求失敗。無效的 HTTP 回應：403。',
    codeql: 'CodeQL 在預設分支偵測到支援的語言後，將自動執行首次掃描。'
  }
])('存储库管理真实结构与页面范围（$name）', locale => {
  let translator: Translator | undefined
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  function start(path: string, html: string, title = '') {
    history.replaceState({}, '', REPO + path)
    document.body.innerHTML = html
    document.title = title
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('邀请页使用访问词典、还原标题、保留表单角色值和提交能力', () => {
    const t = start(
      '/invite_member?invitee_type=team&invitee_id=42',
      '<form><label><input id="role" type="radio" name="permission" value="moderate"><span id="label">Moderate</span></label><button id="add" type="submit">Add <span>selection</span></button><a data-hovercard-type="team" id="team">Maintain</a></form>',
      'GitHub · Where software is built'
    )
    expect(document.title).toBe(locale.invite + ' · GitHub')
    expect($('#label').textContent).toBe(locale.moderate)
    expect(($('#role') as HTMLInputElement).value).toBe('moderate')
    expect($('#team').textContent).toBe('Maintain')
    expect($('#add').getAttribute('type')).toBe('submit')
    expect($('#add').textContent).not.toContain('selection')
    t.stop()
    expect(document.title).toBe('GitHub · Where software is built')
    expect($('#label').textContent).toBe('Moderate')
  })

  it('角色详情页复用权限说明，同时保护用户正文', () => {
    start(
      '/settings/role_details',
      '<h1 id="title">Role details</h1><span id="permission">Assign or remove a user</span><div class="markdown-body" id="body">Assign or remove a user</div>',
      'Repository role details'
    )
    expect(document.title).toMatch(/[\u4e00-\u9fff]/)
    expect($('#permission').textContent).not.toBe('Assign or remove a user')
    expect($('#body').textContent).toBe('Assign or remove a user')
  })

  it('许可证策略路径加载完整许可证词典与标题', () => {
    expect(detectPages(new URL('https://github.com' + REPO + '/settings/license_policy'))).toContain('license-policy')
    start('/settings/license_policy', '<h1 id="label">License policy</h1>', 'License Policy · octo/example')
    expect(document.title).toBe(locale.license + ' · octo/example')
    expect($('#label').textContent).toBe(locale.license)
  })

  it('动态数字、名称和文件模式不固定为反馈样例', () => {
    const matcher = createMatcher(locale.bundle)
    const pages = detectPages(new URL('https://github.com' + REPO + '/settings/access'))
    for (const count of ['0', '37', '1,234']) {
      expect(matcher.translate(count + ' seats left', pages)).toContain(count)
      expect(matcher.translate(count + ' octo-enterprise members', pages)).toContain('octo-enterprise')
    }
    expect(matcher.translate('Role: Moderate', pages)).toBe(locale.role + locale.moderate)
    expect(matcher.translate('/ent:ops has been granted read on the repository.', pages)).toContain('/ent:ops')
    expect(matcher.translate('Invite release-team to sample.repo', pages)).toContain('sample.repo')
    const rulePages = detectPages(new URL('https://github.com' + REPO + '/settings/rules/new'))
    expect(matcher.translate('Commit message must not match a given regex pattern ^release/v[0-9]+$', rulePages)).toContain(
      '^release/v[0-9]+$'
    )
    expect(matcher.translate('Delete *.sensitive', rulePages)).toBe(locale.remove + ' *.sensitive')
  })

  it('原生删除提示翻译内置角色，保留任意团队名称及提示关联', () => {
    const control = (id: string, name: string) =>
      '<li><span class="wb-break-word">' +
      name +
      '</span><button type="button" data-telemetry-action="settings.actor_list.remove" aria-labelledby="' +
      id +
      '"></button><span data-component="Tooltip" id="' +
      id +
      '">Delete ' +
      name +
      '</span></li>'
    start(
      '/settings/rules/new?target=branch&enforcement=disabled',
      '<ul>' + control('builtin', 'Repository admin') + control('custom', 'release-team') + '</ul>'
    )
    expect($('#builtin').textContent).toBe(locale.remove + locale.admin)
    expect($('#custom').textContent).toBe(locale.remove + ' release-team')
    expect(document.querySelector('button')?.getAttribute('aria-labelledby')).toBe('builtin')
  })

  it('新版参与者选择器晚插入时翻译内置应用，保留同名自定义团队及事件源码', async () => {
    start('/settings/actions/rules/new?target=actions&enforcement=disabled', '<div id="overlay"></div><pre id="yaml">push</pre>')
    $('#overlay').innerHTML =
      '<div role="dialog"><ul role="listbox"><li role="option" data-id="Integration:1"><span id="app" data-component="ActionList.Item.Label">GitHub Agentic Autofix</span><span id="category" data-component="ActionList.Description">Automation</span></li><li role="option" data-id="BusinessTeam:2"><span id="team" data-component="ActionList.Item.Label">GitHub Agentic Autofix</span></li><li role="option" data-id="BusinessTeam:3"><span id="automation-name" data-component="ActionList.Item.Label">Automation</span></li></ul></div>'
    await settle()
    expect($('#app').textContent).not.toBe('GitHub Agentic Autofix')
    expect($('#team').textContent).toBe('GitHub Agentic Autofix')
    expect($('#category').textContent).toBe(locale.automation)
    expect($('#automation-name').textContent).toBe('Automation')
    expect($('#yaml').textContent).toBe('push')
  })

  it('机密模式组合任意顺序与元数据规则晚更新均可翻译', async () => {
    start(
      '/settings/rules/new?target=tag',
      '<button id="secret-types" aria-label="Provider patterns, Secret types"><span id="patterns">Generic patterns, Custom patterns, Provider patterns</span></button><span id="metadata">Commit message must end with a matching pattern release</span>'
    )
    expect($('#patterns').textContent).toContain(locale.pattern)
    expect($('#patterns').textContent).not.toContain('patterns')
    expect($('#secret-types').getAttribute('aria-label')).toBe(locale.provider + '、' + locale.secretTypes)
    $('#secret-types').setAttribute('aria-label', 'Provider patterns, Custom patterns, Secret types')
    $('#metadata').textContent = 'Tag name must not contain a matching pattern draft-*'
    await settle()
    expect($('#metadata').textContent).toContain('draft-*')
    expect($('#metadata').textContent).not.toContain('must')
    expect($('#secret-types').getAttribute('aria-label')).not.toContain('patterns')
    expect($('#secret-types').getAttribute('aria-label')).toContain(locale.secretTypes)
  })

  it('代码扫描说明跨链接保持语序、链接身份和还原能力', () => {
    const html =
      '<p id="description">CodeQL will automatically perform the first scan when it detects <a id="docs" href="https://docs.github.com/code-security/code-scanning">a supported language</a> on the default branch.</p>'
    const t = start('/security/code-scanning', html)
    const link = $('#docs')
    expect($('#description').textContent).toBe(locale.codeql)
    expect(link.getAttribute('href')).toBe('https://docs.github.com/code-security/code-scanning')
    t.stop()
    expect($('#description').textContent).toBe(
      'CodeQL will automatically perform the first scan when it detects a supported language on the default branch.'
    )
    expect($('#docs')).toBe(link)
  })

  it('自动链接组合校验保留 num 占位符和允许字符', () => {
    start(
      '/settings/key_links',
      '<p id="error">Reference prefix must begin with a letter, Reference prefix must not end with a number, Reference prefix must only contain letters, numbers, or .-_+=:/#, and Target URL is missing a &lt;num&gt; token</p>'
    )
    expect($('#error').textContent).toContain('<num>')
    expect($('#error').textContent).toContain('.-_+=:/#')
    expect($('#error').textContent).not.toContain('must')
  })

  it('Web 钩子的完整失败提示翻译 HTTP 原因并保留动态状态码', () => {
    start('/settings/hooks', '<span id="failure">Last delivery was not successful. Invalid HTTP Response: 403.</span>')
    expect($('#failure').textContent).toBe(locale.httpFailure)
    $('#failure').textContent = 'Last delivery was not successful. Invalid HTTP Response: 502.'
    translator!.flush()
    expect($('#failure').textContent).toBe(locale.httpFailure.replace('403', '502'))
  })
})
