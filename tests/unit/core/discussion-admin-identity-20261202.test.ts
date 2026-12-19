import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const NAME = '谦君'
const LOGIN = 'setube'
const PROFILE = `<a class="author" data-hovercard-type="user" data-hovercard-url="/users/${LOGIN}/hovercard" href="/${LOGIN}">${LOGIN}</a>`

/** GitHub 讨论的合成管理员身份；data-identity 只供测试定位，不参与原生语义。 */
const FIXTURES = [
  {
    name: '顶部讨论页头',
    html: `<div id="partial-discussion-header"><div class="gh-header-show"><div class="color-fg-muted my-1"><span data-identity class="Link--secondary text-bold">${NAME} Admin </span><span class="color-fg-muted f4"> • </span>${PROFILE}</div></div></div>`
  },
  {
    name: '登录用户置顶页头',
    html: `<div class="sticky-header-container"><a class="author" data-hovercard-type="user" data-hovercard-url="/users/${LOGIN}/hovercard" href="/${LOGIN}"><span data-identity class="d-none d-md-inline-block mr-1">\n ${NAME} Admin<span class="color-fg-muted f4"> • </span>\n ${LOGIN}\n</span></a></div>`
  },
  {
    name: '匿名用户置顶页头',
    html: `<div class="sticky-header-container"><span class="author"><div class="flex-column Truncate"><span data-identity class="Truncate-text text-bold">${NAME} Admin</span></div></span></div>`
  },
  {
    name: '登录用户评论身份',
    html: `<div class="timeline-comment-header-text"><div class="Truncate"><a data-hovercard-type="user" data-hovercard-url="/users/${LOGIN}/hovercard" href="/${LOGIN}" class="Truncate"><div class="d-flex flex-column Truncate"><span data-identity class="Truncate-text text-bold">${NAME} Admin<span class="color-fg-muted f4"> · </span>${LOGIN}</span></div></a></div></div>`
  },
  {
    name: '匿名用户评论身份',
    html: `<div class="timeline-comment-header-text"><div class="Truncate"><span class="Truncate"><div class="d-flex flex-column Truncate"><span data-identity class="Truncate-text text-bold">${NAME} Admin<span class="color-fg-muted f4"> · </span>${LOGIN}</span></div></span></div></div>`
  },
  {
    name: '置顶预览管理员身份',
    html: `<discussion-spotlight-preview><span data-identity aria-label="Posted as Admin" class="Truncate-text Truncate-text--primary"> ${NAME} Admin <span class="color-fg-muted f6"> • </span> </span></discussion-spotlight-preview>`
  },
  {
    name: '讨论事件管理员身份',
    html: `<div id="sidebar-events"><div class="discussion-event-wrapper"><div class="discussion-event-timeline-item"><div class="TimelineItem-body"><strong data-identity class="css-truncate">\n ${NAME} Admin<span class="color-fg-muted f6"> • </span>${PROFILE}</strong></div></div></div></div>`
  }
] as const

function allNodes(root: Node): Node[] {
  const result = [root]
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ALL)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) result.push(node)
  return result
}

const identity = (): HTMLElement => document.querySelector('[data-identity]')!
const identityText = (): Text => identity().firstChild as Text

