import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const element = (id: string): HTMLElement => document.getElementById(id)!

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    awaiting: '— 正在等待批准（0/3）',
    changed: '— 正在等待批准（12/20）',
    dependencies: '— 没有依赖项更改',
    missing: '— 未找到',
    plainMissing: '未找到',
    locking: '供其他人查看。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    awaiting: '— 正在等待核准（0/3）',
    changed: '— 正在等待核准（12/20）',
    dependencies: '— 沒有相依性變更',
    missing: '— 找不到',
    plainMissing: '找不到',
    locking: '供其他人檢視。'
  }
])('拉取请求检查输出与锁定弹窗补漏（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  function start(html: string, path = '/microsoft/vscode/pull/319151') {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('按真实检查描述结构翻译固定输出标题，保留检查名称、数量和前导时间节点', () => {
    const t = start(
      '<div><a id="name">VS Code PR Check</a><span class="titleDescription__0NyLaH">' +
        '<span id="started">Started <relative-time datetime="2026-12-04T00:00:00Z">1 minute ago</relative-time></span> ' +
        '<span id="awaiting">— Awaiting approvals (0/3)</span></span></div>' +
        '<div><a id="dependency-name">Dependencies Check</a><span class="titleDescription__0NyLaH" id="dependencies">— No dependency changes</span></div>'
    )
    const started = element('started')
    expect(element('name').textContent).toBe('VS Code PR Check')
    expect(element('dependency-name').textContent).toBe('Dependencies Check')
    expect(element('awaiting').textContent).toBe(locale.awaiting)
    expect(element('dependencies').textContent).toBe(locale.dependencies)
    element('awaiting').firstChild!.textContent = '— Awaiting approvals (12/20)'
    t.flush()
    expect(element('awaiting').textContent).toBe(locale.changed)
    expect(element('started')).toBe(started)
    expect(started.querySelector('relative-time')!.textContent).toBe('1 minute ago')
    t.stop()
    expect(element('awaiting').textContent).toBe('— Awaiting approvals (12/20)')
    expect(element('dependencies').textContent).toBe('— No dependency changes')
  })

  it('Not Found 只在拉取请求检查的输出描述内翻译，用户标题与正文保持原文', () => {
    const t = start(
      '<span class="titleDescription__0NyLaH" id="missing">— Not Found</span>' +
        '<span class="titleDescription__0NyLaH" id="plain-missing">Not Found</span>' +
        '<h1 id="title">Not Found</h1><p id="plain">No dependency changes</p>' +
        '<div class="markdown-body" id="body"><span class="titleDescription__0NyLaH">Not Found</span> No dependency changes</div>' +
        '<pre id="code">Awaiting approvals (0/3)</pre>'
    )
    expect(element('missing').textContent).toBe(locale.missing)
    expect(element('plain-missing').textContent).toBe(locale.plainMissing)
    expect(element('title').textContent).toBe('Not Found')
    expect(element('plain').textContent).toBe('No dependency changes')
    expect(element('body').textContent).toBe('Not Found No dependency changes')
    expect(element('code').textContent).toBe('Awaiting approvals (0/3)')
    t.stop()
    expect(element('missing').textContent).toBe('— Not Found')
  })

  it('检查描述规则不会作用到其他页面同名区域', () => {
    start('<span class="titleDescription__0NyLaH" id="missing">Not Found</span>', '/microsoft/vscode/issues/519')
    expect(element('missing').textContent).toBe('Not Found')
  })

  it('锁定弹窗分段末尾带句点也完整翻译，停用时恢复', () => {
    const t = start(
      '<dialog open><p><strong>You and other collaborators with write access to this repository</strong> ' +
        '<strong>can still leave comments</strong> <span id="locking">that others can see.</span></p></dialog>',
      '/setube/github-chinese/pull/41'
    )
    expect(element('locking').textContent).toBe(locale.locking)
    t.stop()
    expect(element('locking').textContent).toBe('that others can see.')
  })
})
