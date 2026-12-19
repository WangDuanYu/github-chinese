import { expect, offlineTest as test } from './fixtures'

const REPOSITORY = 'https://github.com/octo-org/hello-world'
const PAGE_ONE_URL = REPOSITORY + '/security/dependabot?q=is%3Aclosed'
const PAGE_TWO_URL = REPOSITORY + '/security/dependabot?q=is%3Aclosed&page=2'

const HTML =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Dependabot fixture</title></head><body class="logged-in"><main id="items" data-listview-component="items-list"></main></body></html>'

function alertRow(index: number, datetime: string, date: string): string {
  return `<div data-listview-item><div data-component="Stack" class="text-small fgColor-muted wb-break-all prc-Stack-Stack-UQ9k6" data-gap="tight" data-direction="horizontal"><span>Closed <relative-time id="date-${index}" data-component="RelativeTime" datetime="${datetime}" time-zone="UTC">${date}</relative-time></span><a href="${REPOSITORY}/security/dependabot/${index}">Fixed</a><span>Detected in minimatch (npm)</span><a href="${REPOSITORY}/blob/main/package-lock.json">package-lock.json</a><span><span>Runtime</span><span>dependency</span></span><span><span>Severity</span><strong>moderate</strong></span></div></div>`
}

function paginatedHTML(page: number, nextPage?: number): string {
  const rows =
    page === 1
      ? [
          alertRow(101, '2026-10-01T08:00:00.000Z', 'Oct 1, 2026'),
          alertRow(102, '2026-10-02T08:00:00.000Z', 'Oct 2, 2026'),
          alertRow(103, '2026-10-03T08:00:00.000Z', 'Oct 3, 2026')
        ]
      : [
          alertRow(150, '2026-11-29T08:39:42.000Z', 'Nov 29, 2026'),
          alertRow(151, '2026-11-28T08:39:42.000Z', 'Nov 28, 2026'),
          alertRow(152, '2026-11-27T08:39:42.000Z', 'Nov 27, 2026')
        ]
  const next = nextPage
    ? `<a class="next_page" rel="next" href="${PAGE_ONE_URL}&page=${nextPage}">Next</a>`
    : '<span class="next_page disabled">Next</span>'
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Dependabot fixture</title></head><body class="logged-in"><main><div id="items" data-listview-component="items-list">${rows.join('')}</div><div class="paginate-container"><div class="pagination"><span class="previous_page disabled">Previous</span><em class="current" aria-current="page">${page}</em>${next}</div></div></main></body></html>`
}

const ROW =
  '<div data-listview-item><div data-component="Stack" class="text-small fgColor-muted wb-break-all prc-Stack-Stack-UQ9k6" data-gap="tight" data-direction="horizontal"><span>Closed <relative-time id="alert-date" data-component="RelativeTime" datetime="2026-11-29T08:39:42.000Z" time-zone="UTC">Nov 29, 2026</relative-time></span><a>Fixed</a><span>Detected in minimatch (npm)</span><a>package-lock.json</a></div></div>'

/** 注册 GitHub 的相对时间自定义元素，并用宿主 lang 渲染用户可见的 shadow DOM 日期。 */
function registerRelativeTimeElement(): void {
  class RelativeTimeElement extends HTMLElement {
    static get observedAttributes(): string[] {
      return ['lang', 'datetime', 'hour-cycle', 'prefix']
    }

    constructor() {
      super()
      this.attachShadow({ mode: 'open' })
    }

    private updating = false

    connectedCallback(): void {
      this.render()
    }

    attributeChangedCallback(name: string, previous: string | null, next: string | null): void {
      if (previous === next || !this.isConnected || this.updating) return
      // GitHub's element batches observed-attribute changes into a microtask.
      this.updating = true
      void Promise.resolve().then(() => {
        this.render()
        this.updating = false
      })
    }

    private render(): void {
      const time = Date.parse(this.getAttribute('datetime') ?? '')
      if (!Number.isFinite(time)) return
      const lang = this.closest('[lang]')?.getAttribute('lang') || 'en'
      const next = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(time)
      const previous = this.shadowRoot!.textContent || ''
      if (previous === next) return
      this.shadowRoot!.textContent = next
      this.dispatchEvent(new Event('relative-time-updated', { bubbles: true, composed: true }))
    }
  }

  customElements.define('relative-time', RelativeTimeElement)
}

test('Dependabot 第二页 Stack 行在懒加载并升级 relative-time 后仍本地化可见日期', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(`${REPOSITORY}/security/dependabot*`, route =>
    route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML })
  )
  await page.goto(PAGE_ONE_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])

  // 模拟 GitHub 分页：先发导航事件并更改地址，再把下一页的真实 Stack 行追加到列表。
  await page.evaluate(url => {
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState({}, '', url)
  }, PAGE_TWO_URL)
  await page.locator('#items').evaluate((items, row) => (items.innerHTML = row), ROW)
  const date = page.locator('#alert-date')
  await expect(date).toHaveAttribute('lang', 'zh-CN')
  await expect(date).toHaveText('2026年11月29日')
  await expect(page.locator('[data-component="Stack"]')).toHaveText('已关闭 2026年11月29日已修复检测于 minimatch (npm)package-lock.json')
  await page.evaluate(() => document.dispatchEvent(new Event('turbo:frame-render')))

  // 模拟 GitHub 延迟注册的相对时间组件，实际用户看到的是 shadow DOM 渲染的日期。
  await page.evaluate(registerRelativeTimeElement)

  await expect.poll(() => date.evaluate(element => element.shadowRoot?.textContent ?? '')).toBe('2026年11月29日')
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(date).toHaveAttribute('lang', 'zh-TW')
  await expect.poll(() => date.evaluate(element => element.shadowRoot?.textContent ?? '')).toBe('2026年11月29日')

  await extension.setSettings({ translateTime: false, updateCheck: false })
  await expect(date).not.toHaveAttribute('lang')
  await expect.poll(() => date.evaluate(element => element.shadowRoot?.textContent ?? '')).toBe('Nov 29, 2026')
})

test('启用自动加载时，接入的 Dependabot 第二页日期保持汉化', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', autoLoad: true, autoLoadScopes: ['other'], updateCheck: false })
  await page.route(REPOSITORY + '/security/dependabot*', route => {
    const pageNumber = new URL(route.request().url()).searchParams.get('page')
    return route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: paginatedHTML(pageNumber === '2' ? 2 : 1, pageNumber === '2' ? undefined : 2)
    })
  })
  await page.goto(PAGE_ONE_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])

  await expect(page.locator('#items [data-listview-item]')).toHaveCount(6)
  const dates = page.locator('#items [data-listview-item] relative-time')
  await expect(dates).toHaveCount(6)
  const pageTwoDates = page.locator('#date-150, #date-151, #date-152')
  await expect(pageTwoDates).toHaveCount(3)
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.getAttribute('lang'))))
    .toEqual(['zh-CN', 'zh-CN', 'zh-CN'])
  await expect(pageTwoDates.nth(0)).toHaveText('2026年11月29日')
  await expect(pageTwoDates.nth(1)).toHaveText('2026年11月28日')
  await expect(pageTwoDates.nth(2)).toHaveText('2026年11月27日')

  // GitHub may register relative-time only after the auto-loaded page has been connected.
  // The extension must localize its light-DOM fallback before upgrade, then the component
  // must render the same localized date in its visible shadow DOM.
  await page.evaluate(registerRelativeTimeElement)
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.shadowRoot?.textContent ?? '')))
    .toEqual(['2026年11月29日', '2026年11月28日', '2026年11月27日'])
})

test('自动加载第二页时 relative-time 已注册并升级，日期仍保持汉化', async ({ page, extension }) => {
  // GitHub registers this component while rendering page one; the extension should also handle
  // later DOMParser/adoptNode page items that upgrade immediately when connected.
  await page.addInitScript(registerRelativeTimeElement)
  await extension.setSettings({ language: 'zh-CN', autoLoad: true, autoLoadScopes: ['other'], updateCheck: false })
  await page.route(REPOSITORY + '/security/dependabot*', route => {
    const pageNumber = new URL(route.request().url()).searchParams.get('page')
    return route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: paginatedHTML(pageNumber === '2' ? 2 : 1, pageNumber === '2' ? undefined : 2)
    })
  })
  await page.goto(PAGE_ONE_URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])

  const pageOneDate = page.locator('#date-101')
  await expect(pageOneDate).toHaveAttribute('lang', 'zh-CN')
  await expect.poll(() => pageOneDate.evaluate(element => element.textContent)).toBe('Oct 1, 2026')
  await expect.poll(() => pageOneDate.evaluate(element => element.shadowRoot?.textContent ?? '')).toBe('2026年10月1日')

  await expect(page.locator('#items [data-listview-item]')).toHaveCount(6)
  const pageTwoDates = page.locator('#date-150, #date-151, #date-152')
  await expect(pageTwoDates).toHaveCount(3)
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.getAttribute('lang'))))
    .toEqual(['zh-CN', 'zh-CN', 'zh-CN'])
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.textContent)))
    .toEqual(['Nov 29, 2026', 'Nov 28, 2026', 'Nov 27, 2026'])
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.shadowRoot?.textContent ?? '')))
    .toEqual(['2026年11月29日', '2026年11月28日', '2026年11月27日'])

  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.getAttribute('lang'))))
    .toEqual(['zh-TW', 'zh-TW', 'zh-TW'])
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.shadowRoot?.textContent ?? '')))
    .toEqual(['2026年11月29日', '2026年11月28日', '2026年11月27日'])

  await extension.setSettings({ translateTime: false, updateCheck: false })
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.hasAttribute('lang'))))
    .toEqual([false, false, false])
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.shadowRoot?.textContent ?? '')))
    .toEqual(['Nov 29, 2026', 'Nov 28, 2026', 'Nov 27, 2026'])
  await expect
    .poll(() => pageTwoDates.evaluateAll(elements => elements.map(element => element.textContent)))
    .toEqual(['Nov 29, 2026', 'Nov 28, 2026', 'Nov 27, 2026'])
})
