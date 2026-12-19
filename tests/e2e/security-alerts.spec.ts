import { expect, offlineTest as test } from './fixtures'

const REPOSITORY_PATH = '/octo-org/hello-world'
const DEPENDABOT_URL = `https://github.com${REPOSITORY_PATH}/security/dependabot/150`
const CODE_SCANNING_URL = `https://github.com${REPOSITORY_PATH}/security/code-scanning/1`
const VULNERABILITY_TITLE = 'Vulnerability found in your code'
const ALERT_HREF = `${REPOSITORY_PATH}/security/dependabot?q=is%3Aopen+package%3Asample-package+manifest%3Apnpm-lock.yaml+has%3Apatch`
const MANIFEST_HREF = `${REPOSITORY_PATH}/blob/-/pnpm-lock.yaml`

/** 安全警报详情的真实分段结构；relative-time 在内容脚本启动后才升级。 */
const DEPENDABOT_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Fixture security alert</title></head>
<body class="logged-in"><main>
  <div class="Box-header d-flex flex-items-center p-3 tmp-p-3"><h2 class="f5" id="vulnerability-title">${VULNERABILITY_TITLE}</h2></div>
  <h2 class="f4 text-semibold mb-2 tmp-mb-2" id="upgrade-fix">Upgrade sample-package to fix <a id="alert-link" href="${ALERT_HREF}">1 Dependabot alert</a> in <a id="manifest-link" href="${MANIFEST_HREF}">pnpm-lock.yaml</a></h2>
  <p id="upgrade-version">Upgrade sample-package to version <span class="text-mono" data-probe="original-version">2.80.0</span> or later. For example:</p>
  <span id="opened">Opened <relative-time id="opened-time" data-component="RelativeTime" datetime="2026-11-29T06:29:55.000Z" time-zone="UTC" title="Nov 29, 2026, 06:29 UTC">Nov 29, 2026</relative-time></span>
  <div class="markdown-body" id="advisory-body"><h2>${VULNERABILITY_TITLE}</h2><p>Upgrade sample-package to fix <a href="#sample">1 Dependabot alert</a> in pnpm-lock.yaml</p></div>
  <code id="user-code">${VULNERABILITY_TITLE}</code>
</main></body></html>`

const CWE_829 = {
  id: 829,
  title: 'Inclusion of Functionality from Untrusted Control Sphere',
  description:
    'The product imports, requires, or includes executable functionality (such as a library) from a source that is outside of the intended control sphere.'
} as const
const CWE_400 = {
  id: 400,
  title: 'Uncontrolled Resource Consumption',
  description: 'The product does not properly control the allocation and maintenance of a limited resource.'
} as const

const CODE_SCANNING_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Fixture code scanning alert</title></head>
<body class="logged-in"><main>
  <details id="weakness" data-component="AlertMetadataDetails" class="rounded-2">
    <summary><span id="weakness-id">CWE-829</span></summary>
    <include-fragment src="${REPOSITORY_PATH}/security/cwes/829">Loading CWE…</include-fragment>
  </details>
  <a id="outside-cwe" href="https://cwe.mitre.org/data/definitions/829.html">${CWE_829.title}</a>
  <div class="js-file-line-container"><table><tbody>
    <tr><td id="source-code" class="blob-code-inner">Warning</td></tr>
    <tr><td><div><aside id="code-alert" class="code-scanning-alert-warning-message">
      <header><span id="alert-severity">Warning</span><div id="alert-rule">Remote property injection</div></header>
      <div id="alert-message" class="cs-message">A property name to write to depends on a <details><summary id="alert-source-summary">user-provided value</summary><pre id="alert-source-code">Source</pre></details>.</div>
      <button id="alert-paths">Show paths</button>
    </aside></div></td></tr>
  </tbody></table></div>
  <div class="markdown-body" id="user-body"><aside class="code-scanning-alert-warning-message"><header>Warning</header><div>Remote property injection</div><button>Show paths</button></aside><p>${CWE_829.description}</p></div>
</main></body></html>`

