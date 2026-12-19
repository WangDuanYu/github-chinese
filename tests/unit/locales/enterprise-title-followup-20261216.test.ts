import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('企业页面标题与补充文案（$name）', ({ bundle, cn }) => {
  let engine: Translator | undefined
  const matcher = createMatcher(bundle)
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
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it('企业通用试用横幅翻译显示文字并保留调查链接', () => {
    const html =
      '<h3><a href="https://survey.example.test/trial">Tell us how your trial is going</a></h3><p>We want to make sure it’s been easy for you to set up your Enterprise Account.</p><a href="https://survey.example.test/trial"><span>Take our three-minute survey</span></a>'
    const t = start('/enterprises/octo/settings/profile', html)
    expect(document.querySelector('h3')!.textContent).toBe(cn ? '告诉我们你的试用体验' : '告訴我們你的試用體驗')
    expect(document.querySelector('p')!.textContent).toBe(
      cn ? '我们希望确认你在设置企业帐户时是否顺利。' : '我們想確認你設定企業帳號的過程是否順利。'
    )
    expect(document.querySelector('span')!.textContent).toBe(cn ? '填写我们的三分钟问卷' : '填寫我們的三分鐘問卷')
    expect(document.querySelector('a')!.getAttribute('href')).toBe('https://survey.example.test/trial')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('企业自述文件外壳的原生编辑按钮翻译，Markdown 正文及相似评论保持原文', () => {
    const shell =
      '<div class="readme-edit"><div class="js-comment"><div class="comment-body readme-body p-0"><div class="Box"><ul><li class="Box-row"><div>README</div><div><button class="js-comment-edit-button" type="button"><span class="Button-label">Edit</span></button></div></li><li class="Box-row markdown-body"><p>Edit</p><h2>Enterprise overview</h2><button class="js-comment-edit-button">Edit</button></li></ul></div></div></div></div>'
    const html =
      shell +
      '<div class="comment-body"><button class="js-comment-edit-button">Edit</button></div><div class="comment-body readme-body"><p>Edit</p></div>'
    const t = start('/enterprises/octo', html)
    expect(document.querySelector('.Box-row > div > button')!.textContent).toBe(cn ? '编辑' : '編輯')
    expect(document.querySelector('.markdown-body p')!.textContent).toBe('Edit')
    expect(document.querySelector('.markdown-body h2')!.textContent).toBe('Enterprise overview')
    expect(document.querySelector('.markdown-body button')!.textContent).toBe('Edit')
    expect(document.querySelector('.readme-edit + .comment-body button')!.textContent).toBe('Edit')
    expect(document.querySelector('.comment-body:last-child p')!.textContent).toBe('Edit')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('成员组织与团队访问说明保留企业团队名称及组织数量链接', () => {
    const html =
      '<div>Membership via <div><a href="/enterprises/octo/teams/ent:42">Sample team</a></div> enterprise team.</div><div>Access to <a href="/enterprises/octo/teams/ent:42/organizations">1 organization</a></div><span title="Team managed by the enterprise">Enterprise team</span>'
    const t = start('/enterprises/octo/people/octocat/teams', html)
    expect(document.body.textContent).not.toContain('enterprise team.')
    expect(document.body.textContent).not.toContain('Access to')
    expect(document.querySelector('a')!.textContent).toBe('Sample team')
    expect(document.querySelectorAll('a')[1]!.textContent).toBe(cn ? '1 个组织' : '1 個組織')
    expect(document.querySelector('span')!.title).toBe(cn ? '由企业管理的团队' : '由企業管理的團隊')
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('企业列表的试用天数支持零、单数、千分位和动态更新', () => {
    const pages = detectPages(new URL('https://github.com/settings/enterprises'))
    for (const [count, unit] of [
      ['0', 'days'],
      ['1', 'day'],
      ['27', 'days'],
      ['1,234', 'days']
    ]) {
      expect(matcher.translateRaw(`${count} ${unit} left on trial`, pages)).toBe(cn ? `试用期还剩 ${count} 天` : `試用期還剩 ${count} 天`)
    }
    expect(matcher.translateRaw('twenty days left on trial', pages)).toBeUndefined()
    const t = start('/settings/enterprises', '<span>27 days left on trial</span>')
    const node = document.querySelector('span')!
    node.textContent = '1 day left on trial'
    t.flush()
    expect(node.textContent).toBe(cn ? '试用期还剩 1 天' : '試用期還剩 1 天')
    t.stop()
    expect(node.textContent).toBe('1 day left on trial')
  })

  it('已选自动化参与者的类型说明翻译，同名参与者名称和提交值保持原文', () => {
    const row = (name: string) =>
      '<li class="Box-row"><div class="d-flex flex-items-center"><div class="ml-2 d-flex flex-items-center gap-2">' +
      '<span class="wb-break-word">' +
      name +
      '</span><span class="f6 fgColor-muted">Automation</span></div></div>' +
      '<div><button type="button" data-telemetry-action="settings.actor_list.remove"></button></div>' +
      '<input type="hidden" name="actors[]" value="' +
      name +
      '"></li>'
    const html =
      '<form action="/enterprises/octo/settings/policies/actions"><ul>' +
      row('dependabot[bot]') +
      row('Automation') +
      '</ul></form><p class="fgColor-muted">Automation</p>'
    const t = start('/enterprises/octo/settings/policies/actions/new?target=actions&enforcement=disabled', html)
    for (const label of document.querySelectorAll('li .fgColor-muted')) expect(label.textContent).toBe(cn ? '自动化' : '自動化')
    expect([...document.querySelectorAll('.wb-break-word')].map(el => el.textContent)).toEqual(['dependabot[bot]', 'Automation'])
    expect([...document.querySelectorAll<HTMLInputElement>('input')].map(el => el.value)).toEqual(['dependabot[bot]', 'Automation'])
    expect(document.querySelector('p')!.textContent).toBe('Automation')
    document.querySelector('ul')!.insertAdjacentHTML('beforeend', row('Sample bot'))
    t.flush()
    expect(document.querySelector('li:last-child .fgColor-muted')!.textContent).toBe(cn ? '自动化' : '自動化')
    t.stop()
    for (const label of document.querySelectorAll('li .fgColor-muted')) expect(label.textContent).toBe('Automation')
  })

  it('扫描试用完成提示中的返回天数动态翻译', () => {
    const pages = detectPages(new URL('https://github.com/enterprises/octo'))
    for (const [days, unit] of [
      ['0', 'days'],
      ['1', 'day'],
      ['14', 'days'],
      ['1,234', 'days']
    ]) {
      expect(matcher.translateRaw(`Check back in ${days} ${unit} to check if any secrets have been leaked.`, pages)).toBe(
        cn ? `${days} 天后回来检查是否有机密泄露。` : `${days} 天後回來檢查是否有機密外洩。`
      )
      expect(matcher.translateRaw(`Check back in ${days} ${unit} to make sure your code is fully secure.`, pages)).toBe(
        cn ? `${days} 天后回来确认代码是否完全安全。` : `${days} 天後回來確認程式碼是否完全安全。`
      )
    }
    for (const source of [
      'Check back in many days to check if any secrets have been leaked.',
      'Check back in -1 days to make sure your code is fully secure.'
    ]) {
      expect(matcher.translateRaw(source, pages)).toBeUndefined()
    }
  })

  it('仪表盘更新标题翻译但用户同名正文保持原文', () => {
    const titles = [
      'On-demand secret scanning expands to VS Code Chat',
      'Secret scanning adds detectors for Datadog and Siemens',
      'Weekly scheduled AI scans for repositories'
    ]
    start(
      '/dashboard',
      titles
        .map(
          (title, i) =>
            `<aside><a href="https://github.blog/changelog/update-${i}">${title}</a></aside><div class="markdown-body">${title}</div>`
        )
        .join('')
    )
    for (const [i, link] of document.querySelectorAll('aside a').entries()) {
      expect(link.textContent).toMatch(/[\u4e00-\u9fff]/)
      expect(link.getAttribute('href')).toBe(`https://github.blog/changelog/update-${i}`)
      expect(document.querySelectorAll('.markdown-body')[i]!.textContent).toBe(titles[i])
    }
  })

  it.each([
    ['/onboarding/organizations/new', 'Create an organization for your enterprise', '为企业创建组织', '為企業建立組織'],
    ['/teams/ent:42', 'Enterprise team members', '企业团队成员', '企業團隊成員'],
    ['/teams/ent:42/organizations', 'Enterprise team organizations', '企业团队组织', '企業團隊組織'],
    ['/policies/pull-requests', 'Pull request policies', '拉取请求策略', '拉取請求政策'],
    ['/settings/actions/runner-groups/new', 'Create runner group', '创建运行器组', '建立執行器群組'],
    ['/settings/actions/runner-groups/new', 'New Runner Group', '新建运行器组', '新增執行器群組'],
    ['/settings/actions/runner-groups/1', 'Update Runner Group', '更新运行器组', '更新執行器群組'],
    ['/settings/security_analysis/configurations/42', 'Show configuration', '查看配置', '檢視設定'],
    ['/settings/security_analysis/pattern_configurations', 'Pattern configuration', '模式配置', '模式設定'],
    ['/security/bypass-requests/package-firewall/new', 'Request a Package Firewall bypass', '请求绕过软件包防火墙', '要求略過套件防火牆']
  ])('%s 的真实页面标题与主标题翻译并保留企业名', (path, source, simple, traditional) => {
    const pathname = '/enterprises/octo' + path
    const pages = detectPages(new URL(pathname, 'https://github.com'))
    const expected = cn ? simple : traditional
    expect(translateTitleText(`${source} · octo`, text => matcher.translate(text, pages), pathname)).toBe(`${expected} · octo`)
    start(pathname, `<h1>${source}</h1><div class="markdown-body"><h2>${source}</h2></div>`)
    expect(document.querySelector('h1')!.textContent).toBe(expected)
    expect(document.querySelector('.markdown-body h2')!.textContent).toBe(source)
  })

  it('动态运行器组标题和团队访问说明保留名称', () => {
    const path = '/enterprises/octo/settings/actions/runner-groups/1'
    const pages = detectPages(new URL(path, 'https://github.com'))
    for (const name of ['Default', 'Sample group', 'Edit']) {
      const source = `Manage runner group ${name} · octo`
      expect(translateTitleText(source, text => matcher.translate(text, pages), path)).toBe(
        `${cn ? '管理运行器组' : '管理執行器群組'} ${name} · octo`
      )
    }
    expect(matcher.translateRaw('Manage runner group', pages)).toBeUndefined()
    const t = start(
      '/enterprises/octo/teams/ent:42/organizations',
      '<h3>Your team has access to all organizations in Sample enterprise.</h3>'
    )
    expect(document.querySelector('h3')!.textContent).toBe(
      cn ? '你的团队可访问 Sample enterprise 中的所有组织。' : '你的團隊可存取 Sample enterprise 中的所有組織。'
    )
    t.stop()
    expect(document.querySelector('h3')!.textContent).toBe('Your team has access to all organizations in Sample enterprise.')
    expect(matcher.translateRaw('Your team has access to all organizations in .', pages)).toBeUndefined()
  })

  it('启用比例标题支持零、整数和小数，拒绝非法数字', () => {
    const pages = detectPages(new URL('https://github.com/enterprises/octo/security/metrics/enablement'))
    for (const number of ['0', '1', '99.5', '100']) {
      expect(matcher.translateRaw(`${number}% enabled`, pages)).toBe(`${cn ? '已启用' : '已啟用'} ${number}%`)
    }
    for (const source of ['some% enabled', '-1% enabled', '1..5% enabled', '100% enabled elsewhere']) {
      expect(matcher.translateRaw(source, pages)).toBeUndefined()
    }
    start('/enterprises/octo/security/metrics/enablement', '<h2>99.5% enabled</h2>')
    expect(document.querySelector('h2')!.textContent).toBe(cn ? '已启用 99.5%' : '已啟用 99.5%')
  })

  it.each([
    [
      '/security/overview',
      ['Age of alerts', 'Reopened alerts', 'Secrets bypassed', 'Impact analysis', 'Net resolve rate', 'Alert activity']
    ],
    [
      '/security/overview?view=prevention',
      [
        'CodeQL alerts on pull requests',
        'CodeQL alerts fixed in pull requests',
        'CodeQL pull request alerts fixed with autofix suggestions',
        'AI Scan findings on pull requests',
        'AI Scan findings',
        'AI Scan findings resolved',
        'AI Scan findings with accepted autofix'
      ]
    ],
    ['/security/alerts/code-scanning', ['No code scanning alerts found']],
    ['/security/alerts/secret-scanning', ['There aren’t any secrets found yet']],
    ['/policies/pull-requests', ['No pull request policies yet']],
    [
      '/policies/pull-requests/new?target=pull_request&enforcement=disabled',
      [
        'New pull request policy',
        'Your account does not have an eligible Copilot license. You can still manage enrollment policies for eligible pull request authors.'
      ]
    ],
    ['/getting-started', ['You tried Secret Scanning', 'You tried Code Security']]
  ])('%s 巡检发现的主要标题双语覆盖', (path, sources) => {
    start('/enterprises/octo' + path, sources.map(source => `<h2>${source}</h2>`).join(''))
    for (const heading of document.querySelectorAll('h2')) expect(heading.textContent).toMatch(/[\u4e00-\u9fff]/)
  })

  it.each([
    ['/teams/ent:42/members', 'Enterprise team details navigation'],
    ['/enterprise_roles/new', 'View permissions navigation'],
    ['/settings/security_analysis/pattern_configurations', 'Table selector navigation'],
    ['/security/metrics/enablement', 'Security center views navigation'],
    ['/security/overview', 'Chart']
  ])('%s 的辅助标题与导航名称翻译', (path, source) => {
    const html = `<h2>${source}</h2><nav aria-label="${source}"></nav>`
    const t = start('/enterprises/octo' + path, html)
    expect(document.querySelector('h2')!.textContent).toMatch(/[\u4e00-\u9fff]/)
    expect(document.querySelector('nav')!.getAttribute('aria-label')).toBe(document.querySelector('h2')!.textContent)
    t.stop()
    expect(document.body.innerHTML).toBe(html)
  })
})
