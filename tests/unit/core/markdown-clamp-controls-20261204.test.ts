import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

// MarkdownViewer inserts both controls around the hidden Markdown blocks.
const clamp = () =>
  '<details data-clamped-content-rest id="clamp">' +
  '<summary id="more" aria-label="Read more, octocat’s comment, 1,234 more words">' +
  '<span><span id="more-label">Read more</span><svg aria-hidden="true"></svg></span></summary>' +
  '<p id="prose">Read more</p><pre id="code">Collapse</pre>' +
  '<button type="button" data-clamped-content-collapse id="collapse" aria-label="Collapse, octocat’s comment">' +
  '<span><span id="collapse-label">Collapse</span><svg aria-hidden="true"></svg></span></button></details>'

// GitHub issue #17 uses this separate native code-snippet control inside .notranslate.
const collapsedCodeSnippet = (count = '697') => {
  const hidden = Number(count.replaceAll(',', ''))
  return (
    '<div class="snippet-clipboard-content notranslate position-relative overflow-auto">' +
    '<pre class="notranslate"><code class="notranslate">' +
    '<details data-collapsible-code-hidden data-collapsible-code-key="717-1pak2p9" data-total-lines="' +
    (hidden + 20) +
    '" data-hidden-lines="' +
    hidden +
    '" class="details__RgUBNS">' +
    '<summary class="summary__ko_csz"><svg aria-hidden="true"></svg><span id="hidden-lines-label">' +
    count +
    ' lines hidden</span></summary>' +
    '<div data-collapsible-code-middle="">const project = "Read more";</div></details>' +
    '</code></pre></div>'
  )
}

