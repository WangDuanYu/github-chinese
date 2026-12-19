import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PULL = '/octo-org/hello-world/pull/71'
const CHECKS = PULL + '/checks?check_run_id=123'
const ALERTS = '/octo-org/hello-world/security/code-scanning?query=pr%3A71+tool%3ATrivy+is%3Aopen'

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    missing: (count: number) => `未找到 ${count} 个配置`,
    warning: (count: number) => `警告：代码扫描无法确定此拉取请求引入的警报，因为未找到 refs/heads/main 上存在的 ${count} 个配置：`,
    workflow: '操作工作流（scan.yml）',
    clean: '此拉取请求更改的代码中没有新警报',
    allAlerts: '查看所有分支警报'
  },
  {
    name: '繁体',
    bundle: zhTW,
    missing: (count: number) => `找不到 ${count} 個組態`,
    warning: (count: number) => `警告：程式碼掃描無法判定此拉取請求引入的警示，因為找不到 refs/heads/main 上存在的 ${count} 個組態：`,
    workflow: '動作工作流程（scan.yml）',
    clean: '此拉取請求變更的程式碼中沒有新警示',
    allAlerts: '查看所有分支警示'
  }
] as const

function warningSource(count: number): string {
  return `Warning: Code scanning cannot determine the alerts introduced by this pull request, because ${count} ${count === 1 ? 'configuration' : 'configurations'} present on refs/heads/main ${count === 1 ? 'was' : 'were'} not found:`
}

function summaryContents(count = 1, href = ALERTS): string {
  return `<h2 class="f3" id="missing">${count} ${count === 1 ? 'configuration' : 'configurations'} not found</h2>
    <div class="ml-0">
      <p dir="auto" id="warning"><strong>Warning</strong>: Code scanning cannot determine the alerts introduced by this pull request, because ${count} ${count === 1 ? 'configuration' : 'configurations'} present on <code class="notranslate">refs/heads/main</code> ${count === 1 ? 'was' : 'were'} not found:</p>
      <h3 dir="auto" id="workflow">Actions workflow (<code class="notranslate">scan.yml</code>)</h3>
      <ul dir="auto"><li>❓<code class="notranslate" id="tool">sample-scan</code></li></ul>
      <p dir="auto" id="alerts-row"><a id="all-alerts" href="${href}">View all branch alerts</a>.</p>
    </div>`
}

function summaryContainer(contents: string, runId = 'check_run_123'): string {
  return `<section class="js-selected-check-run" aria-label="Check run summary">
    <div class="flex-auto min-width-0"><div id="${runId}" class="js-socket-channel js-updatable-content">
      <div class="markdown-body f5 tmp-mb-4 tmp-mx-4" id="summary-body">${contents}</div>
    </div></div>
  </section>`
}

function checkHeading(href = CHECKS): string {
  return `<div data-listview-component="items-list"><div data-listview-item-title-container="true">
    <h4 id="heading"><a data-action="view_check_details" href="${href}"><span id="job">Build #42 succeeded</span></a></h4>
  </div></div>`
}

function nodesWithin(root: Node): Node[] {
  const nodes = [root]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node)
  return nodes
}

