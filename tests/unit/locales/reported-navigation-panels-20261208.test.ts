import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher, normalizeText } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    queued: '已排队',
    queuedCount: (count: string) => `${count} 个已排队`,
    empty: '没有排队等待合并的拉取请求。',
    targeting: '目标分支为',
    pulls: '个拉取请求',
    blocked: '被已关闭的拉取请求阻止',
    owner: '存储库的所有者为',
    dependency: '且依赖以下软件包',
    quota: (date: string) => `免费计划包含的使用量已用完。限额将于 ${date}重置。`,
    upgrade: '升级计划',
    blame: '该更改于'
  },
  {
    name: '繁体',
    bundle: zhTW,
    queued: '已排入佇列',
    queuedCount: (count: string) => `${count} 個已排入佇列`,
    empty: '沒有排入佇列等待合併的拉取請求。',
    targeting: '目標分支為',
    pulls: '個拉取請求',
    blocked: '受已關閉的拉取請求封鎖',
    owner: '儲存庫的擁有者為',
    dependency: '且相依於以下套件',
    quota: (date: string) => `免費方案包含的使用量已用完。限額將於 ${date}重設。`,
    upgrade: '升級方案',
    blame: '該變更於'
  }
] as const

describe.each(LOCALES)('新页面与面板覆盖（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
  })

  function start(html: string, path: string): Translator {
    document.body.innerHTML = html
    translator = createTranslator({
      host: window,
      matcher,
      translateTime: false,
      resolvePages: () => detectPages(new URL(`https://github.com${path}`))
    })
    translator.start()
    return translator
  }

  function text(id: string): string {
    return normalizeText(document.getElementById(id)!.textContent!)
  }

  it('合并队列加载拉取请求词库，保留分支名与计数', () => {
    start(
      '<h1 data-component="BranchName" id="branch">main</h1>' +
        '<span><span id="count">0</span> <span id="queued">Queued</span></span>' +
        '<h2 class="blankslate-heading" id="empty">No pull requests queued for merging.</h2>',
      '/microsoft/vscode/queue'
    )
    expect(text('queued')).toBe(locale.queued)
    expect(text('empty')).toBe(locale.empty)
    expect(text('branch')).toBe('main')
    expect(text('count')).toBe('0')
  })

  it('合并队列支持图标后连在一起的数量和状态，异步更新数量后重译', async () => {
    const t = start(
      '<div class="Box-header table-list-header-toggle states"><span class="selected" id="queued">' +
        '<svg aria-hidden="true" data-component="Octicon"></svg>\n 0 Queued\n </span></div>',
      '/microsoft/vscode/queue'
    )
    expect(text('queued')).toBe(locale.queuedCount('0'))
    document.getElementById('queued')!.lastChild!.textContent = '\n 1,234 Queued\n '
    await settle()
    expect(text('queued')).toBe(locale.queuedCount('1,234'))
    t.stop()
    expect(text('queued')).toBe('1,234 Queued')
  })

  it.each([false, true])('堆栈列表支持分段和连续文本，保留名为 targeting 的分支（连续：%s）', async contiguous => {
    const comment = contiguous ? '' : '<!-- -->'
    const t = start(
      `<span id="summary">4 pull requests${comment} targeting${comment} ` +
        '<span data-component="BranchName" id="branch">targeting</span></span>' +
        `<span id="blocked">Blocked by closed PR${comment} <a href="/microsoft/vscode/pull/335350" id="pr">#335350</a></span>`,
      '/microsoft/vscode/stacks'
    )
    const branch = document.getElementById('branch')!
    const pr = document.getElementById('pr')!
    expect(text('summary')).toBe(`4 ${locale.pulls} ${locale.targeting} targeting`)
    expect(text('blocked')).toBe(`${locale.blocked} #335350`)
    expect(text('branch')).toBe('targeting')
    document.getElementById('summary')!.firstChild!.textContent = contiguous ? '12 pull requests targeting ' : '12 pull requests'
    await settle()
    expect(text('summary')).toBe(`12 ${locale.pulls} ${locale.targeting} targeting`)
    expect(document.getElementById('branch')).toBe(branch)
    expect(document.getElementById('pr')).toBe(pr)
    expect(pr.getAttribute('href')).toBe('/microsoft/vscode/pull/335350')
    t.stop()
    expect(text('summary')).toBe('12 pull requests targeting targeting')
    expect(text('blocked')).toBe('Blocked by closed PR #335350')
  })

  it('被依赖列表匹配实际换行空白，保留所有者和套件标识符', () => {
    const source =
      '<p role="status" id="summary"><a href="?" id="clear">Clear filter</a> Repositories\n' +
      ' owned by <strong id="owner">setube</strong>\n that depend on <strong id="package">@casual-simulation/monaco-editor-core</strong></p>'
    const t = start(source, '/microsoft/vscode/network/dependents?owner=setube')
    const owner = document.getElementById('owner')!
    const pkg = document.getElementById('package')!
    expect(text('summary')).toContain(`${locale.owner} setube ${locale.dependency} @casual-simulation/monaco-editor-core`)
    expect(document.getElementById('owner')).toBe(owner)
    expect(document.getElementById('package')).toBe(pkg)
    t.stop()
    expect(text('summary')).toBe('Clear filter Repositories owned by setube that depend on @casual-simulation/monaco-editor-core')
  })

  it.each(['/microsoft/vscode/pull/335345?panel=copilotChat', '/dashboard', '/microsoft/vscode/queue'])(
    'Copilot 面板在非 Copilot 路由覆盖动态重置日期：%s',
    async path => {
      const source = "You've run out of your included usage with the free plan. Limit resets on Jan 1."
      const t = start(
        `<div data-component="Banner.Description" id="quota">${source}</div>` +
          '<button><span data-component="text" id="upgrade">Upgrade plan</span></button>',
        path
      )
      expect(text('quota')).toBe(locale.quota('1月1日'))
      expect(text('upgrade')).toBe(locale.upgrade)
      const quota = document.getElementById('quota')!
      quota.firstChild!.textContent = 'You’ve run out of your included usage with the free plan. Limit resets on February 12.'
      await settle()
      expect(text('quota')).toBe(locale.quota('2月12日'))
      quota.firstChild!.textContent = "You've run out of your included usage with the free plan. Limit resets on 3月2日."
      await settle()
      expect(text('quota')).toBe(locale.quota('3月2日'))
      t.stop()
      expect(text('quota')).toBe("You've run out of your included usage with the free plan. Limit resets on 3月2日.")
      expect(text('upgrade')).toBe('Upgrade plan')
    }
  )

  it('追溯提示兼容已本地化日期及动态哈希，正文代码保持原文', () => {
    const source = 'Blame prior to change 23e640a, made on 2026年9月16日'
    start(
      `<button id="blame" aria-label="${source}"></button><pre id="code">${source}</pre>`,
      '/open-source-accessibility/accessibility-toolkit/blame/main/ACCESSIBILITY.md'
    )
    expect(document.getElementById('blame')!.getAttribute('aria-label')).toBe(`追溯 23e640a 之前的版本，${locale.blame} 2026年9月16日提交`)
    expect(text('code')).toBe(source)
  })
})
