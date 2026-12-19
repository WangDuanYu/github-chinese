import { afterEach, describe, expect, it } from 'vitest'
import { patternKey } from '../../../src/core/inline-key'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const REPO = '/octo-org/hello-world'
const WORKFLOW = REPO + '/actions/workflows/dependabot/dependabot-updates'
const RELEASE = REPO + '/releases/edit/v1.0.0'
const PACKAGE = REPO + '/pkgs/container/hello-world%2Fagent'

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    edit: '编辑',
    auto: '自动',
    copy: '复制',
    copied: '已复制！',
    adaptive: '自适应',
    reviewers: '另外 2 个审查者',
    dependency: '检测于',
    advanced: 'GitHub 高级安全',
    banner: '显示 Dependabot 的所有更新。了解 Dependabot 更新。',
    findings: ['没有需要你关注的问题', '此拉取请求中没有较高严重性的问题。', '查看其他问题', '尚不能批准']
  },
  {
    name: '繁体',
    bundle: zhTW,
    edit: '編輯',
    auto: '自動',
    copy: '複製',
    copied: '已複製！',
    adaptive: '自適應',
    reviewers: '還有 2 位審查者',
    dependency: '偵測於',
    advanced: 'GitHub 進階安全性',
    banner: '顯示 Dependabot 的所有更新。瞭解 Dependabot 更新。',
    findings: ['沒有需要你關注的問題', '此拉取請求中沒有較高嚴重性的問題。', '查看其他問題', '尚無法核准']
  }
] as const

const FINDINGS = [
  'No findings need your attention',
  'There are no higher-severity findings for this pull request.',
  'View other findings',
  'Not ready to approve'
]

function systemWorkflow(): string {
  return `<div data-component="Sidebar.Item"><a aria-current="page" href="${WORKFLOW}"><span data-sidebar-collapse-content="true" id="sidebar">Dependabot Updates</span></a></div>
    <div data-component="PageHeader"><h1 data-component="PH_Title" id="workflow">Dependabot Updates</h1>
      <div data-component="PageHeader.Description" id="banner"><span>Showing all updates from Dependabot. Learn about </span><a href="https://docs.github.com/code-security/dependabot">Dependabot updates.</a></div>
    </div><div class="MainContent__sample"><div><strong id="run-workflow">Dependabot Updates</strong><span>#5:</span><a href="/apps/dependabot">dependabot[bot]</a></div></div>`
}

function packageControl(): string {
  return `<code class="d-block"><span><clipboard-copy id="copy" aria-label="Copy" data-copy-feedback="Copied!" role="button" tabindex="0" value="docker pull ghcr.io/octo-org/hello-world:latest" data-view-component="true" class="CopyBlock"><span>$</span> docker pull ghcr.io/<span>octo-org/hello-world:latest</span></clipboard-copy><div aria-live="polite" aria-atomic="true" class="sr-only" data-clipboard-copy-feedback></div></span></code>`
}

function releasePicker(): string {
  return '<button id="ref-picker-releases-previous-tag"><div class="ref-selector-button-text-container"><span class="RefSelectorText__sample"><span class="fgColor-muted">Previous tag<!-- -->:</span><span id="previous"> <!-- -->Auto</span></span></div></button>'
}

