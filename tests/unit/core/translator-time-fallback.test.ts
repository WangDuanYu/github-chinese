import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { TIME_UPDATED_EVENT } from '../../../src/core/time-text'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const PATH = '/octo-org/hello-world/security/dependabot'
const DATETIME = '2026-11-29T06:29:36.000Z'
const SOURCE = 'Nov 29, 2026'
const TRANSLATED = '2026年11月29日'

/** 新版 Dependabot 列表在 React Stack 的 span 内混排状态、相对时间、固定原因和元数据。 */
function dependabotListRow(source = SOURCE, datetime = DATETIME): string {
  return (
    '<div data-listview-item><div data-component="Stack" class="text-small fgColor-muted wb-break-all prc-Stack-Stack-UQ9k6" data-gap="tight" data-direction="horizontal"><span>Closed <relative-time data-component="RelativeTime" datetime="' +
    datetime +
    '" time-zone="UTC">' +
    source +
    '</relative-time></span><a>Fixed</a><span>Detected in minimatch (npm)</span><a>package-lock.json</a></div></div>'
  )
}

/** Dependabot 分页后的实际日期结构；组件脚本尚未升级时只有 light DOM 日期可见。 */
function date(source = SOURCE, datetime = DATETIME, tag = 'relative-time'): string {
  return `<${tag} id="alert-date" data-component="RelativeTime" datetime="${datetime}" time-zone="UTC" title="Nov 29, 2026, 06:29 UTC">${source}</${tag}>`
}

function row(source = SOURCE, datetime = DATETIME): string {
  return `<div class="Box-row"><div id="metadata" class="text-small color-fg-muted">#22 opened ${date(source, datetime)}</div></div>`
}

