import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const LOCALES = [
  { name: '简体', bundle: zhCN, wrap: '自动换行', unwrap: '取消自动换行', copy: '复制代码', copied: '已复制！', insights: '代码洞察' },
  { name: '繁体', bundle: zhTW, wrap: '自動換行', unwrap: '取消自動換行', copy: '複製程式碼', copied: '已複製！', insights: '程式碼洞察' }
] as const

// GitHub CodeBlock / CopyToClipboardIconButton / Primer Tooltip 的实际组件结构。
function toolbar(): string {
  return (
    '<button id="wrap" aria-label="Wrap" aria-describedby="wrap-tip" data-telemetry-action="copilot.code_block.toggle_wrap"><svg></svg></button>' +
    '<span id="wrap-tip" data-component="Tooltip" aria-hidden="true" role="tooltip">Wrap</span>' +
    '<button id="insights" aria-label="Code insights" data-telemetry-action="copilot.code_block.open_code_insights"><svg></svg></button>'
  )
}

function codeBlock(): string {
  return (
    '<figure id="figure" class="container__sample immersive__sample" aria-labelledby="language">' +
    '<div id="header" class="header__sample"><span></span><span id="language" class="languageName__sample">Code</span>' +
    toolbar() +
    '</div>' +
    '<div class="copyContainer__sample"><div id="copy-content" class="copyContent__sample">' +
    '<button id="copy" class="copyButton__sample" aria-labelledby="copy-tip"><svg></svg></button>' +
    '<span id="copy-tip" data-component="Tooltip" aria-hidden="true" aria-label="Copy code">Copy code</span>' +
    '</div></div><div id="code-container" class="codeContainer__sample"><pre class="code__sample" tabindex="0"><code id="source">Wrap\nCopy code\nCopied!\nCode insights</code></pre></div></figure>'
  )
}

function nodesWithin(root: Node): Node[] {
  const nodes = [root]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node)
  return nodes
}

