import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ROUTE = '/octo-org/hello-world/security/code-scanning/12'
const TITLES = [
  ['DOM text reinterpreted as HTML', 'DOM 文本被重新解释为 HTML', 'DOM 文字被重新解譯為 HTML'],
  ['CWE-23 - Relative Path Traversal', 'CWE-23 - 相对路径遍历', 'CWE-23 - 相對路徑周遊'],
  ['CWE-770 - Allocation of Resources Without Limits or Throttling', 'CWE-770 - 资源分配未设限或未限流', 'CWE-770 - 資源配置未設限或未節流']
] as const
const REPORTS = [
  {
    source:
      'Folder downloads copy repository-controlled file paths directly into ZIP entry names. Git permits backslashes in filenames, so a repository can contain a name such as ....\\target that becomes a parent-directory path when interpreted by Windows ZIP extractors. Extracting the generated archive with an affected extractor can overwrite files outside the chosen destination.',
    cn: '文件夹下载会将存储库控制的文件路径直接用作 ZIP 条目名称。',
    tw: '資料夾下載會將儲存庫控制的檔案路徑直接用作 ZIP 項目名稱。',
    preserved: '....\\target'
  },
  {
    source:
      "The folder downloader reads each entire response into memory before checking the 500 MB total limit. A repository containing a very large Git LFS file can therefore exhaust the browser's memory when a user downloads its folder, and multiple files are fetched concurrently.",
    cn: '文件夹下载器在检查 500 MB 总量限制之前，会先将每个响应完整读入内存。',
    tw: '資料夾下載器在檢查 500 MB 總量限制之前，會先將每個回應完整讀入記憶體。',
    preserved: '500 MB'
  }
] as const
const DOM_TAIL = 'is reinterpreted as HTML without escaping meta-characters.'

function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = ''): HTMLElementTagNameMap[K] {
  const result = document.createElement(tag)
  result.textContent = text
  return result
}

function heading(title: string): HTMLSpanElement {
  const partial = document.createElement('react-partial')
  partial.setAttribute('partial-name', 'code-scanning-alert-show-header')
  const h1 = node('h1')
  h1.className = 'text-wrap-balance'
  const name = node('span', title)
  h1.append(name, node('span', '#12'))
  partial.append(h1)
  document.body.append(partial)
  return name
}

function message(source = ''): { container: HTMLDivElement; text: HTMLDivElement } {
  const container = node('div')
  container.className = 'js-file-line-container'
  const sourceCode = node('pre', 'DOM text on branch ....\\target')
  const aside = node('aside')
  aside.className = 'code-scanning-alert-warning-message'
  const text = node('div', source)
  text.className = 'cs-message code-scanning-font-size-inherit'
  aside.append(text)
  container.append(sourceCode, aside)
  return { container, text }
}

function domMessage(): { container: HTMLDivElement; text: HTMLDivElement; summary: HTMLElement; tail: Text; code: HTMLElement } {
  const diagnostic = message()
  const details = node('details')
  const summary = node('summary', 'DOM text')
  summary.className = 'code-scanning-related-location-summary'
  const loading = node('div')
  loading.hidden = true
  const code = node('pre', 'DOM text <script>')
  loading.append(code)
  details.append(summary, loading)
  const tail = document.createTextNode(' ' + DOM_TAIL)
  diagnostic.text.append(details, tail)
  return { ...diagnostic, summary, tail, code }
}

function allNodes(root: Node): Node[] {
  const result = [root]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL)
  for (let next = walker.nextNode(); next; next = walker.nextNode()) result.push(next)
  return result
}

