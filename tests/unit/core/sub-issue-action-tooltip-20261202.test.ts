import { afterEach, describe, expect, it } from 'vitest'
import { SUB_ISSUE_ACTION_TOOLTIP_SELECTOR } from '../../../src/core/ignore'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ORIGINAL = 'More list item action bar'

/** 真实子议题树将省略号提示放在受保护的 TreeView 标题容器内。 */
function tree(content = ORIGINAL): string {
  return (
    '<ul id=tree role="tree"><li id=item role="treeitem">' +
    '<span id=content class="PRIVATE_TreeView-item-content-text prc-TreeView-TreeViewItemContentText-FFaKp">' +
    '<a id=title href="/octo-org/hello-world/issues/29">Settings</a>' +
    '<span id=custom>More list item action bar</span>' +
    '<div class="item__FnFcLX itemGrid__htJv51 metadataContainer__gtayqp">' +
    '<div id=actions aria-hidden="true" class="container__ul6zu1 withoutActions__k3A7vk actionBar__t5Ha44">' +
    '<button id=action data-component="IconButton" type="button" aria-haspopup="true" aria-expanded="false" tabindex="-1" ' +
    'class="prc-Button-ButtonBase-9n-Xk toggle__ds22s_ prc-Button-IconButton-fyge7" data-loading="false" ' +
    'data-no-visuals="true" data-size="small" data-variant="invisible" aria-labelledby="tip">' +
    '<svg data-component="Octicon" aria-hidden="true"><path></path></svg></button>' +
    '<span id=tip class="prc-TooltipV2-Tooltip-tLeuB" data-direction="s" data-component="Tooltip" ' +
    'aria-hidden="true" popover="auto">' +
    content +
    '</span></div></div></span></li></ul>'
  )
}

const element = (id: string): HTMLElement => document.getElementById(id)!
const tip = (): HTMLElement => element('tip')

function allNodes(root: Node): Node[] {
  const nodes = [root]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node)
  return nodes
}

const invalidStructures = [
  { name: '缺少 actionBar 类', mutate: () => element('actions').removeAttribute('class') },
  { name: '按钮组件不匹配', mutate: () => element('action').removeAttribute('data-component') },
  { name: '按钮不再展开菜单', mutate: () => element('action').setAttribute('aria-haspopup', 'false') },
  { name: '按钮关联其他提示', mutate: () => element('action').setAttribute('aria-labelledby', 'another-tip') },
  { name: '提示组件不匹配', mutate: () => tip().removeAttribute('data-component') },
  { name: '提示 id 不匹配', mutate: () => (tip().id = 'another-tip') },
  { name: '提示不再使用 popover', mutate: () => tip().removeAttribute('popover') },
  { name: '不在原生树中', mutate: () => element('tree').setAttribute('role', 'list') },
  { name: '不在原生树项中', mutate: () => element('item').setAttribute('role', 'listitem') }
]

