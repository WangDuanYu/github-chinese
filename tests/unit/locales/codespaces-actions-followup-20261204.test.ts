import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const REPO = '/octo-org/hello-world'
const ACTIONS = REPO + '/settings/actions'
const CODESPACES = REPO + '/settings/codespaces'
const PREBUILD = REPO + '/actions/workflows/dynamic/codespaces/create_codespaces_prebuilds'
const REGIONS = 'US East • Southeast Asia • Europe West • US West • Australia'
const ACCESS = (user: string): string =>
  `Workflows in other repositories that are owned by the user '${user}' can access the actions and reusable workflows in this repository. Access is allowed only from private repositories.`

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    access: (user: string) => `用户 ${user} 拥有的其他存储库中的工作流可以访问此存储库中的操作和可复用工作流。仅允许从专用存储库访问。`,
    accessSaved: '已保存存储库操作访问设置。',
    retentionSaved: '已保存缓存保留期限。',
    sizeSaved: '已保存缓存大小。',
    updated: '预生成配置已更新',
    triggered: '已触发预生成工作流运行',
    available: '可用区域',
    count: (count: number) => `${count} 个区域`,
    regions: '美国东部 • 东南亚 • 欧洲西部 • 美国西部 • 澳大利亚',
    queued: '已排队...',
    workflow: 'Dev Environment Prebuilds',
    summary: '显示所有 Dev Environment Prebuilds',
    cancel: '已请求取消工作流。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    access: (user: string) =>
      `使用者 ${user} 擁有的其他儲存庫中的工作流程可以存取此儲存庫中的動作和可重複使用的工作流程。僅允許從私人儲存庫存取。`,
    accessSaved: '已儲存儲存庫動作存取設定。',
    retentionSaved: '已儲存快取保留期限。',
    sizeSaved: '已儲存快取大小。',
    updated: '已更新預先建置設定',
    triggered: '已觸發預先建置工作流程執行',
    available: '可用區域',
    count: (count: number) => `${count} 個區域`,
    regions: '美國東部 • 東南亞 • 歐洲西部 • 美國西部 • 澳洲',
    queued: '已排入佇列...',
    workflow: 'Dev Environment Prebuilds',
    summary: '顯示所有 Dev Environment Prebuilds',
    cancel: '已要求取消工作流程。'
  }
] as const

function element(id: string): HTMLElement {
  const found = document.getElementById(id)
  if (!found) throw new Error(`Missing fixture element ${id}`)
  return found
}

