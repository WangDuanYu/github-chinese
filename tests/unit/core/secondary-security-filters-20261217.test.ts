import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const encode = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const nativeOption = (source: string, action: string, description = '') =>
  `<div class="js-navigation-item" role="option" data-value="${encode(source)}" data-action="navigation:focus:${action}#handleSuggestionNavigation" aria-label="${encode(source + ' ' + (description || 'undefined'))}"><span class="text-bold">${encode(source)}</span><span class="autocomplete-text-qualifier">${encode(description)}</span></div>`
const metric = (text: string, aria: string) =>
  `<li role="option" data-telemetry-action="shared.filter.select_suggestion" aria-label="${aria}"><span data-component="ActionList.Item.Label"><span class="displayName__ab">${text}</span></span></li>`

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    index: 1 as const,
    workflow: '有工作流',
    default: 'GitHub 默认',
    weekly: '每周扫描',
    scan: '每周重新扫描 release/push，发现新问题。每次扫描都会消耗 AI 额度。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    index: 2 as const,
    workflow: '有工作流程',
    default: 'GitHub 預設',
    weekly: '每週掃描',
    scan: '每週重新掃描 release/push，找出新問題。每次掃描都會消耗 AI 額度。'
  }
])('二级筛选与动态提示（$name）', locale => {
  let engine: Translator | undefined
  const start = (path: string, html: string) => {
    engine?.stop()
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
  it('每周扫描说明保留动态 code 分支及节点身份', () => {
    const t = start(
      '/octocat/example/settings/security_analysis',
      '<section class="code-scanning-scheduled-scan-settings"><h6 id="label">Weekly scan</h6><p id="code-scanning-scheduled-scan-description">Rescan <code id="branch">release/push</code> on a weekly schedule to find new issues. Each scan uses AI credits.</p></section><div class="markdown-body" id="body">Weekly scan</div>'
    )
    const branch = $('#branch')
    expect($('#label').textContent).toBe(locale.weekly)
    expect($('#code-scanning-scheduled-scan-description').textContent).toBe(locale.scan)
    expect($('#branch')).toBe(branch)
    expect(branch.textContent).toBe('release/push')
    expect($('#body').textContent).toBe('Weekly scan')
    t.stop()
    expect($('#code-scanning-scheduled-scan-description').textContent).toBe(
      'Rescan release/push on a weekly schedule to find new issues. Each scan uses AI credits.'
    )
  })
  it.each([
    ['rule:CVE-2026-12345', '规则：CVE-2026-12345', '規則：CVE-2026-12345', 'Custom rule description'],
    ['rule:custom/security-rule', '规则：custom/security-rule', '規則：custom/security-rule', ''],
    ['tag:CWE-116: Custom tag', '标签：CWE-116: Custom tag', '標籤：CWE-116: Custom tag', ''],
    ['tag:HIGH', '标签：HIGH', '標籤：HIGH', ''],
    ['language:javascript', '语言：javascript', '語言：javascript', ''],
    ['language:custom-language', '语言：custom-language', '語言：custom-language', '']
  ])('代码扫描二级值 %s 仅改前缀', async (source, cn, tw, description) => {
    const t = start(
      '/octocat/example/security/code-scanning',
      `<input id="query" value="${encode(source)}">${nativeOption(source, 'code-scanning-alert-filter', description)}<pre id="code">${encode(source)}</pre><div class="markdown-body" id="body">${encode(source)}</div>`
    )
    expect($('.text-bold').textContent).toBe(locale.index === 1 ? cn : tw)
    expect($('[role="option"]').getAttribute('aria-label')).toBe((locale.index === 1 ? cn : tw) + (description ? ' ' + description : ''))
    expect($('[role="option"]').getAttribute('data-value')).toBe(source)
    expect(($('input') as HTMLInputElement).value).toBe(source)
    expect($('.autocomplete-text-qualifier').textContent).toBe(description)
    expect($('#code').textContent).toBe(source)
    expect($('#body').textContent).toBe(source)
    $('.text-bold').textContent = 'label:Custom'
    $('[role="option"]').setAttribute('aria-label', 'label:Custom undefined')
    await settle()
    expect($('.text-bold').textContent).toBe('label:Custom')
    t.stop()
  })
  it.each(['npm', 'pip', 'rubygems', 'maven', 'nuget', 'composer', 'go', 'rust', 'pub', 'swift', 'actions'])(
    '公告生态系统二级值 %s 保留机器值',
    name => {
      const source = 'ecosystem:' + name
      start('/octocat/example/security/advisories', nativeOption(source, 'repository-advisories-filter'))
      const text = (locale.index === 1 ? '生态系统：' : '生態系統：') + name
      expect($('.text-bold').textContent).toBe(text)
      expect($('[role="option"]').getAttribute('aria-label')).toBe(text)
      expect($('[role="option"]').getAttribute('data-value')).toBe(source)
    }
  )
  it.each([
    '/octocat/example/actions/metrics/usage',
    '/octocat/example/actions/metrics/usage?tab=jobs',
    '/octocat/example/actions/metrics/performance'
  ])('指标二级固定建议 %s 与同名自定义工作流区分', async path => {
    const t = start(
      path,
      `<input id="query" value="workflow_file_name:"><ul id="metrics-filter-results">${metric('Has workflow', 'Has Workflow, Workflow')}${metric('Has workflow', 'Has workflow')}${metric('Custom workflow', 'Custom workflow')}</ul>`
    )
    const labels = [...document.querySelectorAll('[class*="displayName__"]')]
    expect(labels.map(x => x.textContent)).toEqual([locale.workflow, 'Has workflow', 'Custom workflow'])
    expect($('li').getAttribute('aria-label')).toBe(locale.workflow)
    expect(document.querySelectorAll('li')[1]!.getAttribute('aria-label')).toBe('Has workflow')
    expect(($('input') as HTMLInputElement).value).toBe('workflow_file_name:')
    $('li').setAttribute('aria-label', 'Has workflow')
    await settle()
    expect(labels[0]!.textContent).toBe('Has workflow')
    expect($('li').getAttribute('aria-label')).toBe('Has workflow')
    t.stop()
    expect(labels[0]!.textContent).toBe('Has workflow')
  })
  it('原生模式行菜单的 GitHub default 可译，同行自定义模式名不译', () => {
    const t = start(
      '/enterprises/example/settings/security_analysis/pattern_configurations',
      '<table><tr><td><a class="markdown-title" id="pattern">GitHub default</a></td></tr></table><ul role="menu"><li role="menuitemradio" data-telemetry-action="security.push_protection.inherit" aria-checked="true" aria-labelledby="label"><span data-component="ActionList.Item.Label" id="label"><span class="text-normal">GitHub default</span></span></li><li role="menuitemradio" data-telemetry-action="custom.setting"><span data-component="ActionList.Item.Label" id="custom">GitHub default</span></li></ul>'
    )
    expect($('#label').textContent).toBe(locale.default)
    expect($('#custom').textContent).toBe('GitHub default')
    expect($('#pattern').textContent).toBe('GitHub default')
    expect($('[data-telemetry-action="security.push_protection.inherit"]').getAttribute('aria-checked')).toBe('true')
    t.stop()
    expect($('#label').textContent).toBe('GitHub default')
  })
  it.each([
    ['Deployment branch rule "{}" saved successfully.', '部署分支规则“{}”已保存。', '部署分支規則「{}」已儲存。'],
    ['Deployment tag rule "{}" removed.', '部署标签规则“{}”已移除。', '部署標記規則「{}」已移除。']
  ])('延后加入的部署提示 %s 可处理拆分名称', async (source, cn, tw) => {
    const t = start(
      '/octocat/example/settings/environments/12/edit',
      '<div id="js-flash-container"></div><div class="markdown-body" id="body"></div>'
    )
    const html = source.replace('{}', '<span id="name">release/*</span>')
    $('#js-flash-container').innerHTML =
      '<div class="flash flash-success" role="alert"><div class="js-flash-alert" id="flash">' + html + '</div></div>'
    $('#body').innerHTML = source.replace('{}', '<span>release/*</span>')
    await settle()
    expect($('#flash').textContent).toBe((locale.index === 1 ? cn : tw).replace('{}', 'release/*'))
    expect($('#name').textContent).toBe('release/*')
    expect($('#body').textContent).toBe(source.replace('{}', 'release/*'))
    t.stop()
    expect($('#flash').textContent).toBe(source.replace('{}', 'release/*'))
  })
  it('部署标签编辑标题延后出现也会翻译', async () => {
    start('/octocat/example/settings/environments/12/edit', '<div id="root"></div>')
    $('#root').innerHTML = '<div role="dialog"><h1 id="heading">Update deployment tag rule</h1><input id="value" value="push"></div>'
    await settle()
    expect($('#heading').textContent).toBe(locale.index === 1 ? '更新部署标签规则' : '更新部署標記規則')
    expect(($('#value') as HTMLInputElement).value).toBe('push')
  })
})