describe.each([
  { name: '简体', bundle: zhCN, translated: '更多操作' },
  { name: '繁体', bundle: zhTW, translated: '更多動作' }
])('子议题树原生操作提示（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, route = '/octo-org/hello-world/issues/28'): Translator {
    document.body.innerHTML = html
    history.replaceState({}, '', route)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it('初次加载只译出关联的固定操作提示，保留全部节点、标题及属性，停用后完整恢复', () => {
    document.body.innerHTML = tree()
    const original = document.body.innerHTML
    const nodes = allNodes(document.body)
    const text = tip().firstChild
    expect(tip().matches(SUB_ISSUE_ACTION_TOOLTIP_SELECTOR)).toBe(true)
    history.replaceState({}, '', '/octo-org/hello-world/issues/28')
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    expect(tip().textContent).toBe(locale.translated)
    expect(tip().firstChild).toBe(text)
    expect(allNodes(document.body)).toEqual(nodes)
    expect(element('title').textContent).toBe('Settings')
    expect(element('custom').textContent).toBe(ORIGINAL)
    expect(element('action').getAttribute('aria-labelledby')).toBe('tip')
    expect(tip().getAttribute('popover')).toBe('auto')
    translator.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('整棵子议题树异步插入后译出提示，其他树项内容保持原文', () => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML = tree()
    t.flush()
    expect(tip().textContent).toBe(locale.translated)
    expect(element('title').textContent).toBe('Settings')
    expect(element('custom').textContent).toBe(ORIGINAL)
  })

  it('先插入空提示，随后填入固定原文时译出', () => {
    const t = start(tree(''))
    tip().append(ORIGINAL)
    t.flush()
    expect(tip().textContent).toBe(locale.translated)
  })

  it.each(invalidStructures)('$name 的相似结构不越过树标题保护', fixture => {
    document.body.innerHTML = tree()
    fixture.mutate()
    const html = document.body.innerHTML
    start(html)
    const current = document.querySelector('[data-component="Tooltip"]') ?? element('tip')
    expect(current.textContent).toBe(ORIGINAL)
  })

  it.each(invalidStructures)('译出后 $name 会恢复原文', fixture => {
    const t = start(tree())
    const target = tip()
    expect(target.textContent).toBe(locale.translated)
    fixture.mutate()
    t.flush()
    expect(target.textContent).toBe(ORIGINAL)
  })

  it('移除按钮后恢复原文，原按钮接回后重新译出且不更换提示节点', () => {
    const t = start(tree())
    const button = element('action')
    const target = tip()
    button.remove()
    t.flush()
    expect(target.textContent).toBe(ORIGINAL)
    // happy-dom 的 before / insertBefore 未失效相邻选择器缓存；等效重渲染保留原按钮和提示节点。
    target.parentElement!.replaceChildren(button, target)
    expect(target.matches(SUB_ISSUE_ACTION_TOOLTIP_SELECTOR)).toBe(true)
    t.flush()
    expect(target.textContent).toBe(locale.translated)
    expect(tip()).toBe(target)
  })

  it('只允许单一文本节点，原生提示后来混入元素时恢复原文', () => {
    const t = start(tree())
    tip().append(document.createElement('span'))
    t.flush()
    expect(tip().textContent).toBe(ORIGINAL)
    expect(tip().childNodes).toHaveLength(2)
  })

  it('仅接受完整固定原文，React 复用为自定义文案后不翻译', () => {
    const t = start(tree())
    const text = tip().firstChild!
    text.textContent = 'Settings'
    t.flush()
    expect(tip().textContent).toBe('Settings')
    text.textContent = ORIGINAL
    t.flush()
    expect(tip().textContent).toBe(locale.translated)
    t.stop()
    expect(tip().textContent).toBe(ORIGINAL)
  })

  it.each([
    'class="markdown-body"',
    'class="comment-body"',
    'class="notranslate"',
    'translate="no"',
    'contenteditable="true"',
    'data-gcn-ignore',
    'class="blob-code"',
    'class="react-code-lines"',
    'class="author"'
  ])('%s 中相同原生结构仍保持原文', marker => {
    start(`<section ${marker}>${tree()}</section>`)
    expect(tip().textContent).toBe(ORIGINAL)
    expect(element('title').textContent).toBe('Settings')
  })

  it('源码标签中的相同结构仍保持原文', () => {
    start(`<pre>${tree()}</pre>`)
    expect(tip().textContent).toBe(ORIGINAL)
  })

  it('已译提示随树移入用户正文时恢复原文', () => {
    const t = start(tree() + '<div id=user class="markdown-body"></div>')
    element('user').append(element('tree'))
    t.flush()
    expect(tip().textContent).toBe(ORIGINAL)
  })

  it('动态增加退出标记时恢复提示原文', () => {
    const t = start(tree())
    element('content').setAttribute('translate', 'no')
    t.flush()
    expect(tip().textContent).toBe(ORIGINAL)
  })

  it('非议题页面中的 TreeView 不因这条规则放行', () => {
    start(tree(), '/octo-org/hello-world/tree/main')
    expect(tip().textContent).toBe(ORIGINAL)
  })

  it('未处理移除变动前停用，也恢复已脱离文档的提示', () => {
    const t = start(tree())
    const target = tip()
    target.remove()
    t.stop()
    expect(target.textContent).toBe(ORIGINAL)
  })
})
