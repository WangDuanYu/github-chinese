// @vitest-environment-options { "url": "https://github.com/octo-org/hello-world/security/dependabot?q=is%3Aclosed" }
import { afterEach, expect, it, vi } from 'vitest'
import { createAutoLoader, type AutoLoader } from '../../../src/core/auto-load'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'

const REPOSITORY = 'https://github.com/octo-org/hello-world'
const PAGE_ONE_URL = `${REPOSITORY}/security/dependabot?q=is%3Aclosed`
const PAGE_TWO_URL = `${PAGE_ONE_URL}&after=cursor-page-two`

/** Mirrors the live Dependabot nested Stack rows and cursor-based Primer pagination. */
function page(rows: readonly number[], next?: string, includeDateTime = true): string {
  const items = rows
    .map(
      id =>
        `<li data-component="Stack" class="AlertListRow__Ks3xh0 prc-Stack-Stack-UQ9k6" data-gap="cozy"><div data-component="Stack" class="flex-1 prc-Stack-Stack-UQ9k6"><a href="${REPOSITORY}/security/dependabot/${id}">Alert ${id}</a><div data-component="Stack"><ul data-component="LabelGroup"><li><a data-component="Label">high</a></li></ul><div data-component="Stack" class="text-small fgColor-muted wb-break-all prc-Stack-Stack-UQ9k6"><span><span>Closed <relative-time data-component="RelativeTime"${includeDateTime ? ' datetime="2026-11-29T00:00:00.000Z" title="Nov 29, 2026"' : ''}>Nov 29, 2026</relative-time></span></span><span><a data-component="Link">Fixed</a></span><span>Detected in minimatch (npm)</span><span>pnpm-lock.yaml</span></div></div></div></li>`
    )
    .join('')
  const link = next
    ? `<a data-component="Pagination.NextPage" rel="next" href="${next}" aria-label="Next Page">Next</a>`
    : '<span data-component="Pagination.NextPage" aria-disabled="true">Next</span>'
  return `<main><ul id="alerts" class="list-style-none">${items}</ul><nav data-component="Pagination"><div>${link}</div></nav></main>`
}

/** Models GitHub's relative-time fallback: without datetime, updates preserve the existing shadow text. */
class TestRelativeTime extends HTMLElement {
  static observedAttributes = ['lang', 'datetime']

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  connectedCallback(): void {
    this.render()
  }

  attributeChangedCallback(): void {
    if (this.isConnected) void Promise.resolve().then(() => this.render())
  }

  private render(): void {
    const previous = this.shadowRoot!.textContent || this.textContent || ''
    if (!this.hasAttribute('datetime')) {
      this.shadowRoot!.textContent = previous
      return
    }
    const language = this.getAttribute('lang') || this.closest('[lang]')?.getAttribute('lang') || 'en'
    this.shadowRoot!.textContent = language === 'zh-CN' ? '6小时前' : '6 hours ago'
    this.setAttribute('title', language === 'zh-CN' ? '2026年11月29日' : 'Nov 29, 2026')
  }
}

if (!customElements.get('relative-time')) customElements.define('relative-time', TestRelativeTime)

let translator: Translator | undefined
let loader: AutoLoader | undefined

afterEach(() => {
  loader?.stop()
  translator?.stop()
  loader = undefined
  translator = undefined
  document.body.replaceChildren()
  history.replaceState(null, '', PAGE_ONE_URL)
  vi.restoreAllMocks()
})

it('auto-loads cursor-paginated Dependabot Stack rows and localizes upgraded relative-time shadow text', async () => {
  history.replaceState(null, '', PAGE_ONE_URL)
  document.body.innerHTML = page(
    Array.from({ length: 25 }, (_, index) => 100 + index),
    '?q=is%3Aclosed&after=cursor-page-two'
  )

  translator = createTranslator({ matcher: createMatcher(zhCN), host: window, timeLang: 'zh-CN' })
  translator.start()

  const fetchPage = vi.fn(async (url: string) => {
    expect(url).toBe(PAGE_TWO_URL)
    return page([150], undefined, false)
  })
  let nearPagination: (() => void) | undefined
  loader = createAutoLoader(document, {
    active: () => true,
    fetchPage,
    preparePageItems: nodes => translator?.prepareDetachedTimes(nodes),
    watch: (_element, onNear) => {
      nearPagination = onNear
      return () => {
        nearPagination = undefined
      }
    }
  })

  expect(nearPagination).toBeDefined()
  nearPagination!()
  await vi.waitFor(() => expect(document.querySelectorAll('#alerts > li[data-component="Stack"]')).toHaveLength(26))
  await vi.waitFor(() =>
    expect(document.querySelector('#alerts > li[data-component="Stack"]:last-of-type relative-time')?.getAttribute('lang')).toBe('zh-CN')
  )

  const addedDate = document.querySelector('#alerts > li[data-component="Stack"]:last-of-type relative-time') as TestRelativeTime
  expect(fetchPage).toHaveBeenCalledExactlyOnceWith(PAGE_TWO_URL)
  expect(addedDate.shadowRoot?.textContent).toBe('2026年11月29日关闭')
})