test('Dependabot 分段升级建议和延迟升级的原生时间随页面复写、简繁切换与停用正确更新', async ({ page, extension }) => {
  // 使用默认 translateTime=true，避免测试自己开启本应默认生效的时间本地化。
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(DEPENDABOT_URL, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: DEPENDABOT_HTML }))
  await page.goto(DEPENDABOT_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])
  await expect(page.locator('#vulnerability-title')).toHaveText('在你的代码中发现漏洞')
  await expect
    .poll(() => page.locator('#upgrade-fix').evaluate(element => element.firstChild?.textContent))
    .toBe('升级 sample-package 以修复 ')
  await expect(page.locator('#alert-link')).toHaveText('1 个 Dependabot 警报')
  await expect(page.locator('#alert-link')).toHaveAttribute('href', ALERT_HREF)
  await expect(page.locator('#manifest-link')).toHaveText('pnpm-lock.yaml')
  await expect(page.locator('#manifest-link')).toHaveAttribute('href', MANIFEST_HREF)
  await expect(page.locator('#upgrade-version')).toHaveText('将 sample-package 升级到 2.80.0 或更高版本。例如：')
  await expect(page.locator('#upgrade-version [data-probe="original-version"]')).toHaveText('2.80.0')
  await expect.poll(() => page.locator('#opened').evaluate(element => element.firstChild?.textContent)).toBe('打开于 ')

  const time = page.locator('#opened-time')
  const renderedTime = (): Promise<string> => time.evaluate(element => element.shadowRoot?.textContent ?? '')
  await expect(time).toHaveAttribute('lang', 'zh-CN')
  await expect(time).toHaveAttribute('hour-cycle', 'h23')
  await expect(time).toHaveAttribute('prefix', '')
  expect(await time.evaluate(element => element.shadowRoot)).toBeNull()
  // 元素尚未升级时，当前可见的 light DOM 也必须是中文。
  await expect(time).toHaveText('2026年11月29日')
  // 时间沿用单语约定：组件延迟升级时，也不能因开启正文双语而短暂插入英文日期。
  await extension.setSettings({ bilingual: true, bilingualStyle: 'inline', updateCheck: false })
  await expect(page.locator('#vulnerability-title')).toContainText(VULNERABILITY_TITLE)
  await expect(time).toHaveText('2026年11月29日')
  await extension.setSettings({ bilingual: false, updateCheck: false })
  await expect(page.locator('#vulnerability-title')).toHaveText('在你的代码中发现漏洞')
  await page.evaluate(() => {
    const next = document.createElement('relative-time')
    next.id = 'page-two-date'
    next.setAttribute('data-component', 'RelativeTime')
    next.setAttribute('datetime', '2026-11-30T06:29:55.000Z')
    next.setAttribute('time-zone', 'UTC')
    next.textContent = 'Nov 30, 2026'
    document.querySelector('main')!.append(next)
  })
  await expect(page.locator('#page-two-date')).toHaveText('2026年11月30日')
  await expect(page.locator('#page-two-date')).toHaveAttribute('lang', 'zh-CN')

  // 模拟 GitHub 懒加载 @github/relative-time-element：已有元素带着扩展设置的属性升级。
  await page.evaluate(() => {
    class RelativeTimeElement extends HTMLElement {
      private rendering = false

      static get observedAttributes(): string[] {
        return ['lang', 'datetime', 'hour-cycle', 'prefix', 'title']
      }

      constructor() {
        super()
        this.attachShadow({ mode: 'open' })
      }

      connectedCallback(): void {
        this.render()
      }

      attributeChangedCallback(name: string, previous: string | null, next: string | null): void {
        if (previous !== next && this.isConnected && (name !== 'title' || next === null)) this.render()
      }

      private render(): void {
        if (this.rendering) return
        const date = new Date(this.getAttribute('datetime') ?? '')
        if (!Number.isFinite(date.getTime())) return
        this.rendering = true
        try {
          const lang = this.closest('[lang]')?.getAttribute('lang') || 'en'
          const hourCycle = this.getAttribute('hour-cycle') as Intl.DateTimeFormatOptions['hourCycle']
          const prefix = this.getAttribute('prefix') ?? 'on'
          const text = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
          this.shadowRoot!.textContent = prefix ? `${prefix} ${text}` : text
          this.title = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC', hourCycle }).format(date)
          this.dispatchEvent(new Event('relative-time-updated', { bubbles: true, composed: true }))
        } finally {
          this.rendering = false
        }
      }
    }
    customElements.define('relative-time', RelativeTimeElement)
  })
  await expect.poll(renderedTime).toBe('2026年11月29日')
  await expect(time).toHaveAttribute('title', /2026年11月29日.*06:29/)
  // Light DOM 仅为后备文本；可见日期来自开放的 shadowRoot。
  await expect.poll(() => time.evaluate(element => element.textContent)).toBe('Nov 29, 2026')
  await expect.poll(() => page.locator('#page-two-date').evaluate(element => element.textContent)).toBe('Nov 30, 2026')

  await page.evaluate(() => {
    document.querySelector('#upgrade-fix')!.firstChild!.textContent = 'Upgrade @scope/other-package to fix '
    const time = document.querySelector('#opened-time')!
    time.setAttribute('datetime', '2026-11-30T06:29:55.000Z')
    time.textContent = 'Nov 30, 2026'
    // 页面组件加载完成后重新写入自己的属性与渲染内容。
    time.setAttribute('lang', 'en')
    time.setAttribute('hour-cycle', 'h12')
    time.setAttribute('prefix', 'on')
    time.shadowRoot!.textContent = 'on Nov 30, 2026'
    time.dispatchEvent(new Event('relative-time-updated', { bubbles: true, composed: true }))
  })
  await expect
    .poll(() => page.locator('#upgrade-fix').evaluate(element => element.firstChild?.textContent))
    .toBe('升级 @scope/other-package 以修复 ')
  await expect(time).toHaveAttribute('lang', 'zh-CN')
  await expect(time).toHaveAttribute('hour-cycle', 'h23')
  await expect(time).toHaveAttribute('prefix', '')
  await expect.poll(renderedTime).toBe('2026年11月30日')
  await expect(time).toHaveAttribute('title', /2026年11月30日.*06:29/)

  await extension.setSettings({ language: 'zh-CN', translateTime: false, updateCheck: false })
  await expect(time).toHaveAttribute('lang', 'en')
  await expect(time).toHaveAttribute('hour-cycle', 'h12')
  await expect(time).toHaveAttribute('prefix', 'on')
  await expect.poll(renderedTime).toBe('on Nov 30, 2026')
  await expect(page.locator('#vulnerability-title')).toHaveText('在你的代码中发现漏洞')

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#vulnerability-title')).toHaveText('在你的程式碼中發現漏洞')
  await expect
    .poll(() => page.locator('#upgrade-fix').evaluate(element => element.firstChild?.textContent))
    .toBe('升級 @scope/other-package 以修正 ')
  await expect(page.locator('#alert-link')).toHaveText('1 個 Dependabot 警示')
  await expect(page.locator('#upgrade-version')).toHaveText('將 sample-package 升級到 2.80.0 或更新版本。例如：')
  await expect.poll(() => page.locator('#opened').evaluate(element => element.firstChild?.textContent)).toBe('建立於 ')
  await expect(time).toHaveAttribute('lang', 'zh-TW')
  await expect(time).toHaveAttribute('hour-cycle', 'h12')
  await expect.poll(renderedTime).toBe('2026年11月30日')
  await expect(time).toHaveAttribute('title', /2026年11月30日.*(?:清晨|上午)6:29/)
  await expect(page.locator('#advisory-body h2')).toHaveText(VULNERABILITY_TITLE)
  await expect(page.locator('#advisory-body p')).toHaveText('Upgrade sample-package to fix 1 Dependabot alert in pnpm-lock.yaml')
  await expect(page.locator('#user-code')).toHaveText(VULNERABILITY_TITLE)

  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#vulnerability-title')).toHaveText(VULNERABILITY_TITLE)
  await expect(page.locator('#upgrade-fix')).toHaveText('Upgrade @scope/other-package to fix 1 Dependabot alert in pnpm-lock.yaml')
  await expect(page.locator('#upgrade-version')).toHaveText('Upgrade sample-package to version 2.80.0 or later. For example:')
  await expect.poll(() => page.locator('#opened').evaluate(element => element.firstChild?.textContent)).toBe('Opened ')
  await expect(time).toHaveAttribute('lang', 'en')
  await expect(time).toHaveAttribute('hour-cycle', 'h12')
  await expect(time).toHaveAttribute('prefix', 'on')
  await expect.poll(renderedTime).toBe('on Nov 30, 2026')
  await expect(time).toHaveAttribute('title', /November 30, 2026.*6:29.*AM/)
  await expect.poll(() => time.evaluate(element => element.textContent)).toBe('Nov 30, 2026')
  await expect(page.locator('#alert-link')).toHaveAttribute('href', ALERT_HREF)
  await expect(page.locator('#manifest-link')).toHaveAttribute('href', MANIFEST_HREF)
})