describe.each(LOCALES)('Copilot 代码块原生工具栏（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)
  const get = (id: string): HTMLElement => document.getElementById(id)!
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })
  function start(route = '/copilot/c/example'): void {
    history.replaceState({}, '', route)
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()
  }
  function expectTranslated(): void {
    expect(get('wrap').getAttribute('aria-label')).toBe(locale.wrap)
    expect(get('wrap-tip').textContent).toBe(locale.wrap)
    expect(get('copy-tip').getAttribute('aria-label')).toBe(locale.copy)
    expect(get('copy-tip').textContent).toBe(locale.copy)
    expect(get('insights').getAttribute('aria-label')).toBe(locale.insights)
  }
  function expectOriginal(): void {
    expect(get('wrap').getAttribute('aria-label')).toBe('Wrap')
    expect(get('wrap-tip').textContent).toBe('Wrap')
    expect(get('copy-tip').getAttribute('aria-label')).toBe('Copy code')
    expect(get('copy-tip').textContent).toBe('Copy code')
    expect(get('insights').getAttribute('aria-label')).toBe('Code insights')
  }

  it('受保护 Markdown 内只翻译原生操作，代码、语言、正文与所有节点保持不变，停止后完全恢复', () => {
    document.body.innerHTML = '<div id="markdown" class="markdown-body"><p id="prose">Wrap Copy code Copied!</p>' + codeBlock() + '</div>'
    const before = document.body.innerHTML
    const nodes = nodesWithin(document.body)
    const source = get('source').textContent
    start()
    expectTranslated()
    expect(get('language').textContent).toBe('Code')
    expect(get('source').textContent).toBe(source)
    expect(get('prose').textContent).toBe('Wrap Copy code Copied!')
    expect(get('copy').getAttribute('aria-labelledby')).toBe('copy-tip')
    expect(nodesWithin(document.body)).toEqual(nodes)
    translator!.stop()
    expect(document.body.innerHTML).toBe(before)
  })

  it('响应同一按钮的换行状态、复制提示和只读公告，保留事件绑定节点', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    const wrap = get('wrap')
    wrap.setAttribute('aria-label', 'Unwrap')
    get('wrap-tip').firstChild!.textContent = 'Unwrap'
    get('copy-tip').firstChild!.textContent = 'Copied!'
    get('copy-content').insertAdjacentHTML(
      'afterbegin',
      '<span class="prc-VisuallyHidden-VisuallyHidden-sample"><div id="announcement">Copied!</div></span>'
    )
    translator!.flush()
    expect(get('wrap')).toBe(wrap)
    expect(wrap.getAttribute('aria-label')).toBe(locale.unwrap)
    expect(get('wrap-tip').textContent).toBe(locale.unwrap)
    expect(get('copy-tip').textContent).toBe(locale.copied)
    expect(get('announcement').textContent).toBe(locale.copied)
    get('copy-tip').firstChild!.textContent = 'Copy code'
    get('announcement').remove()
    translator!.flush()
    expect(get('copy-tip').textContent).toBe(locale.copy)
  })

  it('支持整块晚插入和工具栏在已有 figure 中晚插入', () => {
    document.body.innerHTML = '<div id="markdown" class="markdown-body"></div>'
    start()
    get('markdown').innerHTML = codeBlock()
    translator!.flush()
    expectTranslated()
    get('wrap').remove()
    get('wrap-tip').remove()
    translator!.flush()
    get('header').insertAdjacentHTML('beforeend', toolbar().replace(/id="insights"/g, 'id="other-insights"'))
    translator!.flush()
    expectTranslated()
  })

  it.each(['pre', 'code', '.notranslate', '[translate="no"]'])('移入 %s 后恢复，移回 Markdown 后重译', boundary => {
    document.body.innerHTML = '<div id="markdown" class="markdown-body">' + codeBlock() + '</div><div id="outer"></div>'
    start()
    const blocked = boundary === 'pre' || boundary === 'code' ? document.createElement(boundary) : document.createElement('div')
    if (boundary === '.notranslate') blocked.className = 'notranslate'
    if (boundary.startsWith('[')) blocked.setAttribute('translate', 'no')
    get('outer').append(blocked)
    blocked.append(get('figure'))
    translator!.flush()
    expectOriginal()
    get('markdown').append(get('figure'))
    translator!.flush()
    expectTranslated()
  })

  it('关联标记丢失时恢复，恢复真实标记后重译', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    get('wrap').removeAttribute('data-telemetry-action')
    get('copy').className = 'custom-copy'
    translator!.flush()
    expect(get('wrap').getAttribute('aria-label')).toBe('Wrap')
    expect(get('wrap-tip').textContent).toBe('Wrap')
    expect(get('copy-tip').textContent).toBe('Copy code')
    get('wrap').setAttribute('data-telemetry-action', 'copilot.code_block.toggle_wrap')
    get('copy').className = 'copyButton__newhash'
    translator!.flush()
    expectTranslated()
  })

  it('失去语言标记或代码结构后还原，结构恢复后重译', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    get('figure').setAttribute('aria-labelledby', 'missing')
    translator!.flush()
    expectOriginal()
    get('figure').setAttribute('aria-labelledby', 'language')
    translator!.flush()
    expectTranslated()
    get('code-container').className = 'custom-code'
    translator!.flush()
    expectOriginal()
    get('code-container').className = 'codeContainer__newhash'
    translator!.flush()
    expectTranslated()
  })

  it('不翻译自定义按钮属性、未关联提示、不同父级的提示和伪造公告内容', () => {
    document.body.innerHTML =
      '<div class="markdown-body">' + codeBlock() + '<span id="outside" data-component="Tooltip" aria-hidden="true">Wrap</span></div>'
    get('header').insertAdjacentHTML('beforeend', '<span id="unrelated" data-component="Tooltip" aria-hidden="true">Wrap</span>')
    get('copy-content').insertAdjacentHTML(
      'afterbegin',
      '<span class="prc-VisuallyHidden-VisuallyHidden-sample"><div id="custom-announcement">Settings</div></span>'
    )
    get('wrap').setAttribute('title', 'Settings')
    get('wrap').setAttribute('data-copy-feedback', 'custom text')
    get('wrap').setAttribute('aria-describedby', 'outside')
    start()
    expect(get('wrap').getAttribute('aria-label')).toBe(locale.wrap)
    expect(get('wrap').getAttribute('title')).toBe('Settings')
    expect(get('wrap').getAttribute('data-copy-feedback')).toBe('custom text')
    for (const id of ['outside', 'unrelated', 'wrap-tip']) expect(get(id).textContent).toBe('Wrap')
    expect(get('custom-announcement').textContent).toBe('Settings')
  })

  it('代码块移除后恢复被取出的控件，复用为生成内容也不留下译文', () => {
    document.body.innerHTML = '<div id="markdown" class="markdown-body">' + codeBlock() + '</div>'
    start()
    const copyTip = get('copy-tip')
    const figure = get('figure')
    get('markdown').append(copyTip)
    figure.remove()
    translator!.flush()
    expect(copyTip.textContent).toBe('Copy code')
    expect(copyTip.getAttribute('aria-label')).toBe('Copy code')
    expect(figure.querySelector('#wrap')?.getAttribute('aria-label')).toBe('Wrap')
  })

  it('路由离开 Copilot 后恢复，返回后重译', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    history.replaceState({}, '', '/octo-org/hello-world/issues/1')
    translator!.checkLocation()
    expectOriginal()
    history.replaceState({}, '', '/copilot/c/example')
    translator!.checkLocation()
    expectTranslated()
  })

  it('切换语言时按按钮与提示原文重译', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    const other = LOCALES.find(candidate => candidate.name !== locale.name)!
    translator!.setLocale(createMatcher(other.bundle), other.name === '简体' ? 'zh-CN' : 'zh-TW')
    expect(get('wrap').getAttribute('aria-label')).toBe(other.wrap)
    expect(get('wrap-tip').textContent).toBe(other.wrap)
    expect(get('copy-tip').getAttribute('aria-label')).toBe(other.copy)
    expect(get('copy-tip').textContent).toBe(other.copy)
    expect(get('source').textContent).toBe('Wrap\nCopy code\nCopied!\nCode insights')
  })

  it('停止前移除整块也恢复其中的按钮和提示', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    const figure = get('figure')
    figure.remove()
    translator!.stop()
    expect(figure.querySelector('#wrap')?.getAttribute('aria-label')).toBe('Wrap')
    expect(figure.querySelector('#copy-tip')?.textContent).toBe('Copy code')
    expect(figure.querySelector('#copy-tip')?.getAttribute('aria-label')).toBe('Copy code')
  })

  it('Tooltip 原生标记失效立即恢复，恢复标记后重译', () => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start()
    get('copy-tip').setAttribute('aria-hidden', 'false')
    translator!.flush()
    expect(get('copy-tip').textContent).toBe('Copy code')
    expect(get('copy-tip').getAttribute('aria-label')).toBe('Copy code')
    get('copy-tip').setAttribute('aria-hidden', 'true')
    translator!.flush()
    expectTranslated()
  })

  it.each(['/octo-org/hello-world', '/octo-org/hello-world/issues/1'])('非 Copilot 页面 %s 的同形 Markdown 不放行', route => {
    document.body.innerHTML = '<div class="markdown-body">' + codeBlock() + '</div>'
    start(route)
    expectOriginal()
  })
})
