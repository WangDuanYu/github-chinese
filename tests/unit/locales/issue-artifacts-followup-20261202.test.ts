import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

/** Source 提示和原生操作按钮同级；不要依赖会被翻译的 aria-label 定位。 */
function toolbar(): string {
  return (
    '<div>' +
    '<button aria-labelledby="more" type="button"><svg aria-hidden="true"></svg></button>' +
    '<span id="more" data-component="Tooltip">More list item action bar</span>' +
    '<button aria-labelledby="actions" type="button"><svg aria-hidden="true"></svg></button>' +
    '<span id="actions" data-component="Tooltip">Artifact actions</span>' +
    '<ul id="segments" data-component="SegmentedControl" aria-label="HTML artifact view">' +
    '<li data-component="SegmentedControl.IconButton">' +
    '<button type="button" data-telemetry-action="shared.html_preview.select_source" aria-labelledby="source"><svg aria-hidden="true"></svg></button>' +
    '<span id="source" data-component="Tooltip">Source</span></li></ul>' +
    '<button id="expand" aria-label="Expand HTML preview">Expand HTML preview</button>' +
    '<button id="collapse" aria-label="Collapse HTML preview">Collapse HTML preview</button>' +
    '<button id="split"><span>Expand</span><span> HTML preview</span></button>' +
    '</div>'
  )
}

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    more: '更多操作',
    actions: '附件操作',
    source: '源码',
    expand: '展开 HTML 预览',
    collapse: '折叠 HTML 预览'
  },
  {
    name: '繁体',
    bundle: zhTW,
    more: '更多動作',
    actions: '附件動作',
    source: '原始碼',
    expand: '展開 HTML 預覽',
    collapse: '摺疊 HTML 預覽'
  }
])('议题附件查看器补漏（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function start(route: string): Translator {
    history.replaceState({}, '', route)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it.each(['/octocat/hello-world/issues/28', '/octocat/hello-world/issues/28/artifacts/2'])(
    '%s 的原生操作提示及完整展开文案译出，停用后恢复全部文本和属性',
    route => {
      document.body.innerHTML = toolbar()
      const original = document.body.innerHTML
      const button = document.querySelector('[data-telemetry-action]')!
      const t = start(route)
      for (const id of ['more', 'actions', 'source', 'expand', 'collapse'] as const) {
        expect(document.getElementById(id)!.textContent).toBe(locale[id])
      }
      expect(document.getElementById('split')!.textContent).toBe(locale.expand)
      expect(document.getElementById('expand')!.getAttribute('aria-label')).toBe(locale.expand)
      expect(document.getElementById('collapse')!.getAttribute('aria-label')).toBe(locale.collapse)
      expect(document.getElementById('segments')!.getAttribute('aria-label')).toMatch(/HTML 附件/)
      t.flush()
      expect(document.getElementById('source')!.textContent).toBe(locale.source)
      expect(document.querySelector('[data-telemetry-action]')).toBe(button)
      expect(button.getAttribute('data-telemetry-action')).toBe('shared.html_preview.select_source')
      t.stop()
      expect(document.body.innerHTML).toBe(original)
    }
  )

  it('用户标题、正文、源码与其他 Source 保持原文', () => {
    document.body.innerHTML =
      '<h1 class="markdown-title">Source</h1><p id="other-source">Source</p>' +
      '<div class="markdown-body">Artifact actions</div>' +
      '<pre><code>Expand HTML preview; Source; Artifact actions</code></pre>' +
      '<div class="react-code-lines"><div>More list item action bar</div></div>' +
      toolbar()
    start('/octocat/hello-world/issues/28/artifacts/2')
    expect(document.querySelector('h1')!.textContent).toBe('Source')
    expect(document.getElementById('other-source')!.textContent).toBe('Source')
    expect(document.querySelector('.markdown-body')!.textContent).toBe('Artifact actions')
    expect(document.querySelector('code')!.textContent).toBe('Expand HTML preview; Source; Artifact actions')
    expect(document.querySelector('.react-code-lines')!.textContent).toBe('More list item action bar')
    expect(document.getElementById('source')!.textContent).toBe(locale.source)
  })

  it('后插入工具栏能够翻译，失去原生源码操作后还原 Source', () => {
    document.body.innerHTML = '<main></main>'
    const t = start('/octocat/hello-world/issues/28/artifacts/2')
    document.querySelector('main')!.innerHTML = toolbar()
    t.flush()
    expect(document.getElementById('source')!.textContent).toBe(locale.source)
    document.querySelector('[data-telemetry-action]')!.remove()
    t.flush()
    expect(document.getElementById('source')!.textContent).toBe('Source')
  })
})