describe.each(LOCALES)('Codespaces 预生成与操作设置补译（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    vi.restoreAllMocks()
    translator = undefined
    document.body.innerHTML = ''
    document.title = ''
    history.replaceState({}, '', '/')
  })

  function start(route: string, html: string): void {
    history.replaceState({}, '', route)
    document.body.innerHTML = html
    translator = createTranslator({
      matcher: createMatcher(locale.bundle),
      host: window,
      resolvePages: () => detectPages(new URL(location.href))
    })
    translator.start()
  }

  it('其他用户的私有仓库访问说明更新后仍翻译，用户名和控件值保持不变', () => {
    start(
      ACTIONS,
      `<p id="access">${ACCESS('setube')}</p><input id="owner" value="setube"><textarea id="source">${ACCESS('setube')}</textarea>`
    )
    expect(element('access').textContent).toBe(locale.access('setube'))
    element('access').textContent = ACCESS('another-owner')
    translator!.flush()
    expect(element('access').textContent).toBe(locale.access('another-owner'))
    expect((element('owner') as HTMLInputElement).value).toBe('setube')
    expect((element('source') as HTMLTextAreaElement).value).toBe(ACCESS('setube'))
    translator!.stop()
    expect(element('access').textContent).toBe(ACCESS('another-owner'))
  })

  it('异步到达的访问和缓存保存提示逐条翻译', () => {
    start(ACTIONS, '<div id="flash" role="status"></div>')
    for (const [source, expected] of [
      ['Repository actions access settings saved.', locale.accessSaved],
      ['Cache retention saved.', locale.retentionSaved],
      ['Cache size saved.', locale.sizeSaved]
    ]) {
      element('flash').textContent = source!
      translator!.flush()
      expect(element('flash').textContent).toBe(expected)
    }
  })

  it('真实地区计数和 aria-label 汇总一并翻译，更新数量后仍生效且能恢复', () => {
    start(
      CODESPACES,
      `<div><span id="available">Available in</span><strong><span id="regions" aria-label="${REGIONS}" data-view-component="true" class="tooltipped tooltipped-s">5 regions</span></strong></div>`
    )
    const regions = element('regions')
    expect(element('available').textContent).toBe(locale.available)
    expect(regions.textContent).toBe(locale.count(5))
    expect(regions.getAttribute('aria-label')).toBe(locale.regions)
    regions.textContent = '1 region'
    regions.setAttribute('aria-label', 'US East')
    translator!.flush()
    expect(regions.textContent).toBe(locale.count(1))
    expect(regions.getAttribute('aria-label')).toBe(locale.regions.split(' • ')[0])
    translator!.stop()
    expect(regions.textContent).toBe('1 region')
    expect(regions.getAttribute('aria-label')).toBe('US East')
  })

  it('socket 更新的预生成状态与配置保存提示继续翻译', () => {
    start(
      CODESPACES,
      '<div class="js-socket-channel js-updatable-content" data-url="/octo-org/hello-world/settings/codespaces/prebuild_configurations/1/latest_run_status"><span id="state" class="mt-1 pr-2 color-fg-subtle text-small" role="alert">Queued...</span></div>'
    )
    expect(element('state').textContent).toBe(locale.queued)
    element('state').textContent = 'Cancelled'
    translator!.flush()
    expect(element('state').textContent).toBe('已取消')
    document.body.insertAdjacentHTML('beforeend', '<div role="status" id="updated">Prebuild configuration updated</div>')
    translator!.flush()
    expect(element('updated').textContent).toBe(locale.updated)
    element('updated').textContent = 'Prebuild workflow run triggered'
    translator!.flush()
    expect(element('updated').textContent).toBe(locale.triggered)
  })

  it.each([PREBUILD, PREBUILD.replace('/dynamic/', '/')])('预生成工作流侧栏地址 %s 的名称保留，仅翻译界面提示', sidebar => {
    start(
      PREBUILD + '?query=branch%3Amain',
      `<div data-component="Sidebar.Item"><a aria-current="page" href="${sidebar}"><span data-sidebar-collapse-content="true" id="sidebar">Dev Environment Prebuilds</span></a></div>
      <div data-component="PageHeader"><h1 data-component="PH_Title" id="workflow">Dev Environment Prebuilds</h1><p id="summary">Showing all prebuild configuration runs.</p></div>
      <div class="MainContent__sample"><strong id="run">Dev Environment Prebuilds</strong></div>
      <div role="status" id="cancel">You have successfully requested the workflow to be cancelled.</div><button id=pin aria-label="Pin Dev Environment Prebuilds"></button>`
    )
    for (const id of ['sidebar', 'workflow', 'run']) expect(element(id).textContent, id).toBe(locale.workflow)
    expect(element('summary').textContent).toBe(locale.summary)
    expect(element('cancel').textContent).toBe(locale.cancel)
    expect(element('pin').getAttribute('aria-label')).toBe((locale.name === '简体' ? '置顶 ' : '釘選 ') + locale.workflow)
    translator!.stop()
    for (const id of ['sidebar', 'workflow', 'run']) expect(element(id).textContent).toBe('Dev Environment Prebuilds')
  })

  it('同名自定义工作流、用户正文、代码和输入值继续保留原文', () => {
    start(
      REPO + '/actions/workflows/custom.yml',
      '<div data-component="PageHeader"><h1 id="custom" data-component="PH_Title">Dev Environment Prebuilds</h1></div><div class="MainContent__sample"><strong id="run">Dev Environment Prebuilds</strong></div>' +
        '<div class="markdown-body" id="markdown">Showing all prebuild configuration runs.</div><code id="code">Dev Environment Prebuilds</code><input id="input" value="Dev Environment Prebuilds">'
    )
    for (const id of ['custom', 'run', 'code']) expect(element(id).textContent).toBe('Dev Environment Prebuilds')
    expect(element('markdown').textContent).toBe('Showing all prebuild configuration runs.')
    expect((element('input') as HTMLInputElement).value).toBe('Dev Environment Prebuilds')
  })

  it('侧栏仅延迟设置 aria-current 时，已有系统工作流名称立即重判', () => {
    start(
      REPO + '/actions/workflows/dependabot/dependabot-updates',
      `<a id=selected href="${REPO}/actions/workflows/dependabot/dependabot-updates"><span data-sidebar-collapse-content=true>Dependabot Updates</span></a>` +
        '<h1 id=heading data-component=PH_Title>Dependabot Updates</h1><div class=MainContent__sample><strong id=run>Dependabot Updates</strong></div>'
    )
    translator!.flush()
    translator!.flush()
    expect(element('heading').textContent).toBe('Dependabot Updates')
    expect(element('run').textContent).toBe('Dependabot Updates')
    // happy-dom 的 closest(:has()) 不随后代属性变动清缓存；同一 selector 的 querySelectorAll 可正确重算。
    // 仅替换两个目标节点的对应查询，验证 aria-current 观察；Chromium 另行验证原生 closest。
    const selector = createMatcher(locale.bundle)
      .contextual('Dependabot Updates', ['actions'])
      .find(([value]) => value.includes('body:has('))![0]
    for (const id of ['heading', 'run']) {
      const node = element(id)
      const closest = node.closest.bind(node)
      vi.spyOn(node, 'closest').mockImplementation(value => {
        if (value !== selector) return closest(value)
        return Array.from(document.querySelectorAll(value)).find(candidate => candidate.contains(node)) ?? null
      })
    }
    element('selected').setAttribute('aria-current', 'page')
    translator!.flush()
    expect(element('heading').textContent).toBe('Dependabot 更新')
    expect(element('run').textContent).toBe('Dependabot 更新')
  })

  it('预生成工作流与自定义工作流之间切页时仍保留工作流原名', () => {
    const source = 'Dev Environment Prebuilds'
    document.title = source
    start(
      PREBUILD,
      `<a aria-current=page href="${PREBUILD.replace('/dynamic/', '/')}"><span data-sidebar-collapse-content=true>${source}</span></a>` +
        `<div class=MainContent__sample><strong id=run>${source}</strong></div>`
    )
    translator!.flush()
    translator!.flush()
    expect(document.title).toBe(locale.workflow)
    translator!.beginNavigation()
    history.replaceState({}, '', REPO + '/actions/workflows/custom.yml')
    translator!.checkLocation()
    expect(element('run').textContent).toBe(locale.workflow)
    translator!.endNavigation()
    expect(element('run').textContent).toBe(source)
    expect(document.title).toBe(source)
    translator!.beginNavigation()
    history.replaceState({}, '', PREBUILD)
    translator!.checkLocation()
    translator!.endNavigation()
    expect(element('run').textContent).toBe(locale.workflow)
    expect(document.title).toBe(locale.workflow)
  })

  it('预生成及同名自定义工作流的浏览器标题均保持原文', () => {
    const matcher = createMatcher(locale.bundle)
    const translate = (source: string): string | undefined => matcher.translate(source, ['actions'])
    const title = 'Dev Environment Prebuilds · GitHub'
    expect(translateTitleText(title, translate, PREBUILD)).toBe(locale.workflow + ' · GitHub')
    expect(translateTitleText(title, translate, REPO + '/actions/workflows/custom.yml')).toBe(title)
    const runTitle = 'Dev Environment Prebuilds · custom run · GitHub'
    expect(translateTitleText(runTitle, translate, PREBUILD)).toBe(runTitle)
  })
})
