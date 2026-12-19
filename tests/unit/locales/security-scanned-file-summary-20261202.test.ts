import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const SECURITY_PATH = '/octo-org/hello-world/security/code-scanning'
const STATUS_PATH = `${SECURITY_PATH}/tools/CodeQL/status`
const NEWLINE = String.fromCharCode(10)
const summary = (tool = 'AI Scan'): string => `No summary of scanned files reported by ${tool}`
const count = '1.01k/1.01k files scanned'
const language = 'Vue.js component'

/** 工具状态页原生扫描摘要列表项及 CodeQL 语言统计行。 */
function scannedFiles(): string {
  return (
    `<ul><li id=summary data-view-component="true" class="Box-row"> ${summary()}${NEWLINE}</li></ul>` +
    `<div><span id=language class="text-bold">${language}</span>` +
    `<span id=count class="col-5 d-table-cell color-fg-subtle">${count}</span></div>`
  )
}

const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    summary: (tool: string) => `${tool} 未报告已扫描文件的摘要`,
    scanned: (amount: string) => `已扫描 ${amount} 个文件`,
    language: 'Vue.js 组件'
  },
  {
    name: '繁体',
    bundle: zhTW,
    summary: (tool: string) => `${tool} 未回報已掃描檔案的摘要`,
    scanned: (amount: string) => `已掃描 ${amount} 個檔案`,
    language: 'Vue.js 元件'
  }
])('扫描工具文件摘要（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function activate(path = STATUS_PATH): Translator {
    history.replaceState({}, '', path)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  function start(html: string, path = STATUS_PATH): Translator {
    document.body.innerHTML = html
    return activate(path)
  }

  it.each([STATUS_PATH, `${SECURITY_PATH}/tools/AI%20Scan/status`])(
    '%s 初次译出完整统计和工具摘要，保留数量、节点及属性，停用后完整恢复',
    path => {
      document.body.innerHTML = scannedFiles()
      const original = document.body.innerHTML
      const nodes = [...document.querySelectorAll('*')]
      const summaryText = element('summary').firstChild
      const countText = element('count').firstChild
      const t = activate(path)
      expect(element('summary').textContent).toBe(` ${locale.summary('AI Scan')}${NEWLINE}`)
      expect(element('language').textContent).toBe(locale.language)
      expect(element('count').textContent).toBe(locale.scanned('1.01k/1.01k'))
      expect(element('summary').firstChild).toBe(summaryText)
      expect(element('count').firstChild).toBe(countText)
      expect([...document.querySelectorAll('*')]).toEqual(nodes)
      expect(element('summary').getAttribute('data-view-component')).toBe('true')
      expect(element('count').className).toBe('col-5 d-table-cell color-fg-subtle')
      t.stop()
      expect(document.body.innerHTML).toBe(original)
    }
  )

  it('扫描结果异步插入后译出完整语言行和未报告摘要', () => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML = scannedFiles()
    const row = element('count')
    t.flush()
    expect(element('summary').textContent!.trim()).toBe(locale.summary('AI Scan'))
    expect(element('language').textContent).toBe(locale.language)
    expect(row.textContent).toBe(locale.scanned('1.01k/1.01k'))
    expect(element('count')).toBe(row)
  })

  it('工具与缩写数量动态更新后重译，停用恢复最新原文且不翻译工具名称', () => {
    const t = start(scannedFiles())
    const summaryText = element('summary').firstChild!
    const countText = element('count').firstChild!
    for (const tool of ['CodeQL', 'Settings', 'Custom Scanner v2']) {
      summaryText.textContent = summary(tool)
      countText.textContent = '9.5k/12k files scanned'
      t.flush()
      expect(summaryText.textContent).toBe(locale.summary(tool))
      expect(countText.textContent).toBe(locale.scanned('9.5k/12k'))
    }
    t.stop()
    expect(summaryText.textContent).toBe(summary('Custom Scanner v2'))
    expect(countText.textContent).toBe('9.5k/12k files scanned')
    expect(element('language').textContent).toBe(language)
  })

  it('相同文字出现在用户标题、Markdown 正文及代码中保持原文', () => {
    const text = `${summary()} / ${count} / ${language}`
    start(
      `<h1 id=title class="markdown-title">${text}</h1>` +
        `<div id=body class="markdown-body"><p>${text}</p></div>` +
        `<pre id=code><code>${text}</code></pre>` +
        scannedFiles()
    )
    for (const id of ['title', 'body', 'code']) expect(element(id).textContent).toBe(text)
    expect(element('summary').textContent!.trim()).toBe(locale.summary('AI Scan'))
    expect(element('count').textContent).toBe(locale.scanned('1.01k/1.01k'))
  })

  it.each(['translate="no"', 'class="notranslate"', 'data-gcn-ignore', 'contenteditable="true"'])(
    '%s 退出区域保留相同原生统计文案',
    marker => {
      start(`<section ${marker}>${scannedFiles()}</section>`)
      expect(element('summary').textContent!.trim()).toBe(summary())
      expect(element('language').textContent).toBe(language)
      expect(element('count').textContent).toBe(count)
    }
  )

  it('非安全页面的相同文字不因扫描状态规则而被翻译', () => {
    start(scannedFiles(), '/octo-org/hello-world/issues/31')
    expect(element('summary').textContent!.trim()).toBe(summary())
    expect(element('language').textContent).toBe(language)
    expect(element('count').textContent).toBe(count)
  })
})