describe.each([
  { name: '简体', bundle: zhCN, titleIndex: 1, reportKey: 'cn', dom: 'DOM 文本', tail: '在未转义元字符的情况下被重新解释为 HTML。' },
  { name: '繁体', bundle: zhTW, titleIndex: 2, reportKey: 'tw', dom: 'DOM 文字', tail: '在未逸出中繼字元的情況下被重新解譯為 HTML。' }
] as const)('扫描诊断补遗（$name）', locale => {
  let translator: Translator | undefined
  let originalTitle: string

  beforeEach(() => {
    originalTitle = document.title
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = originalTitle
    history.replaceState({}, '', '/')
  })

  function start(path = ROUTE): Translator {
    history.replaceState({}, '', path)
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
    return translator
  }

  it.each(TITLES)('详情标题、浏览器标题按完整已知诊断匹配：%s', (source, cn, tw) => {
    const expected = locale.titleIndex === 1 ? cn : tw
    const title = heading(source)
    const original = source + ' · Code scanning alert #12 · octo-org/hello-world'
    document.title = original
    const titleNode = title.firstChild
    const engine = start()
    expect(title.textContent).toBe(expected)
    expect(title.firstChild).toBe(titleNode)
    expect(document.title.startsWith(expected + ' · ')).toBe(true)
    expect(document.title).toContain('octo-org/hello-world')
    engine.stop()
    expect(title.textContent).toBe(source)
    expect(document.title).toBe(original)
  })

  it('列表标题只完整匹配已知名称，动态复用成未知结果后保留原文', () => {
    const list = node('div')
    list.setAttribute('data-listview-component', 'items-list')
    const titles = TITLES.map(([source]) => {
      const item = node('div')
      item.setAttribute('data-listview-item-title-container', '')
      const title = node('h4', source)
      item.append(title)
      list.append(item)
      return title
    })
    document.body.append(list)
    const engine = start('/octo-org/hello-world/security/code-scanning')
    expect(titles.map(title => title.textContent)).toEqual(TITLES.map(title => title[locale.titleIndex]))
    titles[0]!.textContent = 'Custom scanner result: DOM text reinterpreted as HTML'
    engine.flush()
    expect(titles[0]!.textContent).toBe('Custom scanner result: DOM text reinterpreted as HTML')
    engine.stop()
    expect(titles[1]!.textContent).toBe(TITLES[1][0])
  })

  it('相关位置折叠器中的 DOM 文本及诊断尾句翻译，不改节点或隐藏代码', () => {
    const diagnostic = domMessage()
    document.body.append(diagnostic.container)
    const nodes = allNodes(diagnostic.container)
    const engine = start()
    expect(diagnostic.summary.textContent).toBe(locale.dom)
    expect(diagnostic.tail.data.trim()).toBe(locale.tail)
    expect(diagnostic.code.textContent).toBe('DOM text <script>')
    expect(allNodes(diagnostic.container)).toEqual(nodes)
    engine.stop()
    expect(diagnostic.summary.textContent).toBe('DOM text')
    expect(diagnostic.tail.data).toBe(' ' + DOM_TAIL)
    expect(allNodes(diagnostic.container)).toEqual(nodes)
  })

  it.each(REPORTS)('诊断报告准确匹配并保留路径或容量：$preserved', report => {
    const diagnostic = message(report.source)
    document.body.append(diagnostic.container)
    const textNode = diagnostic.text.firstChild
    const engine = start()
    expect(diagnostic.text.textContent?.startsWith(report[locale.reportKey])).toBe(true)
    expect(diagnostic.text.textContent).toContain(report.preserved)
    expect(diagnostic.text.firstChild).toBe(textNode)
    expect(diagnostic.container.querySelector('pre')?.textContent).toBe('DOM text on branch ....\\target')
    engine.stop()
    expect(diagnostic.text.textContent).toBe(report.source)
  })

  it('异步插入与同一文本节点重用可翻译，未知报告保持原文', () => {
    const engine = start()
    const diagnostic = message(REPORTS[0].source)
    document.body.append(diagnostic.container)
    engine.flush()
    expect(diagnostic.text.textContent?.startsWith(REPORTS[0][locale.reportKey])).toBe(true)
    const text = diagnostic.text.firstChild as Text
    text.data = REPORTS[1].source
    engine.flush()
    expect(diagnostic.text.textContent?.startsWith(REPORTS[1][locale.reportKey])).toBe(true)
    text.data = REPORTS[1].source + ' Additional custom context.'
    engine.flush()
    expect(diagnostic.text.textContent).toBe(REPORTS[1].source + ' Additional custom context.')
  })

  it('正文、评论、代码和显式忽略区域的同形诊断均保持原文，普通段落不套用区域词条', () => {
    const fragments = [REPORTS[0].source, REPORTS[1].source, 'DOM text', DOM_TAIL]
    const protectedRoots = ['markdown-body', 'comment-body', 'translate-no', 'pre', 'code'] as const
    const protectedTexts: HTMLElement[] = []
    for (const kind of protectedRoots) {
      const root = node(kind === 'pre' || kind === 'code' ? kind : 'div')
      if (kind === 'translate-no') root.setAttribute('translate', 'no')
      else if (kind !== 'pre' && kind !== 'code') root.className = kind
      for (const source of fragments) {
        const diagnostic = message(source)
        root.append(diagnostic.container)
        protectedTexts.push(diagnostic.text)
      }
      document.body.append(root)
    }
    const plain = fragments.map(source => node('p', source))
    document.body.append(...plain)
    const before = [...protectedTexts, ...plain].map(element => element.textContent)
    start()
    expect([...protectedTexts, ...plain].map(element => element.textContent)).toEqual(before)
  })

  it('在议题页复制诊断结构也不翻译扫描专用报告', () => {
    const diagnostic = message(REPORTS[0].source)
    document.body.append(diagnostic.container)
    start('/octo-org/hello-world/issues/1')
    expect(diagnostic.text.textContent).toBe(REPORTS[0].source)
  })

  it('简繁及双语切换基于英文原文重译，停用后恢复源节点', () => {
    const diagnostic = domMessage()
    const report = message(REPORTS[0].source)
    document.body.append(diagnostic.container, report.container)
    const nodes = allNodes(document.body)
    const engine = start()
    engine.setLocale(createMatcher(zhTW), 'zh-TW')
    expect(diagnostic.summary.textContent).toBe('DOM 文字')
    expect(report.text.textContent?.startsWith(REPORTS[0].tw)).toBe(true)
    engine.setLocale(createMatcher(zhCN), 'zh-CN')
    expect(diagnostic.summary.textContent).toBe('DOM 文本')
    expect(report.text.textContent?.startsWith(REPORTS[0].cn)).toBe(true)
    engine.setFeatures({ bilingual: true, bilingualStyle: 'brackets' })
    expect(diagnostic.summary.textContent).toBe('DOM 文本')
    diagnostic.summary.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }))
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent).toBe(
      'DOM text'
    )
    report.text.dispatchEvent(new MouseEvent('pointerover', { bubbles: true }))
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent).toBe(
      REPORTS[0].source
    )
    expect(allNodes(document.body)).toEqual(nodes)
    engine.setFeatures({ bilingual: false })
    expect(diagnostic.summary.textContent).toBe('DOM 文本')
    engine.stop()
    expect(diagnostic.summary.textContent).toBe('DOM text')
    expect(report.text.textContent).toBe(REPORTS[0].source)
    expect(allNodes(document.body)).toEqual(nodes)
  })
})
