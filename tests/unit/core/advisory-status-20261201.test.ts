import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

describe.each([
  { name: '简体', bundle: zhCN, unreviewed: '未审查', withdrawn: '已撤回' },
  { name: '繁体', bundle: zhTW, unreviewed: '未審查', withdrawn: '已撤回' }
])('公告数据库官方状态（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(path: string): void {
    history.replaceState({}, '', path)
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
  }

  it('官方 IssueLabel 状态译出，未知标签与用户正文保留，并能恢复', () => {
    document.body.innerHTML =
      '<main><span class="IssueLabel" id="unreviewed">Unreviewed</span><span class="IssueLabel" id="withdrawn">withdrawn</span><span class="IssueLabel" id="custom">Custom state</span><div class="markdown-body"><span class="IssueLabel" id="user">Unreviewed</span></div></main>'
    const original = document.body.innerHTML
    start('/advisories')
    expect(document.getElementById('unreviewed')?.textContent).toBe(locale.unreviewed)
    expect(document.getElementById('withdrawn')?.textContent).toBe(locale.withdrawn)
    expect(document.getElementById('custom')?.textContent).toBe('Custom state')
    expect(document.getElementById('user')?.textContent).toBe('Unreviewed')
    translator?.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each(['/octo-org/hello-world/issues', '/octo-org/hello-world/security/advisories', '/advisories-extra'])(
    '路径 %s 的自定义同名标签不译',
    path => {
      document.body.innerHTML = '<span class="IssueLabel">Unreviewed</span><span class="IssueLabel">withdrawn</span>'
      start(path)
      expect(document.body.textContent).toBe('Unreviewedwithdrawn')
    }
  )

  it('异步加入的官方状态译出，变成自定义状态后不残留译文', () => {
    document.body.innerHTML = '<main></main>'
    start('/advisories')
    document.querySelector('main')!.innerHTML = '<span class="IssueLabel" id="state">Unreviewed</span>'
    translator?.flush()
    const state = document.getElementById('state')!
    expect(state.textContent).toBe(locale.unreviewed)
    state.firstChild!.textContent = 'Custom state'
    translator?.flush()
    expect(state.textContent).toBe('Custom state')
  })
})