describe.each([
  { name: '简体', bundle: zhCN, lang: 'zh-CN', otherBundle: zhTW, otherLang: 'zh-TW', opened: '打开', at: '于', closed: '关闭', upgradeTag: 'local-time' },
  { name: '繁体', bundle: zhTW, lang: 'zh-TW', otherBundle: zhCN, otherLang: 'zh-CN', opened: '建立', at: '於', closed: '關閉', upgradeTag: 'time-ago' }
])('未升级原生时间的可见后备日期：$name', locale => {
  let translator: Translator | undefined
  const originalUrl = location.href

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(html: string, page = 2): Translator {
    history.replaceState({}, '', `${PATH}?page=${page}`)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, timeLang: locale.lang })
    translator.start()
    return translator
  }

  function time(): HTMLElement {
    return document.querySelector('#alert-date')!
  }

  it('第二页未升级时间元素的标准日期立即译出，停用后还原原文和原节点', () => {
    const t = start(row())
    const element = time()
    const node = element.firstChild
    expect(element.shadowRoot).toBeNull()
    expect(element.getAttribute('lang')).toBe(locale.lang)
    expect(element.textContent).toBe(TRANSLATED + locale.opened)
    expect(document.querySelector('#metadata')?.textContent).toBe(`#22 ${locale.at} ${TRANSLATED}${locale.opened}`)
    expect(element.getAttribute('datetime')).toBe(DATETIME)
    expect(element.getAttribute('title')).toBe('Nov 29, 2026, 06:29 UTC')
    t.stop()
    expect(element.textContent).toBe(SOURCE)
    expect(element.firstChild).toBe(node)
    expect(element.hasAttribute('lang')).toBe(false)
    expect(element.hasAttribute('hour-cycle')).toBe(false)
    expect(element.hasAttribute('prefix')).toBe(false)
  })

  it('只改查询参数的动态分页替换与追加日期均译出', () => {
    const t = start(`<main id="rows">${row()}</main>`, 1)
    const first = time()
    t.beginNavigation()
    history.pushState({}, '', `${PATH}?page=2`)
    t.checkLocation()
    document.querySelector('#rows')!.innerHTML = row('Nov 30, 2026', '2026-11-30T06:29:36.000Z')
    t.endNavigation()
    expect(time()).not.toBe(first)
    expect(time().textContent).toBe('2026年11月30日' + locale.opened)
    document
      .querySelector('#rows')!
      .insertAdjacentHTML('beforeend', date('Dec 1, 2026', '2026-12-01T06:29:36.000Z').replace('alert-date', 'added-date'))
    t.flush()
    expect(document.querySelector('#added-date')?.textContent).toBe('2026年12月1日')
    expect(document.querySelector('#added-date')?.getAttribute('lang')).toBe(locale.lang)
  })

  it('新版 Dependabot Stack 列表的分页插入日期与同排状态、修复原因和元数据正确处理', () => {
    const t = start('<main id="items" data-listview-component="items-list">' + dependabotListRow() + '</main>', 1)
    expect(document.querySelector('relative-time')?.textContent).toBe(TRANSLATED + locale.closed)

    t.beginNavigation()
    history.pushState({}, '', PATH + '?q=is%3Aclosed&page=2')
    t.checkLocation()
    document.querySelector('#items')!.innerHTML = dependabotListRow('Nov 30, 2026', '2026-11-30T08:39:42.000Z')
    t.endNavigation()

    expect(document.querySelector('relative-time')?.textContent).toBe('2026年11月30日' + locale.closed)
    const action = locale.at
    const fixed = locale.name === '简体' ? '已修复' : '已修正'
    const detected = locale.name === '简体' ? '检测于' : '偵測於'
    expect(document.querySelector('[data-component="Stack"]')?.textContent).toBe(
      action + ' 2026年11月30日' + locale.closed + fixed + detected + ' minimatch (npm)package-lock.json'
    )
    expect(document.querySelector('relative-time')?.getAttribute('datetime')).toBe('2026-11-30T08:39:42.000Z')
  })

  it('分页复用 Text、textContent 替换与简繁切换均按最新原文处理', () => {
    const t = start(row())
    const element = time()
    const node = element.firstChild as Text
    node.data = 'Nov 30, 2026'
    element.setAttribute('datetime', '2026-11-30T06:29:36.000Z')
    t.flush()
    expect(element.textContent).toBe('2026年11月30日' + locale.opened)
    expect(element.firstChild).toBe(node)
    element.textContent = 'Dec 1, 2026'
    element.setAttribute('datetime', '2026-12-01T06:29:36.000Z')
    t.flush()
    expect(element.textContent).toBe('2026年12月1日' + locale.opened)
    t.setLocale(createMatcher(locale.otherBundle), locale.otherLang)
    expect(element.getAttribute('lang')).toBe(locale.otherLang)
    expect(element.textContent).toBe('2026年12月1日' + (locale.otherLang === 'zh-CN' ? '打开' : '建立'))
    t.stop()
    expect(element.textContent).toBe('Dec 1, 2026')
  })

  it('时间本地化开关还原后备日期，再开启时重新译出', () => {
    const t = start(row())
    const element = time()
    t.setFeatures({ translateTime: false })
    expect(element.textContent).toBe(SOURCE)
    expect(element.hasAttribute('lang')).toBe(false)
    t.setFeatures({ translateTime: true })
    expect(element.textContent).toBe(TRANSLATED + locale.opened)
    expect(element.getAttribute('lang')).toBe(locale.lang)
  })

  it('自定义时间格式使用真实 datetime，复用日期和时区变化后同步重算', () => {
    const t = start(row())
    const element = time()
    t.setFeatures({ timeFormat: 'YYYY-MM-DD HH:mm' })
    expect(element.textContent).toBe('2026-11-29 06:29' + locale.opened)
    element.setAttribute('datetime', '2026-11-29T07:45:36.000Z')
    t.flush()
    expect(element.textContent).toBe('2026-11-29 07:45' + locale.opened)
    element.setAttribute('time-zone', 'Asia/Shanghai')
    t.flush()
    expect(element.textContent).toBe('2026-11-29 15:45' + locale.opened)
    t.setFeatures({ timeFormat: '' })
    expect(element.textContent).toBe(TRANSLATED + locale.opened)
    t.stop()
    expect(element.textContent).toBe(SOURCE)
    expect(element.getAttribute('datetime')).toBe('2026-11-29T07:45:36.000Z')
    expect(element.getAttribute('time-zone')).toBe('Asia/Shanghai')
  })

  it.each(['', 'YYYY-MM-DD'])('与 datetime 不相符的完整业务日期保持原文：格式 %s', timeFormat => {
    const t = start(date('Jan 1, 2000'))
    t.setFeatures({ timeFormat })
    expect(time().textContent).toBe('Jan 1, 2000')
    t.stop()
    expect(time().textContent).toBe('Jan 1, 2000')
  })

  it.each([
    ['UTC 日', SOURCE, '2026-11-29T23:30:00.000Z', '2026年11月29日'],
    ['浏览器本地日', 'Nov 30, 2026', '2026-11-29T23:30:00.000Z', '2026年11月30日']
  ])('跨时区日期允许对应真实时刻的 %s', (_name, source, datetime, translated) => {
    start(date(source, datetime))
    expect(time().textContent).toBe(translated)
  })

  it.each([
    ['自身时区', false, 'America/Los_Angeles', 'Nov 28, 2026', '2026-11-29T01:30:00.000Z', '2026年11月28日', '2026-11-28 17:30'],
    ['继承时区', true, 'Pacific/Kiritimati', 'Nov 30, 2026', '2026-11-29T10:30:00.000Z', '2026年11月30日', '2026-11-30 00:30']
  ])('后备日期与自定义格式都沿用 %s', (_name, inherited, timeZone, source, datetime, translated, formatted) => {
    const html = date(source, datetime).replace('time-zone="UTC"', inherited ? '' : `time-zone="${timeZone}"`)
    const t = start(inherited ? `<div time-zone="${timeZone}">${html}</div>` : html)
    expect(time().textContent).toBe(translated)
    t.setFeatures({ timeFormat: 'YYYY-MM-DD HH:mm' })
    expect(time().textContent).toBe(formatted)
    t.stop()
    expect(time().textContent).toBe(source)
  })

  it('无效的显式时区不能放行不相符的日期，也不阻断对应 UTC 日的日期', () => {
    const t = start(date('Jan 1, 2000').replace('time-zone="UTC"', 'time-zone="Not/AZone"'))
    expect(time().textContent).toBe('Jan 1, 2000')
    time().textContent = SOURCE
    t.flush()
    expect(time().textContent).toBe(TRANSLATED)
    t.setFeatures({ timeFormat: 'YYYY-MM-DD HH:mm' })
    expect(time().textContent).toBe('2026-11-29 14:29')
  })

  it('datetime 改为其他日期时还原后备原文，后备更新后再按新时刻翻译', () => {
    const t = start(date())
    t.setFeatures({ timeFormat: 'YYYY-MM-DD' })
    const element = time()
    element.setAttribute('datetime', '2026-11-30T06:29:36.000Z')
    t.flush()
    expect(element.textContent).toBe(SOURCE)
    element.textContent = 'Nov 30, 2026'
    t.flush()
    expect(element.textContent).toBe('2026-11-30')
    t.stop()
    expect(element.textContent).toBe('Nov 30, 2026')
  })

  it('React 注释拆开的日期保留每个原始节点，停用时逐段还原', () => {
    const source = 'Nov<!-- --> 29, 2026'
    const t = start(date(source))
    const element = time()
    const children = [...element.childNodes]
    expect(element.textContent).toBe(TRANSLATED)
    expect([...element.childNodes]).toEqual(children)
    t.stop()
    expect(element.innerHTML).toBe(source)
    expect([...element.childNodes]).toEqual(children)
  })

  it.each(['inline', 'brackets', 'hover'] as const)('注释拆开的日期在 %s 双语对照中保持时间单语', bilingualStyle => {
    const html = 'Nov<!-- --> 29, 2026'
    const t = start(date(html))
    const element = time()
    const children = [...element.childNodes]
    t.setFeatures({ bilingual: true, bilingualStyle })
    expect(element.textContent).toBe(TRANSLATED)
    element.dispatchEvent(new Event('pointerover', { bubbles: true }))
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')).toBeNull()
    t.setFeatures({ timeFormat: 'YYYY-MM-DD HH:mm' })
    expect(element.textContent).toBe('2026-11-29 06:29')
    element.dispatchEvent(new Event('pointerover', { bubbles: true }))
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')).toBeNull()
    expect([...element.childNodes]).toEqual(children)
    t.setFeatures({ bilingual: false })
    expect(element.textContent).toBe('2026-11-29 06:29')
    t.setFeatures({ timeFormat: '' })
    expect(element.textContent).toBe(TRANSLATED)
    t.setFeatures({ translateTime: false })
    expect(element.innerHTML).toBe(html)
    t.setFeatures({ translateTime: true })
    expect(element.textContent).toBe(TRANSLATED)
    t.stop()
    expect(element.innerHTML).toBe(html)
    expect([...element.childNodes]).toEqual(children)
  })

  it.each([
    ['.markdown-body', '<div class="markdown-body">', '</div>'],
    ['.comment-body', '<div class="comment-body">', '</div>'],
    ['pre', '<pre>', '</pre>'],
    ['code', '<code>', '</code>'],
    ['translate=no', '<div translate="no">', '</div>'],
    ['notranslate', '<div class="notranslate">', '</div>'],
    ['data-gcn-ignore', '<div data-gcn-ignore>', '</div>']
  ])('用户正文、代码与显式退出中的时间保持原文：%s', (_name, opening, closing) => {
    start(`${opening}${date()}${closing}`)
    expect(time().textContent).toBe(SOURCE)
    expect(time().hasAttribute('lang')).toBe(false)
  })

  describe.each([
    ['.markdown-body', '<div id="protected" class="markdown-body"></div>'],
    ['pre', '<pre id="protected"></pre>'],
    ['translate=no', '<div id="protected" translate="no"></div>']
  ])('已译时间搬入 %s', (_name, protectedHtml) => {
    it.each([false, true])('整体搬移时还原，搬回后重新翻译；包含包装：%s', wrapper => {
      const t = start(`<main id="open"><div id="wrapper">${date()}</div></main>${protectedHtml}`)
      const element = time()
      const moved = wrapper ? document.querySelector('#wrapper')! : element
      const originalParent = moved.parentElement!
      document.querySelector('#protected')!.append(moved)
      t.flush()
      expect(element.textContent).toBe(SOURCE)
      expect(element.hasAttribute('lang')).toBe(false)
      expect(element.hasAttribute('hour-cycle')).toBe(false)
      expect(element.hasAttribute('prefix')).toBe(false)
      expect(element.getAttribute('datetime')).toBe(DATETIME)
      originalParent.append(moved)
      t.flush()
      expect(element.textContent).toBe(TRANSLATED)
      expect(element.getAttribute('lang')).toBe(locale.lang)
    })
  })

  it('日期断连时先还原，之后插入保护区不残留译文，搬回界面后重新翻译', () => {
    const t = start(`<main id="open">${date()}</main><pre id="protected"></pre>`)
    const element = time()
    element.remove()
    t.flush()
    expect(element.textContent).toBe(SOURCE)
    expect(element.hasAttribute('lang')).toBe(false)
    document.querySelector('#protected')!.append(element)
    t.flush()
    expect(element.textContent).toBe(SOURCE)
    expect(element.hasAttribute('lang')).toBe(false)
    document.querySelector('#open')!.append(element)
    t.flush()
    expect(element.textContent).toBe(TRANSLATED)
  })

  it('停止时同时还原未处理断连的后备日期，并允许重新启动', () => {
    const t = start(`<main id="open">${date()}</main>`)
    const element = time()
    element.remove()
    t.stop()
    expect(element.textContent).toBe(SOURCE)
    expect(element.hasAttribute('lang')).toBe(false)
    document.querySelector('#open')!.append(element)
    t.start()
    expect(element.textContent).toBe(TRANSLATED)
  })

  it.each(['<div class="react-code-lines" id="lines"></div>', '<div translate="no" id="lines"></div>', '<pre id="lines"></pre>'])(
    '有已译日期时，大批新增保护区行仍不扫描每个根节点：%s',
    container => {
      const t = start(`${date()}${container}`)
      const lines = document.querySelector('#lines')!
      const rows = 50
      for (let i = 0; i < rows; i++) lines.insertAdjacentHTML('beforeend', '<div><span>Issues</span></div>')
      const searched = vi.spyOn(Element.prototype, 'querySelectorAll')
      const closest = vi.spyOn(Element.prototype, 'closest')
      try {
        t.flush()
        expect(searched).not.toHaveBeenCalled()
        expect(closest.mock.calls.length).toBeLessThan(rows)
        expect(lines.lastElementChild?.textContent).toBe('Issues')
      } finally {
        searched.mockRestore()
        closest.mockRestore()
      }
      expect(time().textContent).toBe(TRANSLATED)
    }
  )

  it.each([
    ['Warning', DATETIME],
    ['Upgrade sample-package to fix', DATETIME],
    ['Nov 31, 2026', DATETIME],
    ['Nov 29, 2026 nightly', DATETIME],
    [SOURCE, 'not a date'],
    [SOURCE, '']
  ])('不是有效日期后备内容时不翻译业务文字：%s / %s', (source, datetime) => {
    start(date(source, datetime))
    expect(time().textContent).toBe(source)
  })

  it('后备日期被替换为业务文字或附加子元素时不保留半译内容', () => {
    const t = start(date())
    const element = time()
    element.textContent = 'Warning'
    t.flush()
    expect(element.textContent).toBe('Warning')
    element.textContent = SOURCE
    t.flush()
    expect(element.textContent).toBe(TRANSLATED)
    const custom = document.createElement('span')
    custom.textContent = ' nightly'
    element.append(custom)
    t.flush()
    expect(element.textContent).toBe(`${SOURCE} nightly`)
    expect(element.lastElementChild).toBe(custom)
  })

  it('原生组件延迟升级后交还 shadow 渲染，并还原隐藏的后备原文', async () => {
    const tag = locale.upgradeTag
    const t = start(date(SOURCE, DATETIME, tag))
    const element = time()
    expect(element.textContent).toBe(TRANSLATED)
    expect(element.shadowRoot).toBeNull()
    class NativeTime extends HTMLElement {
      static observedAttributes = ['lang', 'datetime']

      constructor() {
        super()
        this.attachShadow({ mode: 'open' })
      }

      connectedCallback(): void {
        this.render()
      }

      attributeChangedCallback(): void {
        if (this.isConnected) this.render()
      }

      render(): void {
        this.shadowRoot!.textContent = new Intl.DateTimeFormat(this.getAttribute('lang') || 'en-US', {
          dateStyle: 'medium',
          timeZone: 'UTC'
        }).format(new Date(this.getAttribute('datetime')!))
        this.dispatchEvent(new Event(TIME_UPDATED_EVENT, { bubbles: true, composed: true }))
      }
    }
    customElements.define(tag, NativeTime)
    await settle()
    t.flush()
    expect(element.shadowRoot?.textContent).toBe(TRANSLATED)
    expect(element.textContent).toBe(SOURCE)
    t.setFeatures({ translateTime: false })
    await settle()
    expect(element.shadowRoot?.textContent).toBe(SOURCE)
    expect(element.textContent).toBe(SOURCE)
  })
})
