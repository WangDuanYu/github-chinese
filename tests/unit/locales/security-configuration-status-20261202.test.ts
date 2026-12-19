import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ALERT_PATH = '/octo-org/hello-world/security/code-scanning/11'
const MITIGATED = 'mitigated'
const DELETED = 'configuration was deleted in branch'
const SAVED = 'Changes to code scanning configurations saved. This might take a while to propagate.'
const element = (id: string): HTMLElement => document.getElementById(id)!

/** 原生配置删除时间线：配置和分支名称分别位于截断控件及 branch-name 中。 */
function deletionTimeline(): string {
  return (
    '<div class="code-scanning-timeline"><div class="TimelineItem"><div class="TimelineItem-body"><div>' +
    '<span class="text-bold" id="deletion">Closed as <span class="Truncate"><span class="Truncate-text" id="configuration">security-generic</span></span> ' +
    DELETED +
    ' <span class="branch-name text-bold" id="branch">main</span></span>' +
    '</div></div></div></div>'
  )
}

function mitigationTimeline(label: string): string {
  return (
    '<div class="code-scanning-timeline"><div class="TimelineItem"><div class="TimelineItem-body">' +
    '<span id="event"><a href="/octocat">octocat</a> closed this as ' +
    label +
    '</span></div></div></div>'
  )
}

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    mitigated: '已缓解',
    deleted: '配置已删除于分支',
    saved: '代码扫描配置更改已保存，可能需要一段时间才会生效。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    mitigated: '已緩解',
    deleted: '設定已刪除於分支',
    saved: '程式碼掃描設定變更已儲存，可能需要一些時間才會生效。'
  }
])('代码扫描配置状态（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function activate(path = ALERT_PATH): Translator {
    history.replaceState({}, '', path)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  function start(html: string, path = ALERT_PATH): Translator {
    document.body.innerHTML = html
    return activate(path)
  }

  it('在安全页面匹配三条原文，保持普通状态和动态名称分离', () => {
    const matcher = createMatcher(locale.bundle)
    expect(matcher.translate(MITIGATED, ['security'])).toBe(locale.mitigated)
    expect(matcher.translate(DELETED, ['security'])).toBe(locale.deleted)
    expect(matcher.translate(SAVED, ['security'])).toBe(locale.saved)
    expect(matcher.translateRaw(` ${DELETED} `, ['security'])).toBe(` ${locale.deleted} `)
  })

  it('译出原生配置删除说明，保持配置、分支、节点及样式，停用恢复原始结构', () => {
    document.body.innerHTML = deletionTimeline()
    const original = document.body.innerHTML
    const nodes = [...document.querySelectorAll('*')]
    const configuration = element('configuration')
    const branch = element('branch')
    const t = activate()
    expect(element('deletion').textContent).toContain(`security-generic ${locale.deleted} main`)
    expect(configuration.textContent).toBe('security-generic')
    expect(branch.textContent).toBe('main')
    expect(branch.className).toBe('branch-name text-bold')
    expect([...document.querySelectorAll('*')]).toEqual(nodes)
    expect(element('configuration')).toBe(configuration)
    expect(element('branch')).toBe(branch)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each([
    '<span id="reason" class="branch-name text-bold">mitigated</span>',
    '<code id="reason">mitigated</code>',
    '<code id="reason"><span>mitigated</span></code>'
  ])('只放行原生关闭原因位置的受保护状态节点：%s', label => {
    document.body.innerHTML = mitigationTimeline(label)
    const original = document.body.innerHTML
    const reason = element('reason')
    const text = reason.firstChild
    const t = activate()
    expect(reason.textContent).toBe(locale.mitigated)
    expect(reason.firstChild).toBe(text)
    expect(element('reason')).toBe(reason)
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each(['status', 'alert'])('异步出现的保存提示 role=%s 正常翻译，停用可恢复', role => {
    const t = start('<main></main>')
    const toast = document.createElement('div')
    toast.setAttribute('role', role)
    toast.textContent = SAVED
    document.querySelector('main')!.append(toast)
    const text = toast.firstChild
    t.flush()
    expect(toast.textContent).toBe(locale.saved)
    expect(toast.firstChild).toBe(text)
    expect(toast.getAttribute('role')).toBe(role)
    t.stop()
    expect(toast.textContent).toBe(SAVED)
  })

  it('异步插入关闭状态及配置删除时间线后重译', () => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML =
      mitigationTimeline('<span id="reason" class="branch-name text-bold">mitigated</span>') + deletionTimeline()
    t.flush()
    expect(element('reason').textContent).toBe(locale.mitigated)
    expect(element('deletion').textContent).toContain(locale.deleted)
    expect(element('branch').textContent).toBe('main')
  })

  it('状态原文更新时重新识别关闭原因，停用恢复最新原文', () => {
    const t = start(mitigationTimeline('<span id="reason" class="branch-name text-bold">false positive</span>'))
    const text = element('reason').firstChild!
    text.textContent = MITIGATED
    t.flush()
    expect(element('reason').textContent).toBe(locale.mitigated)
    expect(element('reason').firstChild).toBe(text)
    t.stop()
    expect(text.textContent).toBe(MITIGATED)
  })

  it('保留同名动态分支及分支链接，关闭前缀也不能使链接被误译', () => {
    start(
      '<div class="code-scanning-timeline"><div class="TimelineItem"><div class="TimelineItem-body">' +
        '<p>on branch <span class="branch-name text-bold" id="named-branch">mitigated</span></p>' +
        '<p>on branch <a class="branch-name" href="/octo-org/hello-world/tree/mitigated" id="branch-link">mitigated</a></p>' +
        '<p>closed this as <a href="/octo-org/hello-world/tree/mitigated"><span class="branch-name" id="nested-branch">mitigated</span></a></p>' +
        '<p>closed this as <code id="code-link"><a href="/octo-org/hello-world/tree/mitigated">mitigated</a></code></p>' +
        '<span class="branch-name" id="bare-branch">mitigated</span>' +
        '</div></div></div>'
    )
    for (const id of ['named-branch', 'branch-link', 'nested-branch', 'code-link', 'bare-branch']) {
      expect(element(id).textContent).toBe(MITIGATED)
    }
    expect(element('branch-link').getAttribute('href')).toBe('/octo-org/hello-world/tree/mitigated')
  })

  it('用户 Markdown、正文代码和代码块中的相同内容不翻译', () => {
    const source = `${MITIGATED} / ${DELETED} / ${SAVED}`
    start(
      `<div class="markdown-body"><p id="body">${source}</p><p>closed this as <code id="body-code">mitigated</code></p></div>` +
        `<pre><code id="code-block">${source}</code></pre>` +
        `<code id="bare-code">${MITIGATED}</code>`
    )
    expect(element('body').textContent).toBe(source)
    expect(element('code-block').textContent).toBe(source)
    expect(element('body-code').textContent).toBe(MITIGATED)
    expect(element('bare-code').textContent).toBe(MITIGATED)
  })

  it.each(['translate="no"', 'class="notranslate"', 'data-gcn-ignore', 'contenteditable="true"'])(
    '%s 退出区域内保留原生关闭原因和保存提示',
    marker => {
      start(
        `<section ${marker}>` +
          mitigationTimeline('<span id="reason" class="branch-name text-bold">mitigated</span>') +
          deletionTimeline() +
          `<div role="status" id="toast">${SAVED}</div></section>`
      )
      expect(element('reason').textContent).toBe(MITIGATED)
      expect(element('deletion').textContent).toContain(DELETED)
      expect(element('toast').textContent).toBe(SAVED)
    }
  )

  it('非安全页面不应用这些安全状态规则或受保护节点豁免', () => {
    start(
      mitigationTimeline('<span id="reason" class="branch-name text-bold">mitigated</span>') +
        `<span id="plain">${MITIGATED}</span><span id="deleted">${DELETED}</span>`,
      '/octo-org/hello-world/issues/11'
    )
    expect(element('reason').textContent).toBe(MITIGATED)
    expect(element('plain').textContent).toBe(MITIGATED)
    expect(element('deleted').textContent).toBe(DELETED)
  })
})
