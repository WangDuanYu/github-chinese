import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    view: '视图',
    field: '状态字段设置',
    settings: '设置',
    gray: '灰色',
    remove: '从 sample.repo 移除 /ent:ops'
  },
  {
    name: '繁体',
    bundle: zhTW,
    view: '檢視',
    field: '狀態欄位設定',
    settings: '設定',
    gray: '灰色',
    remove: '從 sample.repo 移除 /ent:ops'
  }
])('安全中心与项目控件（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let engine: Translator | undefined
  afterEach(() => {
    engine?.stop()
    engine = undefined
    document.body.replaceChildren()
    document.title = ''
    history.replaceState({}, '', '/')
  })

  function start(path: string, html: string) {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    engine = createTranslator({ host: window, matcher, translateTime: false })
    engine.start()
    return engine
  }

  it.each(['orgs', 'organizations'])('识别 %s 安全中心及依赖分析', scope => {
    expect(detectPages(new URL(`https://github.com/${scope}/octo/security/coverage`))).toContain('org-security')
    expect(detectPages(new URL(`https://github.com/${scope}/octo/insights/dependencies`))).toContain('dependency-insights')
  })

  it('项目标题只翻译固定前缀，保护含分隔符的项目名及自定义视图名', () => {
    const translate = (text: string) => matcher.translate(text, ['common', 'projects'])
    const project = 'Settings · Backlog · View 37'
    const base = '/orgs/octo/projects/2'
    expect(translateTitleText('Status field settings · Settings · ' + project, translate, base + '/settings/fields/Status')).toBe(
      `${locale.field} · ${locale.settings} · ${project}`
    )
    expect(translateTitleText('View 37 · ' + project, translate, base + '/views/37')).toBe(`${locale.view} 37 · ${project}`)
    expect(translateTitleText('Settings · ' + project, translate, base + '/views/37')).toBe('Settings · ' + project)
    expect(translateTitleText(project, translate, base)).toBe(project)
  })

  it('颜色提示翻译并还原，颜色值和自定义字段名保持原文', () => {
    const t = start(
      '/orgs/octo/projects/2/settings/fields/Status',
      '<div role="dialog"><span role="tooltip" id="color">Gray</span><input id="value" type="radio" value="GRAY"></div><span id="custom">Gray</span>'
    )
    expect($('#color').textContent).toBe(locale.gray)
    expect($('#custom').textContent).toBe('Gray')
    expect(($('#value') as HTMLInputElement).value).toBe('GRAY')
    t.stop()
    expect($('#color').textContent).toBe('Gray')
  })

  it('预置编号视图在导航中翻译，任意视图和项目名称保持原文', () => {
    const t = start(
      '/orgs/octo/projects/2/views/37',
      '<div id="memex-root"><a role="tab" data-view-navigation-tab title="View 37" class="tabNavLink__fixture"><span id="default" class="viewNameText__fixture">View 37</span></a><a role="tab" data-view-navigation-tab class="tabNavLink__fixture"><span id="custom" class="viewNameText__fixture">View custom</span></a></div>'
    )
    expect($('#default').textContent).toBe(locale.view + ' 37')
    expect($('#default').parentElement?.getAttribute('title')).toBe(locale.view + ' 37')
    expect($('#custom').textContent).toBe('View custom')
    t.stop()
    expect($('#default').textContent).toBe('View 37')
  })

  it('子议题树只翻译原生状态图标说明，保护树项标题与正文', async () => {
    const t = start(
      '/octo/sample/issues/42',
      '<div class="PRIVATE_TreeView-item-content-text"><div data-testid="nested-list-item-state-icon"><div class="LeadingVisual-module_fixture"><svg class="octicon-issue-opened"></svg><span id="status" class="sr-only">Backlog</span></div></div><span id="title">Backlog</span></div><div class="markdown-body"><div class="PRIVATE_TreeView-item-content-text"><div data-testid="nested-list-item-state-icon"><div class="LeadingVisual-module_fixture"><span id="body" class="sr-only">Backlog</span></div></div></div></div>'
    )
    expect($('#status').textContent).not.toBe('Backlog')
    expect($('#title').textContent).toBe('Backlog')
    expect($('#body').textContent).toBe('Backlog')
    $('#status').textContent = 'Custom status'
    await settle()
    expect($('#status').textContent).toBe('Custom status')
    t.stop()
    expect($('#title').textContent).toBe('Backlog')
  })

  it('自定义属性仅改变建议文字，保留可编辑查询和实际筛选值', () => {
    const query = 'props.release-channel:stable severity:critical,high'
    const t = start(
      '/orgs/octo/security/coverage',
      `<input id="query" value="${query}"><div role="listbox"><div id="option" role="option" data-value="props.release-channel:">props.release-channel:</div><span id="description">Include by release-channel property</span></div><pre id="code">props.release-channel:</pre>`
    )
    expect($('#option').textContent).not.toBe('props.release-channel:')
    expect($('#option').textContent).toContain('release-channel')
    expect($('#description').textContent).not.toContain('Include by')
    expect($('#option').getAttribute('data-value')).toBe('props.release-channel:')
    expect(($('#query') as HTMLInputElement).value).toBe(query)
    expect($('#code').textContent).toBe('props.release-channel:')
    t.stop()
    expect($('#option').textContent).toBe('props.release-channel:')
  })

  it('移除确认保留团队名、存储库名及提交动作，并支持企业团队前缀', () => {
    const t = start(
      '/octo/sample.repo/settings/access',
      '<form action="/unchanged"><p id="sentence">Once removed, <span>/ent:ops</span> team will no longer have access to the <span>sample.repo</span> repository.</p><button type="submit" id="remove">Remove /ent:ops from sample.repo</button></form>'
    )
    expect($('#remove').textContent).toBe(locale.remove)
    expect($('#sentence').textContent).toContain('/ent:ops')
    expect($('#sentence').textContent).toContain('sample.repo')
    expect($('#sentence').textContent).not.toContain('team will no longer')
    expect($('#remove').getAttribute('type')).toBe('submit')
    expect(document.querySelector('form')?.getAttribute('action')).toBe('/unchanged')
    const pages = detectPages(new URL('https://github.com/octo/sample.repo/settings/access'))
    expect(matcher.translate('/ent:ops • Already has access to this repository', pages)).not.toContain('Already has access')
    t.stop()
    expect($('#remove').textContent).toBe('Remove /ent:ops from sample.repo')
  })

  it('动态报表数字、日期及名称不固定为样例', () => {
    const pages = detectPages(new URL('https://github.com/orgs/octo/security/metrics/enablement'))
    for (const source of [
      'Alerts closed in the last 97 days',
      '1,234 fixed with Dependabot',
      '42 manually dismissed',
      '37 auto-dismissed',
      'View all NaN alerts',
      'as of Jan 8, 2028',
      'Saturday, Jan 8, 2028'
    ]) {
      expect(matcher.translate(source, pages), source).toBeDefined()
      expect(matcher.translate(source, pages), source).not.toBe(source)
    }
    for (const source of ['Saturday, Unknown 8, 2028', 'View all custom alerts']) expect(matcher.translate(source, pages)).toBeUndefined()
    const owners = detectPages(new URL('https://github.com/orgs/octo/people/enterprise_owners'))
    expect(matcher.translate('1,234 enterprise owners in the octo-enterprise enterprise', owners)).toContain('octo-enterprise')
    expect(matcher.translate('1,234 enterprise owners in the octo-enterprise enterprise', owners)).toContain('1,234')
    expect(matcher.translate('enterprise owners in the octo-enterprise enterprise', owners)).toBeUndefined()
  })

  it('漏斗筛选项、移动说明和日历范围支持动态数值，查询输入保持原值', () => {
    const query = 'epss_percentage:>=0.37'
    start('/orgs/octo/security/metrics/dependabot', `<input id="query" value="${query}"><span id="chip">${query}</span>`)
    expect($('#chip').textContent).toBe('EPSS 百分比：>=0.37')
    expect(($('#query') as HTMLInputElement).value).toBe(query)
    const pages = detectPages(new URL('https://github.com/orgs/octo/security/metrics/dependabot'))
    for (const source of [
      'has:patch',
      'severity:low,moderate',
      'Move has:patch',
      'Advanced move epss_percentage:<=0.83',
      'Choose period... Currently selected: Last 97 days',
      'Bypass requests approved',
      'Monday, November 16 (Start of selected range)'
    ]) {
      expect(matcher.translate(source, pages), source).toBeDefined()
      expect(matcher.translate(source, pages), source).not.toBe(source)
    }
    for (const source of [
      'has:custom',
      'severity:custom',
      'epss_percentage:custom',
      'Move arbitrary',
      'Choose period... Currently selected: Last custom days',
      'Bypass requests custom',
      'Monday, Unknown 16 (Start of selected range)'
    ])
      expect(matcher.translate(source, pages), source).toBeUndefined()
    expect(matcher.translate('Custom property: release-channel', pages)).toContain('release-channel')
    expect(matcher.translate('Exclude by release-channel property', pages)).toContain('release-channel')
    expect(matcher.translate('-props.release-channel:', pages)).toContain('release-channel')
    expect(matcher.translate('Exclude artifact-registry-url', pages)).not.toContain('artifact-registry-url')
  })

  it('依赖分析数量与自定义模式名支持任意名称和数字', () => {
    const dependencies = detectPages(new URL('https://github.com/dependency-insights'))
    expect(matcher.translate('1,234 dependencies', dependencies)).toContain('1,234')
    expect(matcher.translate('Search for is:vulnerable sort:vulnerabilities-desc', dependencies)).toContain(
      'is:vulnerable sort:vulnerabilities-desc'
    )
    expect(matcher.translate('Search for', dependencies)).toBeDefined()
    expect(matcher.translate('custom dependencies', dependencies)).toBeUndefined()
    const patterns = detectPages(new URL('https://github.com/octo/sample/settings/security_analysis/custom_patterns/42'))
    expect(matcher.translate('release-channel custom pattern', patterns)).toContain('release-channel')
    expect(matcher.translate('- 1,234 matches', patterns)).toContain('1,234')
    expect(matcher.translate('- custom matches', patterns)).toBeUndefined()
  })

  it('依赖安全图表翻译原生严重性标签，保留用户 SVG 与筛选链接', () => {
    const levels = ['Low', 'Moderate', 'High', 'Critical']
    const labels = locale.name === '简体' ? ['低', '中', '高', '严重'] : ['低', '中等', '高', '嚴重']
    const links = levels.map(level => `/orgs/octo/insights/dependencies?query=severity%3A${level.toLowerCase()}`)
    const chart = `<package-dependencies-security-graph><div data-graph-name="package-dependencies-security-insights"><svg>${levels.map((level, i) => `<a id="severity-${i}" href="${links[i]}" aria-label="Filter to ${level} severity vulnerabilities"><text id="level-${i}">${level}</text></a>`).join('')}</svg></div></package-dependencies-security-graph>`
    const t = start(
      '/orgs/octo/insights/dependencies',
      chart + `<svg><text id="custom">Low</text></svg><div class="markdown-body">${chart.replaceAll('id="', 'id="body-')}</div>`
    )
    for (const [i, level] of levels.entries()) {
      expect($(`#level-${i}`).textContent).toBe(labels[i])
      expect($(`#severity-${i}`).getAttribute('aria-label')).not.toContain('Filter to')
      expect($(`#severity-${i}`).getAttribute('href')).toBe(links[i])
      expect($(`#body-level-${i}`).textContent).toBe(level)
    }
    expect($('#custom').textContent).toBe('Low')
    const pages = detectPages(new URL('https://github.com/orgs/octo/insights/dependencies'))
    expect(matcher.translate('Filter to custom severity vulnerabilities', pages)).toBeUndefined()
    t.stop()
    expect($('#level-0').textContent).toBe('Low')
    expect($('#severity-0').getAttribute('aria-label')).toBe('Filter to Low severity vulnerabilities')
  })

  it('属性建议的无障碍说明翻译，同时保留原始筛选值', () => {
    start(
      '/orgs/octo/security/alerts/malware',
      '<div role="option" class="js-navigation-item" id="option" data-value="props.release-channel:" aria-label="props.release-channel: Custom property: release-channel"><span>props.release-channel:</span></div><span id="property">Property: release-channel</span>'
    )
    expect($('#option').getAttribute('aria-label')).not.toContain('Custom property')
    expect($('#option').getAttribute('aria-label')).toContain('release-channel')
    expect($('#option').getAttribute('data-value')).toBe('props.release-channel:')
    expect($('#property').textContent).not.toContain('Property:')
  })

  it('机密模式表单保留输入的正则表达式和名称，复用企业词条', () => {
    const t = start(
      '/octo/sample/settings/security_analysis/custom_patterns/new',
      '<h1 id="title">New custom pattern</h1><label id="label">Secret format (specified as a regular expression)</label><input id="regexp" value="[a-z]{37}"><input id="name" value="New custom pattern"><div class="markdown-body" id="body">New custom pattern</div>'
    )
    expect($('#title').textContent).not.toBe('New custom pattern')
    expect($('#label').textContent).not.toContain('specified as')
    expect(($('#regexp') as HTMLInputElement).value).toBe('[a-z]{37}')
    expect(($('#name') as HTMLInputElement).value).toBe('New custom pattern')
    expect($('#body').textContent).toBe('New custom pattern')
    t.stop()
    expect($('#title').textContent).toBe('New custom pattern')
  })

  it('规则集环境删除提示保留动态名称，其他页面仍使用各自的删除规则', () => {
    start(
      '/octo/sample/settings/rules/new',
      '<button data-telemetry-action="repo.ruleset_form.delete_environment" aria-labelledby="tip"></button><span data-component="Tooltip" id="tip">Delete staging-west</span><span id="other">Delete staging-west</span>'
    )
    expect($('#tip').textContent).not.toContain('Delete')
    expect($('#tip').textContent).toContain('staging-west')
    const pages = detectPages(new URL('https://github.com/octo/sample/settings/access'))
    expect(matcher.translate('Delete staging-west', pages)).toBeUndefined()
    expect($('#other').textContent).toBe('Delete staging-west')
  })
})
