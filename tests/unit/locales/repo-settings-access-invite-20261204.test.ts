import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

// 保留标准 Primer 控件基线，并覆盖访问页面实际返回的昵称及「用户名 •Invite collaborator」单节点结构。
describe.each([
  { name: '简体', bundle: zhCN, invite: '邀请协作者', collaborator: '协作者' },
  { name: '繁体', bundle: zhTW, invite: '邀請協作者', collaborator: '協作者' }
])('存储库成员邀请基础路径（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string): Translator {
    history.replaceState({}, '', '/setube/miniature-octo-fishstick/settings/access')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('真实昵称和用户名状态节点中圆点后没有空格时汉化状态，保留姓名与用户名', () => {
    const source = '\n                  octocat\n                  •Invite collaborator\n                '
    const t = start(
      '<div class="f6"><strong id="name">The Octocat</strong><span id="state" class="d-block text-normal color-fg-muted">' +
        source +
        '</span></div>'
    )
    const text = $('#state').firstChild
    expect($('#state').textContent?.trim()).toBe('octocat • ' + locale.invite)
    expect($('#name').textContent).toBe('The Octocat')
    expect($('#state').firstChild).toBe(text)
    t.stop()
    expect($('#state').textContent).toBe(source)
    expect($('#name').textContent).toBe('The Octocat')
  })

  it('真实搜索结果晚插入及原文本节点回写状态时继续汉化，不把同名用户名当作词条', async () => {
    const t = start('<div id="results"></div>')
    $('#results').innerHTML =
      '<div class="f6"><strong id="name">The Octocat</strong>' +
      '<span id="state" class="d-block text-normal color-fg-muted">\n Write\n •Invite collaborator\n </span></div>'
    await settle()
    const text = $('#state').firstChild!
    expect($('#state').textContent?.trim()).toBe('Write • ' + locale.invite)
    text.textContent = '\n Write\n •Collaborator\n '
    await settle()
    expect($('#state').textContent?.trim()).toBe('Write • ' + locale.collaborator)
    text.textContent = '\n Write\n •Invite collaborator\n '
    await settle()
    expect($('#state').textContent?.trim()).toBe('Write • ' + locale.invite)
    expect($('#state').firstChild).toBe(text)
    expect($('#name').textContent).toBe('The Octocat')
    t.stop()
    expect($('#state').textContent).toBe('\n Write\n •Invite collaborator\n ')
  })

  it('访问页面已有邀请词条能翻译按钮、无障碍名称与提交按钮值', () => {
    const t = start(
      '<button id="invite" type="button" aria-label="Invite collaborator" data-component="Button">' +
        '<span data-component="ButtonContent"><span id="label" data-component="text">Invite collaborator</span></span></button>' +
        '<input id="submit" type="submit" value="Invite collaborator" disabled>'
    )
    const button = $('#invite')
    let clicks = 0
    button.addEventListener('click', () => clicks++)
    expect($('#label').textContent).toBe(locale.invite)
    expect(button.getAttribute('aria-label')).toBe(locale.invite)
    expect(($('#submit') as HTMLInputElement).value).toBe(locale.invite)
    ;(button as HTMLButtonElement).click()
    expect(clicks).toBe(1)
    expect(button.getAttribute('type')).toBe('button')
    t.stop()
    expect($('#label').textContent).toBe('Invite collaborator')
    expect(button.getAttribute('aria-label')).toBe('Invite collaborator')
    expect(($('#submit') as HTMLInputElement).value).toBe('Invite collaborator')
  })

  it('SelectPanel 结果说明和页脚重建后继续翻译，用户名与搜索内容保持原样', async () => {
    const t = start(
      '<select-panel><dialog open><input id="query" type="text" value="Invite collaborator">' +
        '<ul id="results" role="listbox"></ul><footer id="footer"></footer></dialog></select-panel>'
    )
    $('#results').innerHTML =
      '<li id="result" role="option" aria-selected="false" class="ActionList-item">' +
      '<a id="user" href="/Write" data-hovercard-type="user"><span>Write</span></a>' +
      '<span id="description" class="ActionListItem-description">Invite collaborator</span></li>'
    $('#footer').innerHTML = '<button id="invite" type="button"><span id="label" class="Button-label">Invite collaborator</span></button>'
    await settle()
    expect($('#description').textContent).toBe(locale.invite)
    expect($('#label').textContent).toBe(locale.invite)
    expect($('#user').textContent).toBe('Write')
    expect($('#user').getAttribute('href')).toBe('/Write')
    expect($('#result').getAttribute('aria-selected')).toBe('false')
    expect(($('#query') as HTMLInputElement).value).toBe('Invite collaborator')
    $('#footer').innerHTML = '<button id="invite" type="button"><span id="label" class="Button-label">Invite collaborator</span></button>'
    await settle()
    expect($('#label').textContent).toBe(locale.invite)
    t.stop()
    expect($('#description').textContent).toBe('Invite collaborator')
    expect($('#label').textContent).toBe('Invite collaborator')
    expect($('#user').textContent).toBe('Write')
  })

  it('同文作为用户名、用户正文、代码或输入内容时保持原文', () => {
    start(
      '<a id="user" data-hovercard-type="user" href="/Invite-collaborator">Invite collaborator</a>' +
        '<div id="body" class="markdown-body">Invite collaborator</div><pre id="code">Invite collaborator</pre>' +
        '<textarea id="input">Invite collaborator</textarea>'
    )
    expect($('#user').textContent).toBe('Invite collaborator')
    expect($('#body').textContent).toBe('Invite collaborator')
    expect($('#code').textContent).toBe('Invite collaborator')
    expect(($('#input') as HTMLTextAreaElement).value).toBe('Invite collaborator')
  })
})