describe.each(LOCALES)('实际拆分 DOM 的最新补译（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(route: string): void {
    history.replaceState({}, '', route)
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
  }

  it('官方 Dependabot 工作流侧栏、页头、运行说明与真实拆分说明译出并可恢复', () => {
    document.body.innerHTML = systemWorkflow()
    const before = [...document.querySelectorAll('*')]
    const link = document.querySelector('#banner a')!
    start(WORKFLOW)
    for (const id of ['sidebar', 'workflow', 'run-workflow']) expect(document.getElementById(id)?.textContent).toBe('Dependabot 更新')
    expect(document.getElementById('banner')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(locale.banner)
    expect(link.getAttribute('href')).toBe('https://docs.github.com/code-security/dependabot')
    expect([...document.querySelectorAll('*')]).toEqual(before)
    translator!.stop()
    for (const id of ['sidebar', 'workflow', 'run-workflow']) expect(document.getElementById(id)?.textContent).toBe('Dependabot Updates')
  })

  it.each(['ci.yml', 'dependabot-updates.yml'])('同名用户工作流 %s 与 Markdown 保持原文', workflow => {
    const route = REPO + '/actions/workflows/' + workflow
    document.body.innerHTML = `<div data-component="PageHeader"><a href="${REPO}/blob/main/.github/workflows/${workflow}">${workflow}</a><h1 data-component="PH_Title" id="custom">Dependabot Updates</h1></div><div class="MainContent__sample"><strong id="run">Dependabot Updates</strong></div><div class="markdown-body"><strong id="user">Dependabot Updates</strong></div>`
    start(route)
    for (const id of ['custom', 'run', 'user']) expect(document.getElementById(id)?.textContent).toBe('Dependabot Updates')
  })

  it('运行说明移入用户正文后恢复原文，移回原生位置后重译', () => {
    document.body.innerHTML = systemWorkflow() + '<div class="markdown-body" id="user"></div>'
    start(WORKFLOW)
    const label = document.getElementById('run-workflow')!
    const original = label.parentElement!
    document.getElementById('user')!.append(label)
    translator!.flush()
    expect(label.textContent).toBe('Dependabot Updates')
    original.prepend(label)
    translator!.flush()
    expect(label.textContent).toBe('Dependabot 更新')
  })

  it('仅固定官方工作流标题译出，同名自定义工作流标题保留', () => {
    const title = 'Dependabot Updates · GitHub'
    const translate = (source: string): string | undefined => matcher.translate(source, ['actions'])
    expect(translateTitleText(title, translate, WORKFLOW)).toBe('Dependabot 更新 · GitHub')
    expect(translateTitleText(title, translate, REPO + '/actions/workflows/ci.yml')).toBe(title)
    expect(translateTitleText('Dependabot Updates · custom · GitHub', translate, WORKFLOW)).toBe('Dependabot Updates · custom · GitHub')
  })

  it('findings 空状态与操作按钮译出，用户正文保持原文', () => {
    document.body.innerHTML = `<main><div id="findings">${FINDINGS.map(source => `<span>${source}</span>`).join('')}</div><div class="markdown-body" id="user">${FINDINGS.map(source => `<span>${source}</span>`).join('')}</div></main>`
    start(REPO + '/pull/1/findings')
    expect([...document.querySelectorAll('#findings span')].map(element => element.textContent)).toEqual(locale.findings)
    expect([...document.querySelectorAll('#user span')].map(element => element.textContent)).toEqual(FINDINGS)
  })

  it('Copilot 的 Adaptive 与带加号的更多审查者真实节点译出', () => {
    document.body.innerHTML =
      '<div class="discussion-sidebar"><button><span class="Button-content"><span class="Button-label" id="effort">Adaptive</span></span></button><summary id="collapsible-reviewers-without-write">+2 more reviewers<span><svg></svg></span></summary></div>'
    start(REPO + '/pull/1')
    expect(document.getElementById('effort')?.textContent).toBe(locale.adaptive)
    expect(document.getElementById('collapsible-reviewers-without-write')?.textContent).toBe(locale.reviewers)
    expect(matcher.translate('++2 more reviewers', ['pulls'])).toBeUndefined()
    expect(matcher.translate('more reviewer', ['pulls'])).toBeUndefined()
  })

  it.each(['Nov 25, 2026', 'December 1, 2026'])('依赖图 strong 拆分检测工具与可变日期 %s 译出', date => {
    document.body.innerHTML = `<span id="meta" class="text-small color-fg-muted"><span>Go</span> · <a data-test-selector="dg-repo-pkg-manifest" href="${REPO}/blob/main/go.mod">go.mod</a> · Detected by <strong>dependabot</strong> on ${date} · BSD-3-Clause</span>`
    const meta = document.getElementById('meta')!
    const nodes = [...meta.childNodes]
    start(REPO + '/network/dependencies')
    const expectedDate = date.startsWith('Nov') ? '2026年11月25日' : '2026年12月1日'
    expect(meta.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      `Go · go.mod · 由 dependabot ${locale.name === '简体' ? '于' : '於'} ${expectedDate}${locale.name === '简体' ? '检测' : '偵測'} · BSD-3-Clause`
    )
    expect([...meta.childNodes]).toEqual(nodes)
    expect(meta.querySelector('a')?.getAttribute('href')).toBe(REPO + '/blob/main/go.mod')
    translator!.stop()
    expect(meta.textContent).toContain('Detected by dependabot on ' + date)
  })

  it('依赖图行内日期规则不接受任意英文日期', () => {
    const source = '{} · {} · Detected by {} on tomorrow · MIT'
    const pages = detectPages(new URL('https://github.com' + REPO + '/network/dependencies'))
    expect(matcher.translateInline(patternKey(source), pages)).toBeUndefined()
  })

  it('软件包命令中的复制反馈属性译出，命令与 value 完全保留，停止后恢复', () => {
    document.body.innerHTML = packageControl()
    const control = document.getElementById('copy')!
    const text = control.textContent
    const value = control.getAttribute('value')
    const nodes = [...control.childNodes]
    start(PACKAGE)
    expect(control.getAttribute('aria-label')).toBe(locale.copy)
    expect(control.getAttribute('data-copy-feedback')).toBe(locale.copied)
    expect(control.textContent).toBe(text)
    expect(control.getAttribute('value')).toBe(value)
    expect([...control.childNodes]).toEqual(nodes)
    control.setAttribute('aria-label', 'Copied!')
    translator!.flush()
    expect(control.getAttribute('aria-label')).toBe(locale.copied)
    translator!.stop()
    expect(control.getAttribute('aria-label')).toBe('Copied!')
    expect(control.getAttribute('data-copy-feedback')).toBe('Copied!')
  })

  it('晚插入软件包复制控件能翻译属性，移入正文后恢复', () => {
    document.body.innerHTML = '<main id="main"></main><div class="markdown-body" id="user"></div>'
    start(PACKAGE)
    document.getElementById('main')!.innerHTML = packageControl()
    translator!.flush()
    const control = document.getElementById('copy')!
    expect(control.getAttribute('data-copy-feedback')).toBe(locale.copied)
    document.getElementById('user')!.append(control.closest('code')!)
    translator!.flush()
    expect(control.getAttribute('aria-label')).toBe('Copy')
    expect(control.getAttribute('data-copy-feedback')).toBe('Copied!')
  })

  it.each(['markdown-body', 'comment-body', 'notranslate'])('软件包 %s 内的同形代码保持原文', className => {
    document.body.innerHTML = `<div class="${className}">${packageControl()}</div>`
    start(PACKAGE)
    expect(document.getElementById('copy')?.getAttribute('data-copy-feedback')).toBe('Copied!')
  })

  it('其他页面中同形复制代码与任意复制反馈保持原文', () => {
    document.body.innerHTML = packageControl()
    start(REPO + '/issues/1')
    expect(document.getElementById('copy')?.getAttribute('data-copy-feedback')).toBe('Copied!')
  })

  it('原生复制控件的自定义反馈不会按宽泛词条替换', () => {
    document.body.innerHTML = packageControl()
    const control = document.getElementById('copy')!
    control.setAttribute('data-copy-feedback', 'Copied custom digest')
    control.setAttribute('aria-label', 'Copy custom digest')
    start(PACKAGE)
    expect(control.getAttribute('data-copy-feedback')).toBe('Copied custom digest')
    expect(control.getAttribute('aria-label')).toBe('Copy custom digest')
  })

  it('复制控件移除一轮再复用于正文时恢复原文', () => {
    document.body.innerHTML = packageControl() + '<div class="markdown-body" id="user"></div>'
    start(PACKAGE)
    const code = document.querySelector('code')!
    const control = document.getElementById('copy')!
    expect(control.getAttribute('data-copy-feedback')).toBe(locale.copied)
    code.remove()
    translator!.flush()
    document.getElementById('user')!.append(code)
    translator!.flush()
    expect(control.getAttribute('data-copy-feedback')).toBe('Copied!')
    expect(control.getAttribute('aria-label')).toBe('Copy')
  })

  it('Release 的 React 注释与空白不会阻止 Auto 占位翻译，实际标签名保持原文', () => {
    document.body.innerHTML = releasePicker()
    start(RELEASE)
    const previous = document.getElementById('previous')!
    expect(previous.textContent?.trim()).toBe(locale.auto)
    previous.lastChild!.textContent = 'Latest'
    translator!.flush()
    expect(previous.textContent?.trim()).toBe('Latest')
  })

  it('Release 编辑页仅翻译原生页头 Edit 前缀，完整自定义名称保持原样', () => {
    const name = 'Release Download · main v1.0.0'
    document.body.innerHTML = `<h1 data-view-component="true" class="Subhead-heading Subhead-heading--medium"><strong id="heading">Edit ${name}</strong></h1><div class="markdown-body"><h1 class="Subhead-heading"><strong id="user">Edit ${name}</strong></h1></div><p id="text">Edit ${name}</p>`
    const heading = document.getElementById('heading')!
    const node = heading.firstChild
    start(RELEASE)
    expect(heading.textContent).toBe(`${locale.edit} ${name}`)
    expect(heading.firstChild).toBe(node)
    expect(document.getElementById('user')?.textContent).toBe('Edit ' + name)
    expect(document.getElementById('text')?.textContent).toBe('Edit ' + name)
    translator!.stop()
    expect(heading.textContent).toBe('Edit ' + name)
  })

  it('Release 编辑页头移入用户正文后恢复自定义名称与 Edit 原文', () => {
    document.body.innerHTML =
      '<div id="header"><h1 class="Subhead-heading"><strong id="edit">Edit custom release name</strong></h1></div><div class="markdown-body" id="user"></div>'
    start(RELEASE)
    const title = document.getElementById('edit')!
    expect(title.textContent).toBe(locale.edit + ' custom release name')
    document.getElementById('user')!.append(title.parentElement!)
    translator!.flush()
    expect(title.textContent).toBe('Edit custom release name')
  })

  it.each(['CodeQL', 'Trivy', 'zizmor'])('GitHub Advanced Security / %s 的原生检查名译出，未知工具保持原文', tool => {
    const source = `GitHub Advanced Security / ${tool}`
    const heading = (id: string, name: string): string =>
      `<div data-listview-item-title-container><h4><a href="${REPO}/pull/1/checks?check_run_id=123" data-action="view_check_details"><span id="${id}">${name}</span></a></h4></div>`
    document.body.innerHTML = `<div data-listview-component="items-list">${heading('known', source)}${heading('custom', 'GitHub Advanced Security / custom-scanner')}</div><div class="markdown-body"><span id="user">${source}</span></div>`
    start(REPO + '/pull/1/checks')
    expect(document.getElementById('known')?.textContent).toBe(`${locale.advanced} / ${tool}`)
    expect(document.getElementById('custom')?.textContent).toBe('GitHub Advanced Security / custom-scanner')
    expect(document.getElementById('user')?.textContent).toBe(source)
  })
})