describe.each([
  { name: '简体', bundle: zhCN, admin: '管理员', alternate: zhTW, alternateAdmin: '管理員', alternateLang: 'zh-TW' },
  { name: '繁体', bundle: zhTW, admin: '管理員', alternate: zhCN, alternateAdmin: '管理员', alternateLang: 'zh-CN' }
])('讨论合成管理员身份（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, route = '/octo-org/hello-world/discussions/27'): Translator {
    document.body.innerHTML = html
    history.replaceState({}, '', route)
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  it.each(FIXTURES)('$name只翻译固定角色尾缀，保留姓名、用户名、全部节点与链接，并能停用恢复', fixture => {
    document.body.innerHTML = fixture.html
    const original = document.body.innerHTML
    const nodes = allNodes(document.body)
    const source = identityText().data
    const rest = [...identity().childNodes].slice(1).map(node => node.textContent)
    const links = [...document.querySelectorAll('a')].map(link => [link, link.getAttribute('href')])
    history.replaceState({}, '', '/octo-org/hello-world/discussions/27')
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    expect(identityText().data).toBe(source.replace(/Admin(?=\s*$)/, locale.admin))
    expect([...identity().childNodes].slice(1).map(node => node.textContent)).toEqual(rest)
    expect(allNodes(document.body)).toEqual(nodes)
    for (const [link, href] of links) expect((link as HTMLAnchorElement).getAttribute('href')).toBe(href)
    translator.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each(FIXTURES)('$name在异步插入后译出，复用为其他合成姓名时只替换角色', fixture => {
    const t = start('<main></main>')
    document.querySelector('main')!.innerHTML = fixture.html
    t.flush()
    expect(identityText().data).toContain(`${NAME} ${locale.admin}`)
    identityText().data = 'Jane Smith Admin'
    t.flush()
    expect(identityText().data).toBe(`Jane Smith ${locale.admin}`)
    t.stop()
    expect(identityText().data).toBe('Jane Smith Admin')
  })

  it.each(FIXTURES)('$name失去原生身份类名时恢复原文', fixture => {
    const t = start(fixture.html)
    expect(identityText().data).toContain(locale.admin)
    identity().removeAttribute('class')
    t.flush()
    expect(identityText().data).toContain(`${NAME} Admin`)
  })

  it.each(FIXTURES)('$name移入用户正文时恢复固定身份文字，用户名及正文不误译', fixture => {
    const t = start(fixture.html + '<div id=body class="markdown-body"></div>')
    expect(identityText().data).toContain(locale.admin)
    document.getElementById('body')!.append(identity())
    t.flush()
    expect(identityText().data).toContain(`${NAME} Admin`)
    expect(identity().textContent).not.toContain(locale.admin)
  })

  it.each([
    'class="markdown-body"',
    'class="comment-body"',
    'class="notranslate"',
    'translate="no"',
    'contenteditable="true"',
    'data-gcn-ignore',
    'class="blob-code"'
  ])('%s内即便出现相同原生结构也保持原文', marker => {
    start(`<section ${marker}>${FIXTURES.map(fixture => fixture.html).join('')}</section>`)
    for (const target of document.querySelectorAll('[data-identity]')) expect(target.firstChild?.textContent).toContain(`${NAME} Admin`)
  })

  it('普通作者姓名恰为Admin或以Admin结尾时全部保留，未放行其他作者内容', () => {
    const names = ['Admin', 'Jane Admin', 'Security Admin', 'Settings', '谦君 Admin']
    const authors = names
      .map(
        (name, index) =>
          `<a class="author" data-hovercard-type="user" data-hovercard-url="/users/user-${index}/hovercard" href="/user-${index}"><span data-normal-author>${name}</span></a>`
      )
      .join('')
    start(authors)
    expect([...document.querySelectorAll('[data-normal-author]')].map(node => node.textContent)).toEqual(names)
  })

  it('普通正文和用户自定义标签中同名内容不因角色规则被改写', () => {
    start(
      '<div class="markdown-body">谦君 Admin</div><span class="IssueLabel">Admin</span>' +
        '<span class="IssueLabel">Jane Admin</span><pre>谦君 Admin</pre>'
    )
    expect(document.querySelector('.markdown-body')!.textContent).toBe('谦君 Admin')
    expect([...document.querySelectorAll('.IssueLabel')].map(node => node.textContent)).toEqual(['Admin', 'Jane Admin'])
    expect(document.querySelector('pre')!.textContent).toBe('谦君 Admin')
  })

  it('原生身份节点动态进入退出区域后恢复英文角色', () => {
    const t = start(FIXTURES[3].html)
    expect(identityText().data).toContain(locale.admin)
    identity().setAttribute('translate', 'no')
    t.flush()
    expect(identityText().data).toBe(`${NAME} Admin`)
  })

  it('相同身份结构出现在非讨论页面时遵守原有作者保护', () => {
    start(FIXTURES[1].html, '/octo-org/hello-world/issues/27')
    expect(identityText().data).toContain(`${NAME} Admin`)
  })

  it('只接受固定尾缀，作者复用为自定义文字后不改写', () => {
    const t = start(FIXTURES[3].html)
    for (const name of ['Admin', '谦君 Administrator', '谦君 Admin Team', 'Security']) {
      identityText().data = name
      t.flush()
      expect(identityText().data).toBe(name)
    }
    t.stop()
    expect(identityText().data).toBe('Security')
  })

  it.each(['inline', 'brackets', 'hover'] as const)('双语%s样式保留全部节点，角色原文仅悬停展示，姓名不重复', style => {
    const t = start(FIXTURES[0].html)
    const nodes = allNodes(document.body)
    t.setFeatures({ bilingual: true, bilingualStyle: style })
    expect(identityText().data).toBe(`${NAME} ${locale.admin} `)
    expect(allNodes(document.body)).toEqual(nodes)
    identity().dispatchEvent(new Event('pointerover', { bubbles: true }))
    const tooltip = document.querySelector('[data-gcn-bilingual-tooltip]')
    expect(tooltip?.shadowRoot?.querySelector('[role="tooltip"]')?.textContent).toContain(`${NAME} Admin`)
    t.stop()
    expect(identityText().data).toBe(`${NAME} Admin `)
    expect(document.querySelector('[data-gcn-bilingual-tooltip]')).toBeNull()
  })

  it('简繁切换基于原文重译身份角色，不修改用户名，也不累计译文', () => {
    const t = start(FIXTURES[3].html)
    const nodes = allNodes(identity())
    const username = identity().lastChild
    t.setLocale(createMatcher(locale.alternate), locale.alternateLang)
    expect(identityText().data).toBe(`${NAME} ${locale.alternateAdmin}`)
    expect(identity().lastChild).toBe(username)
    expect(username?.textContent).toBe(LOGIN)
    expect(allNodes(identity())).toEqual(nodes)
    t.setMatcher(createMatcher(locale.bundle))
    expect(identityText().data).toBe(`${NAME} ${locale.admin}`)
    t.stop()
    expect(identityText().data).toBe(`${NAME} Admin`)
  })

  it('未处理移除变动前停用，也恢复已脱离文档的身份节点', () => {
    const t = start(FIXTURES[3].html)
    const node = identityText()
    identity().remove()
    t.stop()
    expect(node.data).toBe(`${NAME} Admin`)
  })

  it('身份节点移除后立即恢复，重新接入原生结构后可以再次翻译', () => {
    const t = start(FIXTURES[3].html)
    const target = identity()
    const parent = target.parentElement!
    const node = identityText()
    target.remove()
    t.flush()
    expect(node.data).toBe(`${NAME} Admin`)
    parent.append(target)
    t.flush()
    expect(node.data).toBe(`${NAME} ${locale.admin}`)
  })

  it.each(['Admin Admin', 'Jane Admin Admin', 'Admin Team Admin'])('合成姓名%s只改最后的角色，不替换姓名中的Admin', name => {
    const t = start(FIXTURES[3].html)
    identityText().data = name
    t.flush()
    expect(identityText().data).toBe(name.replace(/Admin$/, locale.admin))
    t.stop()
    expect(identityText().data).toBe(name)
  })
})