test('动态 CWE 元数据与代码行内安全警报译出简繁，代码和正文保持原文并可完整还原', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(CODE_SCANNING_URL, route =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: CODE_SCANNING_HTML })
  )
  await page.goto(CODE_SCANNING_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])
  await expect(page.locator('#alert-severity')).toHaveText('警告')
  await expect(page.locator('#alert-rule')).toHaveText('远程属性注入')
  await expect
    .poll(() => page.locator('#alert-message').evaluate(element => element.firstChild?.textContent))
    .toBe('要写入的属性名称取决于')
  await expect(page.locator('#alert-source-summary')).toHaveText('用户提供的值')
  await expect(page.locator('#alert-paths')).toHaveText('显示路径')

  await page.evaluate(weakness => {
    const fragment = document.querySelector('#weakness include-fragment')!
    const stack = document.createElement('div')
    stack.setAttribute('data-component', 'Stack')
    stack.innerHTML = `<h4 class="text-small"><a id="weakness-title" href="https://cwe.mitre.org/data/definitions/${weakness.id}.html" class="Link--inTextBlock Link Link--muted">${weakness.title}</a></h4><span id="weakness-description" data-view-component="true">${weakness.description}</span>`
    fragment.replaceWith(stack)
  }, CWE_829)
  await page.locator('#weakness > summary').click()
  await expect(page.locator('#weakness')).toHaveAttribute('open', '')
  await expect(page.locator('#weakness-title')).toHaveText('引入来自不可信控制域的功能')
  await expect(page.locator('#weakness-description')).toHaveText('产品从预期控制域之外的来源导入、加载或包含可执行功能（例如库）。')
  await expect(page.locator('#weakness-id')).toHaveText('CWE-829')
  await expect(page.locator('#weakness-title')).toHaveAttribute('href', 'https://cwe.mitre.org/data/definitions/829.html')

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#weakness-title')).toHaveText('引入來自不受信任控制範圍的功能')
  await expect(page.locator('#weakness-description')).toHaveText('產品從預期控制範圍之外的來源匯入、載入或包含可執行功能（例如函式庫）。')
  await expect(page.locator('#alert-severity')).toHaveText('警告')
  await expect(page.locator('#alert-rule')).toHaveText('遠端屬性注入')
  await expect
    .poll(() => page.locator('#alert-message').evaluate(element => element.firstChild?.textContent))
    .toBe('要寫入的屬性名稱取決於')
  await expect(page.locator('#alert-source-summary')).toHaveText('使用者提供的值')
  await expect(page.locator('#alert-paths')).toHaveText('顯示路徑')

  await page.evaluate(weakness => {
    document.querySelector('#weakness-id')!.textContent = `CWE-${weakness.id}`
    const title = document.querySelector('#weakness-title')!
    title.setAttribute('href', `https://cwe.mitre.org/data/definitions/${weakness.id}.html`)
    title.textContent = weakness.title
    document.querySelector('#weakness-description')!.textContent = weakness.description
  }, CWE_400)
  await expect(page.locator('#weakness-title')).toHaveText('未受控的資源耗用')
  await expect(page.locator('#weakness-description')).toHaveText('產品未妥善控制有限資源的配置與維護。')
  await expect(page.locator('#weakness-id')).toHaveText('CWE-400')
  await expect(page.locator('#weakness-title')).toHaveAttribute('href', 'https://cwe.mitre.org/data/definitions/400.html')
  await expect(page.locator('#outside-cwe')).toHaveText(CWE_829.title)
  await expect(page.locator('#source-code')).toHaveText('Warning')
  await expect(page.locator('#alert-source-code')).toHaveText('Source')
  await expect(page.locator('#user-body aside')).toHaveText('WarningRemote property injectionShow paths')
  await expect(page.locator('#user-body p')).toHaveText(CWE_829.description)

  await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
  await expect(page.locator('#weakness-title')).toHaveText(CWE_400.title)
  await expect(page.locator('#weakness-description')).toHaveText(CWE_400.description)
  await expect(page.locator('#weakness-id')).toHaveText('CWE-400')
  await expect(page.locator('#weakness-title')).toHaveAttribute('href', 'https://cwe.mitre.org/data/definitions/400.html')
  await expect(page.locator('#alert-severity')).toHaveText('Warning')
  await expect(page.locator('#alert-rule')).toHaveText('Remote property injection')
  await expect
    .poll(() => page.locator('#alert-message').evaluate(element => element.firstChild?.textContent))
    .toBe('A property name to write to depends on a ')
  await expect(page.locator('#alert-source-summary')).toHaveText('user-provided value')
  await expect(page.locator('#alert-paths')).toHaveText('Show paths')
  await expect(page.locator('#source-code')).toHaveText('Warning')
  await expect(page.locator('#alert-source-code')).toHaveText('Source')
  await expect(page.locator('#user-body aside')).toHaveText('WarningRemote property injectionShow paths')
  await expect(page.locator('#user-body p')).toHaveText(CWE_829.description)
})