describe.each(LOCALES)('PR 检查摘要的动态边界（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(route = CHECKS): void {
    history.replaceState({}, '', route)
    translator = createTranslator({
      matcher,
      host: window,
      resolvePages: () => detectPages(new URL(location.href))
    })
    translator.start()
  }

  function expectSource(count: number): void {
    expect(document.getElementById('missing')?.textContent).toBe(`${count} ${count === 1 ? 'configuration' : 'configurations'} not found`)
    expect(document.getElementById('warning')?.textContent).toBe(warningSource(count))
    expect(document.getElementById('workflow')?.textContent).toBe('Actions workflow (scan.yml)')
    expect(document.getElementById('all-alerts')?.textContent).toBe('View all branch alerts')
  }

  it('晚插入 h2/p/h3 后翻译并响应同一文本节点的数量变化，保留代码节点和链接地址', () => {
    document.body.innerHTML = `<main>${summaryContainer('')}</main>`
    start()
    const body = document.getElementById('summary-body')!
    body.innerHTML = summaryContents()
    const nodes = nodesWithin(body)
    const heading = document.getElementById('missing')!
    const warning = document.getElementById('warning')!
    const ref = warning.querySelector('code')!
    const workflow = document.querySelector('#workflow code')!
    const alert = document.getElementById('all-alerts')!
    const headingText = heading.firstChild!
    const warningText = warning.childNodes[1]!
    const warningTail = warning.lastChild!
    translator!.flush()
    expect(heading.textContent).toBe(locale.missing(1))
    expect(warning.textContent).toBe(locale.warning(1))
    expect(document.getElementById('workflow')?.textContent).toBe(locale.workflow)
    expect(alert.textContent).toBe(locale.allAlerts)
    expect(alert.getAttribute('href')).toBe(ALERTS)
    headingText.textContent = '3 configurations not found'
    warningText.textContent =
      ': Code scanning cannot determine the alerts introduced by this pull request, because 3 configurations present on '
    warningTail.textContent = ' were not found:'
    translator!.flush()
    expect(heading.textContent).toBe(locale.missing(3))
    expect(warning.textContent).toBe(locale.warning(3))
    expect(warning.querySelector('code')).toBe(ref)
    expect(document.querySelector('#workflow code')).toBe(workflow)
    expect(document.getElementById('tool')?.textContent).toBe('sample-scan')
    expect(nodesWithin(body)).toEqual(nodes)
    expect(alert.getAttribute('href')).toBe(ALERTS)
    translator!.stop()
    expectSource(3)
    expect(nodesWithin(body)).toEqual(nodes)
    expect(alert.getAttribute('href')).toBe(ALERTS)
  })

  it('摘要移出检查容器后恢复原文，再移回可重新翻译', () => {
    document.body.innerHTML = `<main>${summaryContainer(summaryContents())}<div id="outside"></div></main>`
    start()
    const body = document.getElementById('summary-body')!
    const nodes = nodesWithin(body)
    expect(document.getElementById('missing')?.textContent).toBe(locale.missing(1))
    document.getElementById('outside')!.append(body)
    translator!.flush()
    expectSource(1)
    expect(nodesWithin(body)).toEqual(nodes)
    document.getElementById('check_run_123')!.append(body)
    translator!.flush()
    expect(document.getElementById('missing')?.textContent).toBe(locale.missing(1))
    expect(document.getElementById('warning')?.textContent).toBe(locale.warning(1))
  })

  it.each(['missing', 'summary-body'])('摘要节点 %s 移除一轮后复用于用户 Markdown 时保留原文', id => {
    document.body.innerHTML = `<main>${summaryContainer(summaryContents())}<div class="markdown-body" id="user"></div></main>`
    start()
    const detached = document.getElementById(id)!
    const nodes = nodesWithin(detached)
    const heading = document.getElementById('missing')!
    expect(heading.textContent).toBe(locale.missing(1))
    detached.remove()
    translator!.flush()
    expect(heading.textContent).toBe('1 configuration not found')
    document.getElementById('user')!.append(detached)
    translator!.flush()
    expect(heading.textContent).toBe('1 configuration not found')
    if (id === 'summary-body') expectSource(1)
    expect(nodesWithin(detached)).toEqual(nodes)
    translator!.stop()
    expect(heading.textContent).toBe('1 configuration not found')
    expect(nodesWithin(detached)).toEqual(nodes)
  })

  it('已翻译摘要变为自定义正文时恢复所有原文片段并保留最新页面文字', () => {
    document.body.innerHTML = `<main>${summaryContainer(summaryContents())}</main>`
    start()
    const heading = document.getElementById('missing')!
    const warning = document.getElementById('warning')!
    const workflow = document.getElementById('workflow')!
    heading.firstChild!.textContent = 'Custom scan summary'
    warning.childNodes[1]!.textContent = ': Custom scan checks '
    warning.lastChild!.textContent = ' and keeps this message.'
    workflow.firstChild!.textContent = 'Custom workflow ('
    translator!.flush()
    expect(heading.textContent).toBe('Custom scan summary')
    expect(warning.textContent).toBe('Warning: Custom scan checks refs/heads/main and keeps this message.')
    expect(workflow.textContent).toBe('Custom workflow (scan.yml)')
    translator!.stop()
    expect(warning.textContent).toBe('Warning: Custom scan checks refs/heads/main and keeps this message.')
  })

  it.each(['class="notranslate"', 'data-gcn-ignore'])('显式忽略外层 %s 不重新进入摘要', attribute => {
    document.body.innerHTML = `<main><div ${attribute}>${summaryContainer(summaryContents())}</div></main>`
    start()
    expectSource(1)
  })

  it.each([PULL, PULL + '/files', '/octo-org/hello-world/actions/runs/123'])('错误路径 %s 保持同文摘要原样', route => {
    document.body.innerHTML = `<main>${summaryContainer(summaryContents())}</main>`
    start(route)
    expectSource(1)
  })

  it.each(['check_run_0', 'check_run_custom', 'check_run_123_custom', 'custom_check_run_123'])(
    '无效检查容器 id %s 保持同文摘要原样',
    runId => {
      document.body.innerHTML = `<main>${summaryContainer(summaryContents(), runId)}</main>`
      start()
      expectSource(1)
    }
  )

  it.each([
    '/other-org/other-repo/security/code-scanning',
    '/octo-org/hello-world/security/code-scanning/details',
    'https://example.com/octo-org/hello-world/security/code-scanning'
  ])('查看警报链接 %s 不属于当前仓库时保持原文且不改 href', href => {
    document.body.innerHTML = `<main>${summaryContainer(summaryContents(1, href))}</main>`
    start()
    const alert = document.getElementById('all-alerts')!
    expect(alert.textContent).toBe('View all branch alerts')
    expect(alert.getAttribute('href')).toBe(href)
    expect(document.getElementById('missing')?.textContent).toBe(locale.missing(1))
  })

  it('查看警报链接地址变为其他仓库后恢复英文，href 始终保留页面最新值', () => {
    document.body.innerHTML = `<main>${summaryContainer(summaryContents())}</main>`
    start()
    const alert = document.getElementById('all-alerts')!
    expect(alert.textContent).toBe(locale.allAlerts)
    expect(alert.getAttribute('href')).toBe(ALERTS)
    const other = '/other-org/other-repo/security/code-scanning'
    alert.setAttribute('href', other)
    translator!.flush()
    expect(alert.textContent).toBe('View all branch alerts')
    expect(alert.getAttribute('href')).toBe(other)
    translator!.stop()
    expect(alert.getAttribute('href')).toBe(other)
  })

  it('动态插入 h4 检查链接时只翻译成功后缀，保留自定义作业名称、所有节点及 href', () => {
    document.body.innerHTML = '<main id="root"></main>'
    start(PULL)
    document.getElementById('root')!.innerHTML = checkHeading()
    const heading = document.getElementById('heading')!
    const title = document.getElementById('job')!
    title.replaceChildren(document.createTextNode('Build #42'), document.createTextNode(' succeeded'))
    const nodes = nodesWithin(heading)
    const href = title.parentElement!.getAttribute('href')
    translator!.flush()
    expect(title.textContent).toBe('Build #42 已成功')
    expect(nodesWithin(heading)).toEqual(nodes)
    expect(title.parentElement!.getAttribute('href')).toBe(href)
    title.firstChild!.textContent = 'Search'
    title.lastChild!.textContent = ' succeeded'
    translator!.flush()
    expect(title.textContent).toBe('Search 已成功')
    expect(nodesWithin(heading)).toEqual(nodes)
    translator!.stop()
    expect(title.textContent).toBe('Search succeeded')
    expect(nodesWithin(heading)).toEqual(nodes)
    expect(title.parentElement!.getAttribute('href')).toBe(href)
  })

  it.each([
    PULL + '/checks?check_run_id=0',
    PULL + '/checks?check_run_id=custom',
    PULL + '/checks?check_run_id=1&check_run_id=2',
    '/other-org/other-repo/pull/71/checks?check_run_id=123'
  ])('h4 链接 %s 无合法当前 PR 运行标识时不翻译作业标题', href => {
    document.body.innerHTML = `<main>${checkHeading(href)}</main>`
    start(PULL)
    expect(document.getElementById('job')?.textContent).toBe('Build #42 succeeded')
    expect(document.querySelector('#heading a')?.getAttribute('href')).toBe(href)
  })
})
