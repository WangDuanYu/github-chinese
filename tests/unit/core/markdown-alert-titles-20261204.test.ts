import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const kinds = ['tip', 'important', 'warning', 'caution'] as const
const titles = ['Tip', 'Important', 'Warning', 'Caution']
const icons = ['light-bulb', 'report', 'alert', 'stop']

/** GitHub Markdown 渲染器生成的标题与原文正文是同级节点。 */
function alertBlock(index = 0): string {
  return (
    '<div id="alert" class="markdown-alert markdown-alert-' +
    kinds[index] +
    '" dir="auto"><p id="title" class="markdown-alert-title" dir="auto">' +
    '<svg id="icon" aria-hidden="true" class="octicon octicon-' +
    icons[index] +
    '" viewBox="0 0 16 16" width="16" height="16"><path d="M0 0"></path></svg>' +
    titles[index] +
    '</p><p id="prose">Note Tip Important Warning Caution</p><pre id="code">Note</pre></div>'
  )
}
const noteBlock = () =>
  alertBlock()
    .replace('markdown-alert-tip', 'markdown-alert-note')
    .replace('octicon-light-bulb', 'octicon-info')
    .replace('</svg>Tip', '</svg>Note')

describe.each([
  { name: '简体', bundle: zhCN, titles: ['提示', '重要', '警告', '当心'] },
  { name: '繁体', bundle: zhTW, titles: ['提示', '重要', '警告', '當心'] }
])('原生 Markdown 提示标题（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  function start(html = alertBlock(), path = '/spinel-coop/spinel/pull/294'): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML = '<div id="body" class="markdown-body">' + html + '</div><div id="updates"></div>'
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it.each(kinds)('仅翻译原生 %s 标题并保留图标、正文、代码与原始节点', kind => {
    const index = kinds.indexOf(kind)
    const t = start(alertBlock(index))
    const icon = $('#icon')
    const text = $('#title').lastChild
    expect($('#title').textContent).toBe(locale.titles[index])
    expect($('#title').firstElementChild).toBe(icon)
    expect($('#title').lastChild).toBe(text)
    expect($('#prose').textContent).toBe('Note Tip Important Warning Caution')
    expect($('#code').textContent).toBe('Note')
    t.stop()
    expect($('#title').textContent).toBe(titles[index])
    expect($('#title').firstElementChild).toBe(icon)
  })

  it('Note 保留英文，延迟插入、原文回写及切换语言后仍不翻译', async () => {
    const t = start(noteBlock(), '/energy-models/datarecord/pull/197')
    const title = $('#title')
    const node = title.lastChild!
    const icon = $('#icon')
    expect(title.textContent).toBe('Note')
    node.textContent = 'Note'
    await settle()
    expect(title.textContent).toBe('Note')
    expect(title.lastChild).toBe(node)
    expect(title.firstElementChild).toBe(icon)
    $('#body').innerHTML = noteBlock()
    await settle()
    expect($('#title').textContent).toBe('Note')
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    expect($('#title').textContent).toBe('Note')
    t.setLocale(createMatcher(zhCN), 'zh-CN')
    expect($('#title').textContent).toBe('Note')
    t.stop()
    expect($('#title').textContent).toBe('Note')
  })

  it('已翻译的提示复用为 Note 时恢复原文，改回 Tip 后继续翻译', async () => {
    start()
    const alert = $('#alert')
    const node = $('#title').lastChild!
    expect($('#title').textContent).toBe(locale.titles[0])
    alert.classList.replace('markdown-alert-tip', 'markdown-alert-note')
    node.textContent = 'Note'
    await settle()
    expect($('#title').textContent).toBe('Note')
    alert.classList.replace('markdown-alert-note', 'markdown-alert-tip')
    node.textContent = 'Tip'
    await settle()
    expect($('#title').textContent).toBe(locale.titles[0])
  })

  it('延迟插入和 React 写回英文后持续翻译，整块替换仍生效', async () => {
    start('')
    $('#body').innerHTML = alertBlock()
    await settle()
    const title = $('#title')
    const node = title.lastChild!
    const icon = $('#icon')
    expect(title.textContent).toBe(locale.titles[0])
    for (let index = 0; index < 3; index++) {
      node.textContent = 'Tip'
      await settle()
      expect(title.textContent).toBe(locale.titles[0])
      expect(title.lastChild).toBe(node)
      expect($('#icon')).toBe(icon)
    }
    $('#body').innerHTML = alertBlock(2)
    await settle()
    expect($('#title').textContent).toBe(locale.titles[2])
    expect($('#prose').textContent).toBe('Note Tip Important Warning Caution')
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])('尊重外层显式退出标记 %s', exit => {
    start('<section ' + exit + '>' + alertBlock() + '</section>')
    expect($('#title').textContent).toBe('Tip')
  })

  it.each(['pre', 'code', 'div class="blob-code"', 'div class="js-file-line-container"'])('不翻译代码容器 %s 内的仿制标题', tag => {
    start('<' + tag + '>' + alertBlock() + '</' + tag.split(' ')[0] + '>')
    expect($('#title').textContent).toBe('Tip')
  })

  it('自定义标题、错误变体、额外链接及普通正文不被放行', async () => {
    start(alertBlock().replace('</svg>Tip', '</svg>Custom Tip'))
    expect($('#title').textContent).toBe('Custom Tip')
    $('#body').innerHTML = alertBlock().replace('markdown-alert-tip', 'markdown-alert-warning')
    await settle()
    expect($('#title').textContent).toBe('Tip')
    $('#body').innerHTML = alertBlock().replace('</svg>Tip', '</svg><a href="/">Tip</a>')
    await settle()
    expect($('#title').textContent).toBe('Tip')
    $('#body').innerHTML = '<p class="markdown-alert-title" id="title">Tip</p><p id="plain">Tip</p>'
    await settle()
    expect($('#title').textContent).toBe('Tip')
    expect($('#plain').textContent).toBe('Tip')
  })

  it('失去原生类名、改变标题或启用退出标记时还原，恢复后重译', async () => {
    start()
    const title = $('#title')
    title.className = 'custom-title'
    await settle()
    expect(title.textContent).toBe('Tip')
    title.className = 'markdown-alert-title'
    await settle()
    expect(title.textContent).toBe(locale.titles[0])
    title.lastChild!.textContent = 'Custom Tip'
    await settle()
    expect(title.textContent).toBe('Custom Tip')
    title.lastChild!.textContent = 'Tip'
    await settle()
    expect(title.textContent).toBe(locale.titles[0])
    $('#body').setAttribute('translate', 'no')
    await settle()
    expect(title.textContent).toBe('Tip')
    $('#body').removeAttribute('translate')
    await settle()
    expect(title.textContent).toBe(locale.titles[0])
  })

  it('图标完整属性晚到时重新检查，失去图标身份后还原', async () => {
    start(alertBlock().replace('aria-hidden="true"', 'aria-hidden="false"'))
    expect($('#title').textContent).toBe('Tip')
    $('#icon').setAttribute('aria-hidden', 'true')
    await settle()
    expect($('#title').textContent).toBe(locale.titles[0])
    $('#icon').classList.remove('octicon')
    await settle()
    expect($('#title').textContent).toBe('Tip')
    $('#icon').classList.add('octicon')
    await settle()
    expect($('#title').textContent).toBe(locale.titles[0])
  })

  it('按新语言重译，停止时恢复已分离标题', () => {
    const t = start(alertBlock(3))
    t.setLocale(createMatcher(zhTW), 'zh-TW')
    expect($('#title').textContent).toBe('當心')
    t.setLocale(createMatcher(zhCN), 'zh-CN')
    expect($('#title').textContent).toBe('当心')
    const alert = $('#alert')
    alert.remove()
    t.stop()
    expect(alert.querySelector('.markdown-alert-title')!.textContent).toBe('Caution')
  })

  it('软导航保留旧屏标题，新页面插入的原生标题继续翻译', async () => {
    const t = start()
    t.beginNavigation()
    history.replaceState(null, '', '/owner/repository/issues/197')
    t.checkLocation()
    $('#updates').innerHTML = '<span>Loading...</span>'
    await settle()
    expect($('#title').textContent).toBe(locale.titles[0])
    $('#body').innerHTML = alertBlock(1)
    await settle()
    expect($('#title').textContent).toBe(locale.titles[1])
    t.endNavigation()
    expect($('#title').textContent).toBe(locale.titles[1])
  })
})
