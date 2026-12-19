import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PULL = '/octo-org/hello-world/pull/65'
const PAGES: readonly PageKey[] = ['common', 'repository', 'pulls']

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    failing: '1 个检查失败',
    combined: '2 个检查失败、3 个成功',
    expand: '展开检查',
    collapse: '折叠检查',
    configurations: '未找到 4 个配置',
    oneConfiguration: '未找到 1 个配置',
    completed: '已成功完成',
    successful: '成功用时 32秒'
  },
  {
    name: '繁体',
    bundle: zhTW,
    failing: '1 項檢查失敗',
    combined: '2 項檢查失敗、3 項成功',
    expand: '展開檢查',
    collapse: '摺疊檢查',
    configurations: '找不到 4 個組態',
    oneConfiguration: '找不到 1 個組態',
    completed: '已成功完成',
    successful: '32 秒內成功'
  }
])('PR CodeQL 检查状态补充（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  it('迷你检查摘要省略 checks 后缀时保留计数和无障碍展开/折叠操作', () => {
    for (const [source, expected] of [
      ['1 failing', locale.failing],
      ['1 failing. Expand checks', `${locale.failing}。${locale.expand}`],
      ['1 failing. Collapse checks', `${locale.failing}。${locale.collapse}`],
      ['2 failing, 3 successful', locale.combined],
      ['2 failing, 3 successful. Expand checks', `${locale.combined}。${locale.expand}`]
    ]) {
      expect(matcher.translate(source!, PAGES)).toBe(expected)
      expect(matcher.translate(source!, ['common', 'repository', 'issues'])).toBeUndefined()
    }
    for (const source of ['failing', '1 flaky', '1 failing. Expand approvals', '1 failing. Expand checks extra']) {
      expect(matcher.translate(source, PAGES)).toBeUndefined()
    }
  })

  it('线上迷你状态按钮动态更新和停用时保留节点及最新原文，正文和检查名不变', () => {
    history.replaceState({}, '', PULL)
    document.body.innerHTML = `<main>
      <section data-testid="mini-status"><div class="MiniStatusLabelRow__test">
        <button id="summary" class="MiniStatusSummary__test" aria-expanded="false" aria-label="1 failing. Expand checks">1 failing</button>
      </div></section>
      <div data-listview-component="items-list"><div data-listview-item-title-container="true">
        <h4><a href="${PULL}/checks?check_run_id=123" data-action="view_check_details"><span id="custom-name">1 failing</span></a></h4>
      </div></div>
      <div class="markdown-body" id="body">1 failing</div><pre id="log">1 failing</pre>
    </main>`
    const summary = document.getElementById('summary')!
    const node = summary.firstChild
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
    expect(summary.textContent).toBe(locale.failing)
    expect(summary.getAttribute('aria-label')).toBe(`${locale.failing}。${locale.expand}`)
    summary.firstChild!.textContent = '2 failing, 3 successful'
    summary.setAttribute('aria-label', '2 failing, 3 successful. Collapse checks')
    summary.setAttribute('aria-expanded', 'true')
    translator.flush()
    expect(summary.textContent).toBe(locale.combined)
    expect(summary.getAttribute('aria-label')).toBe(`${locale.combined}。${locale.collapse}`)
    expect(summary.firstChild).toBe(node)
    for (const id of ['custom-name', 'body', 'log']) expect(document.getElementById(id)?.textContent).toBe('1 failing')
    translator.stop()
    expect(summary.textContent).toBe('2 failing, 3 successful')
    expect(summary.getAttribute('aria-label')).toBe('2 failing, 3 successful. Collapse checks')
    expect(summary.getAttribute('aria-expanded')).toBe('true')
    expect(summary.firstChild).toBe(node)
  })

  it('CodeQL 配置缺失计数和成功说明按真实节点边界翻译，保留状态、emoji 和相邻元素', () => {
    history.replaceState({}, '', PULL)
    document.body.innerHTML = `<main><ul data-listview-component="items-list"><li>
      <div data-listview-item-title-container="true">
        <h4><a href="${PULL}/checks?check_run_id=123" data-action="view_check_details"><span id="named-status">Completed successfully</span></a></h4>
        <span class="titleDescription__0NyLaH" id="missing"><span id="empty"></span> — 4 configurations not found</span>
        <span class="titleDescription__0NyLaH" id="completed"><span id="duration">Successful in 32s</span> — ✅ Completed successfully</span>
      </div>
    </li></ul>
    <p id="outside">— ✅ Completed successfully</p>
    <div class="markdown-body" id="user-description"><span></span> — 4 configurations not found</div>
    <pre class="titleDescription__0NyLaH" id="log-description">— ✅ Completed successfully</pre></main>`
    const missing = document.getElementById('missing')!
    const completed = document.getElementById('completed')!
    const empty = document.getElementById('empty')!
    const duration = document.getElementById('duration')!
    const sourceNode = missing.lastChild
    translator = createTranslator({ matcher, host: window })
    translator.start()
    expect(missing.textContent).toBe(` — ${locale.configurations}`)
    expect(completed.lastChild?.textContent).toBe(` — ✅ ${locale.completed}`)
    expect(duration.textContent).toBe(locale.successful)
    expect(document.getElementById('named-status')?.textContent).toBe('Completed successfully')
    expect(document.getElementById('outside')?.textContent).toBe('— ✅ Completed successfully')
    expect(document.getElementById('user-description')?.textContent).toBe(' — 4 configurations not found')
    expect(document.getElementById('log-description')?.textContent).toBe('— ✅ Completed successfully')
    missing.lastChild!.textContent = ' — 1 configuration not found'
    completed.lastChild!.textContent = ' — Completed successfully'
    translator.flush()
    expect(missing.textContent).toBe(` — ${locale.oneConfiguration}`)
    expect(completed.lastChild?.textContent).toBe(` — ${locale.completed}`)
    expect(missing.firstChild).toBe(empty)
    expect(missing.lastChild).toBe(sourceNode)
    expect(completed.firstChild).toBe(duration)
    translator.stop()
    expect(missing.textContent).toBe(' — 1 configuration not found')
    expect(completed.textContent).toBe('Successful in 32s — Completed successfully')
    expect(missing.firstChild).toBe(empty)
    expect(missing.lastChild).toBe(sourceNode)
    expect(completed.firstChild).toBe(duration)
  })
})
