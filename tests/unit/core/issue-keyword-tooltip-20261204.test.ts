import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const source = (number = '40') => `This pull request closes issue #${number}.`
const issuePath = (number = '40') => `/setube/github-chinese/issues/${number}`

/** GitHub 服务端 Markdown 生成的关闭关键词与相邻议题链接，空白文本不影响关联。 */
function keyword(number = '40'): string {
  return `<span id="keyword" class="issue-keyword tooltipped tooltipped-se" aria-label="${source(number)}">Closes</span>`
}

function issueLink(number = '40'): string {
  return (
    `<a id="issue-link" class="issue-link js-issue-link" data-hovercard-type="issue" ` +
    `data-hovercard-url="${issuePath(number)}/hovercard" href="${issuePath(number)}">#${number}</a>`
  )
}

const markdown = (contents = keyword() + ' ' + issueLink()) =>
  `<div id="body" class="markdown-body"><p id="paragraph">${contents}</p><p id="prose">Closes issue #40.</p></div>`

describe.each([
  { name: '简体', bundle: zhCN, other: zhTW, label: '此拉取请求将关闭议题', otherLabel: '此拉取請求將關閉議題' },
  { name: '繁体', bundle: zhTW, other: zhCN, label: '此拉取請求將關閉議題', otherLabel: '此拉取请求将关闭议题' }
])('Markdown 关闭关键词原生提示（$name）', locale => {
  let translator: Translator | undefined
  const translated = (number = '40', label = locale.label) => `${label} #${number}。`

  function start(html = markdown()): Translator {
    history.replaceState({}, '', '/setube/github-chinese/pull/41')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('翻译原生 tooltip 属性，保留正文、关键词、链接文字、目标与原节点', () => {
    const t = start()
    const span = $('#keyword')
    const link = $('#issue-link')
    const text = span.firstChild
    expect(span.getAttribute('aria-label')).toBe(translated())
    expect(span.textContent).toBe('Closes')
    expect(link.textContent).toBe('#40')
    expect(link.getAttribute('href')).toBe(issuePath())
    expect(link.getAttribute('data-hovercard-url')).toBe(issuePath() + '/hovercard')
    expect($('#prose').textContent).toBe('Closes issue #40.')
    t.stop()
    expect(span.getAttribute('aria-label')).toBe(source())
    expect($('#keyword')).toBe(span)
    expect(span.firstChild).toBe(text)
    expect($('#issue-link')).toBe(link)
  })

  it('延迟插入和重建整个 Markdown 区域后均翻译，编号动态更新', async () => {
    start('<main id="portal"></main>')
    $('#portal').innerHTML = markdown()
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
    $('#portal').innerHTML = markdown(keyword('281') + ' ' + issueLink('281'))
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated('281'))
    expect($('#issue-link').textContent).toBe('#281')
  })

  it('关键词先出现、关联链接后插入时补译，移除及恢复链接时还原和重译', async () => {
    start(markdown(keyword()))
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    $('#paragraph').insertAdjacentHTML('beforeend', ' ' + issueLink())
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
    const link = $('#issue-link')
    link.remove()
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    $('#paragraph').append(link)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
  })

  it.each(['aria-label', 'class'])('关键词 %s 属性晚加入、失效及恢复时重判', async attribute => {
    start(
      markdown(
        keyword().replace(
          attribute === 'aria-label' ? ` aria-label="${source()}"` : ' class="issue-keyword tooltipped tooltipped-se"',
          ''
        ) + issueLink()
      )
    )
    const span = $('#keyword')
    const value = attribute === 'aria-label' ? source() : 'issue-keyword tooltipped tooltipped-se'
    expect(span.getAttribute('aria-label')).toBe(attribute === 'aria-label' ? null : source())
    span.setAttribute(attribute, value)
    await settle()
    expect(span.getAttribute('aria-label')).toBe(translated())
    span.removeAttribute(attribute)
    await settle()
    expect(span.getAttribute('aria-label')).toBe(attribute === 'aria-label' ? null : source())
    span.setAttribute(attribute, value)
    await settle()
    expect(span.getAttribute('aria-label')).toBe(translated())
  })

  it.each(['data-hovercard-type', 'data-hovercard-url', 'href', 'class'])('相邻链接 %s 属性晚加入、失效及恢复时重判', async attribute => {
    const values: Record<string, string> = {
      'data-hovercard-type': 'issue',
      'data-hovercard-url': issuePath() + '/hovercard',
      href: issuePath(),
      class: 'issue-link js-issue-link'
    }
    const original = issueLink().replace(` ${attribute}="${values[attribute]}"`, '')
    start(markdown(keyword() + ' ' + original))
    const link = $('#issue-link')
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    link.setAttribute(attribute, values[attribute]!)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
    link.removeAttribute(attribute)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    link.setAttribute(attribute, values[attribute]!)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
  })

  it('原生提示与链接编号不一致时保留新原文，完成编号更新后重译', async () => {
    start()
    $('#keyword').setAttribute('aria-label', source('72'))
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source('72'))
    $('#issue-link').setAttribute('href', issuePath('72'))
    $('#issue-link').setAttribute('data-hovercard-url', issuePath('72') + '/hovercard')
    $('#issue-link').textContent = '#72'
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated('72'))
    $('#issue-link').firstChild!.textContent = '#73'
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source('72'))
    $('#issue-link').firstChild!.textContent = '#72'
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated('72'))
  })

  it.each(['direct', 'nested'])('初始编号不一致的 %s 链接仅更新文本后也能发现并翻译提示', async variant => {
    const contents = variant === 'nested' ? '<span id="link-number">#72</span>' : '#72'
    start(markdown(keyword() + ' ' + issueLink().replace('>#40</a>', '>' + contents + '</a>')))
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    const number = variant === 'nested' ? $('#link-number') : $('#issue-link')
    number.firstChild!.textContent = '#40'
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
    number.firstChild!.textContent = '#72'
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    number.firstChild!.textContent = '#40'
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
  })

  it.each([
    ['href', 'https://example.com/setube/github-chinese/issues/40'],
    ['href', '/setube/github-chinese/pull/40'],
    ['href', '/setube/github-chinese/issues/400'],
    ['data-hovercard-url', 'https://example.com/setube/github-chinese/issues/40/hovercard'],
    ['data-hovercard-url', '/setube/github-chinese/issues/41/hovercard'],
    ['data-hovercard-type', 'pull_request']
  ])('链接 %s 改为 %s 后恢复提示原文，恢复原生关联后重译', async (attribute, value) => {
    start()
    const link = $('#issue-link')
    const original = link.getAttribute(attribute)!
    link.setAttribute(attribute, value)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    link.setAttribute(attribute, original)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
  })

  it('相邻关系被其他元素打断时恢复，移除插入元素后重译', async () => {
    start()
    $('#issue-link').insertAdjacentHTML('beforebegin', '<em id="separator">note</em>')
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    $('#separator').remove()
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
  })

  it.each(['translate="no"', 'data-gcn-ignore', 'contenteditable="true"', 'class="notranslate"'])(
    '显式退出 %s 内的原生提示保留原文，动态退出可恢复',
    async exit => {
      start('<section id="exit" ' + exit + '>' + markdown() + '</section>')
      expect($('#keyword').getAttribute('aria-label')).toBe(source())
      const scope = $('#exit')
      for (const attribute of [...scope.attributes]) if (attribute.name !== 'id') scope.removeAttribute(attribute.name)
      await settle()
      expect($('#keyword').getAttribute('aria-label')).toBe(translated())
      scope.setAttribute('translate', 'no')
      await settle()
      expect($('#keyword').getAttribute('aria-label')).toBe(source())
    }
  )

  it.each(['pre', 'code', 'div class="blob-code"', 'div class="react-code-text"'])('代码区域 %s 中的仿造提示不翻译', wrapper => {
    const tag = wrapper.split(' ')[0]
    start(`<${wrapper}>${markdown()}</${tag}>`)
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
  })

  it('自定义 tooltip 和正文中同文的普通属性不翻译', async () => {
    start(markdown(keyword().replace(source(), 'This pull request explains issue #40.') + ' ' + issueLink()))
    expect($('#keyword').getAttribute('aria-label')).toBe('This pull request explains issue #40.')
    $('#keyword').setAttribute('aria-label', source())
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
    $('#keyword').setAttribute('aria-label', 'Custom description')
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe('Custom description')
    $('#paragraph').insertAdjacentHTML('beforeend', `<span id="custom" aria-label="${source()}">Closes</span>`)
    await settle()
    expect($('#custom').getAttribute('aria-label')).toBe(source())
  })

  it('从 Markdown 移出到受保护正文后恢复，返回原生区域后重译', async () => {
    start('<section class="comment-body" id="other-body"></section>' + markdown())
    const paragraph = $('#paragraph')
    $('#other-body').append(paragraph)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(source())
    $('#body').prepend(paragraph)
    await settle()
    expect($('#keyword').getAttribute('aria-label')).toBe(translated())
  })

  it('切换语言后重译且停用恢复原文，保留完整链接和内容', () => {
    const t = start()
    const keywordNode = $('#keyword')
    const link = $('#issue-link')
    const linkHtml = link.outerHTML
    t.setMatcher(createMatcher(locale.other))
    expect(keywordNode.getAttribute('aria-label')).toBe(translated('40', locale.otherLabel))
    t.stop()
    expect(keywordNode.getAttribute('aria-label')).toBe(source())
    expect(keywordNode.textContent).toBe('Closes')
    expect(link.outerHTML).toBe(linkHtml)
  })
})