describe.each([
  { bundle: zhCN, name: '简体', more: '阅读更多', collapse: '折叠', remaining: '还有', words: '个词' },
  { bundle: zhTW, name: '繁体', more: '閱讀更多', collapse: '摺疊', remaining: '還有', words: '個詞' }
])('原生 Markdown 折叠控件（$name）', locale => {
  let translator: Translator | undefined
  function start(html = clamp()) {
    history.replaceState(null, '', '/microsoft/vscode/issues/519')
    document.body.innerHTML = '<div class="markdown-body" id="body">' + html + '</div>'
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it('仅翻译原生固定控件及读屏模板，保留上下文、正文和代码，停用后恢复', () => {
    const t = start()
    expect($('#more-label').textContent).toBe(locale.more)
    expect($('#collapse-label').textContent).toBe(locale.collapse)
    expect($('#more').getAttribute('aria-label')).toBe(locale.more + '，octocat’s comment，' + locale.remaining + ' 1,234 ' + locale.words)
    expect($('#collapse').getAttribute('aria-label')).toBe(locale.collapse + '，octocat’s comment')
    expect($('#prose').textContent).toBe('Read more')
    expect($('#code').textContent).toBe('Collapse')
    t.stop()
    expect($('#more-label').textContent).toBe('Read more')
    expect($('#more').getAttribute('aria-label')).toBe('Read more, octocat’s comment, 1,234 more words')
  })

  it('晚插入、替换标签及重复展开折叠后继续翻译，保留原节点与事件', async () => {
    const t = start('')
    $('#body').innerHTML = clamp()
    await settle()
    const more = $('#more') as HTMLElement
    const details = $('#clamp')
    let clicks = 0
    more.addEventListener('click', () => clicks++)
    for (let i = 0; i < 5; i++) {
      more.click()
      $('#more-label').textContent = 'Read more'
      $('#collapse-label').firstChild!.textContent = 'Collapse'
      more.setAttribute('aria-label', 'Read more, ' + (i + 1) + ' more words')
      await settle()
      expect($('#more')).toBe(more)
      expect($('#clamp')).toBe(details)
      expect($('#more-label').textContent).toBe(locale.more)
      expect($('#collapse-label').textContent).toBe(locale.collapse)
      expect(more.getAttribute('aria-label')).toBe(locale.more + '，' + locale.remaining + ' ' + (i + 1) + ' ' + locale.words)
    }
    expect(clicks).toBe(5)
    t.stop()
    expect(more.getAttribute('aria-label')).toBe('Read more, 5 more words')
  })

  it.each(['697', '1,234'])('翻译 GitHub 原生折叠控件中的动态隐藏行数 %s', count => {
    const hidden = clamp()
      .replace('Read more, octocat’s comment, 1,234 more words', count + ' lines hidden')
      .replace('Read more</span>', count + ' lines hidden</span>')
    start(hidden)
    expect($('#more-label').textContent).toBe('已' + (locale.name === '简体' ? '隐藏' : '隱藏') + ' ' + count + ' 行')
    expect($('#more').getAttribute('aria-label')).toBe('已' + (locale.name === '简体' ? '隐藏' : '隱藏') + ' ' + count + ' 行')
    expect($('#prose').textContent).toBe('Read more')
    expect($('#code').textContent).toBe('Collapse')
  })

  it('翻译议题代码片段里的隐藏行数控件，同时保护 notranslate 代码正文', () => {
    const t = start(collapsedCodeSnippet())
    const label = $('#hidden-lines-label')
    const expected = locale.name === '简体' ? '已隐藏 697 行' : '已隱藏 697 行'
    expect(label.textContent).toBe(expected)
    expect(label.parentElement?.tagName).toBe('SUMMARY')
    expect($('[data-collapsible-code-middle]').textContent).toBe('const project = "Read more";')
    t.stop()
    expect(label.textContent).toBe('697 lines hidden')
  })

  it('代码片段折叠控件延迟插入后仍翻译，外层显式退出标记仍生效', async () => {
    const t = start('')
    $('#body').innerHTML = collapsedCodeSnippet('1,234')
    await settle()
    expect($('#hidden-lines-label').textContent).toBe(locale.name === '简体' ? '已隐藏 1,234 行' : '已隱藏 1,234 行')
    t.stop()

    start('<section translate="no">' + collapsedCodeSnippet() + '</section>')
    expect($('#hidden-lines-label').textContent).toBe('697 lines hidden')
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])('尊重显式退出范围 %s', exit => {
    start('<section ' + exit + '>' + clamp() + '</section>')
    expect($('#more-label').textContent).toBe('Read more')
    expect($('#collapse-label').textContent).toBe('Collapse')
  })

  it('结构或保护范围变化时还原，恢复原生结构后重译', async () => {
    start()
    $('#body').setAttribute('translate', 'no')
    await settle()
    expect($('#more-label').textContent).toBe('Read more')
    $('#body').removeAttribute('translate')
    await settle()
    expect($('#more-label').textContent).toBe(locale.more)
    $('#clamp').removeAttribute('data-clamped-content-rest')
    await settle()
    expect($('#more-label').textContent).toBe('Read more')
    expect($('#collapse-label').textContent).toBe('Collapse')
    $('#clamp').setAttribute('data-clamped-content-rest', '')
    await settle()
    expect($('#collapse-label').textContent).toBe(locale.collapse)
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])(
    '标签自身的显式退出属性 %s 也继续生效',
    async exit => {
      start(clamp().replace('id="more-label"', 'id="more-label" ' + exit))
      expect($('#more-label').textContent).toBe('Read more')
      expect($('#more').getAttribute('aria-label')).toBe('Read more, octocat’s comment, 1,234 more words')
      $('#collapse-label').setAttribute('translate', 'no')
      await settle()
      expect($('#collapse-label').textContent).toBe('Collapse')
    }
  )

  it('普通 details 和自定义控件内容仍作为用户正文保护', async () => {
    start(clamp().replace('data-clamped-content-rest', 'data-user-details'))
    expect($('#more-label').textContent).toBe('Read more')
    expect($('#collapse-label').textContent).toBe('Collapse')
    $('#clamp').setAttribute('data-clamped-content-rest', '')
    $('#more-label').textContent = 'Read more about my project'
    await settle()
    expect($('#more-label').textContent).toBe('Read more about my project')
    expect($('#more').getAttribute('aria-label')).toBe('Read more, octocat’s comment, 1,234 more words')
  })
})
