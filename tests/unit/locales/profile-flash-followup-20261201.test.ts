import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const REPOSITORY = 'setube/crewAI'
const deletion = (name: string) => `Your repository "${name}" was successfully deleted.`

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    builtBy: '构建者',
    deleted: (name: string) => `存储库“${name}”已删除。`
  },
  {
    name: '繁体',
    bundle: zhTW,
    builtBy: '建立者',
    deleted: (name: string) => `儲存庫「${name}」已刪除。`
  }
])('个人资料与跨页面删除提示补译（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  function mount(html: string, path: string): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('真实个人资料贡献条目的 Built by 译出，语言和头像链接保持原样', () => {
    const t = mount(
      '<ul><li class="d-flex flex-justify-between py-1"><span id="language" itemprop="programmingLanguage">TypeScript</span> • <span id="built-by" class="col-2 f6 color-fg-muted d-block mt-1 d-lg-inline mt-lg-0">Built by</span><a id="builder" data-hovercard-type="user" href="/setube"><img id="avatar" class="avatar" alt="@setube" src="https://avatars.githubusercontent.com/u/1962257451"></a></li></ul><div id="user-copy" class="markdown-body">Built by</div>',
      '/setube?tab=overview&from=2025-09-01&to=2025-09-30'
    )
    const language = $('#language')
    const builder = $('#builder')
    const avatar = $('#avatar')
    expect(detectPages(new URL(location.href))).toEqual(['common', 'profile', 'organization'])
    t.start()
    expect($('#built-by').textContent).toBe(locale.builtBy)
    expect($('#language')).toBe(language)
    expect(language.textContent).toBe('TypeScript')
    expect($('#builder')).toBe(builder)
    expect(builder.getAttribute('href')).toBe('/setube')
    expect($('#avatar')).toBe(avatar)
    expect(avatar.getAttribute('alt')).toBe('@setube')
    expect($('#user-copy').textContent).toBe('Built by')
    t.stop()
    expect($('#built-by').textContent).toBe('Built by')
  })

  it.each([
    { path: '/setube?tab=repositories', pages: ['common', 'profile', 'organization'] },
    { path: '/dashboard', pages: ['common', 'dashboard'] },
    { path: '/orgs/acme/repositories', pages: ['common', 'organization'] }
  ])('仓库删除成功提示在真实路径 $path 译出，Markdown 正文保持原文', ({ path, pages }) => {
    const source = deletion(REPOSITORY)
    const t = mount(
      `<div class="flash flash-success" role="alert" id="feedback">${source}</div><div class="markdown-body" id="user-copy">${source}</div>`,
      path
    )
    expect(detectPages(new URL(location.href))).toEqual(pages)
    t.start()
    expect($('#feedback').textContent).toBe(locale.deleted(REPOSITORY))
    expect($('#user-copy').textContent).toBe(source)
    t.stop()
    expect($('#feedback').textContent).toBe(source)
  })

  it('异步删除提示的 strong 仓库名节点和动态名称保持原样，停止后恢复最新英文', async () => {
    const t = mount(`<div class="markdown-body" id="user-copy">${deletion(REPOSITORY)}</div>`, '/setube?tab=repositories')
    expect(detectPages(new URL(location.href))).toEqual(['common', 'profile', 'organization'])
    t.start()
    const flash = document.createElement('div')
    flash.className = 'flash flash-success'
    flash.setAttribute('role', 'alert')
    flash.innerHTML = `Your repository "<strong id="repo-name">${REPOSITORY}</strong>" was successfully deleted.`
    const repository = flash.querySelector('strong')!
    document.body.append(flash)
    await settle()
    expect(flash.textContent).toBe(locale.deleted(REPOSITORY))
    expect($('#repo-name')).toBe(repository)
    expect(repository.textContent).toBe(REPOSITORY)
    const renamed = 'other-org/my-repo'
    repository.textContent = renamed
    await settle()
    expect(flash.textContent).toBe(locale.deleted(renamed))
    expect($('#repo-name')).toBe(repository)
    expect(repository.textContent).toBe(renamed)
    expect($('#user-copy').textContent).toBe(deletion(REPOSITORY))
    t.stop()
    expect(flash.textContent).toBe(deletion(renamed))
    expect($('#repo-name')).toBe(repository)
  })
})
