import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const PROGRAM_EXIT = "You are no longer a part of the GitHub Developer Program. We're sorry to see you go!"
const LOGIN_SUCCESS = 'Your account was created successfully! Please sign in to continue.'
const INVALID_REPOSITORIES =
  'The listed users and repositories cannot be searched either because the resources do not exist or you do not have permission to view them.'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    types: '类型',
    programExit: '你已退出 GitHub 开发人员计划。很遗憾看到你离开！',
    thanks: '感谢',
    joined: '感谢加入！',
    started: '你已加入！以下是入门方式：',
    apiGuide: '阅读我们的 GitHub API 入门指南。',
    benefits: '了解部分开发人员计划权益。',
    integration: '向我们介绍与 GitHub 集成的应用。',
    wikiWarning: '你的更改将丢失。',
    loginSuccess: '你的帐户已创建成功！请登录以继续。',
    members: '成员',
    trending: '热门存储库',
    trendingMore: '查看更多热门存储库',
    hash: '选择哈希算法',
    hashHelp: '选择 Git 标识此存储库中对象的方式。创建后无法更改。',
    defaultHash: '默认选项，所有 Git 版本和工具均支持。',
    secureHash: '更安全，但需要 Git 2.30 或更高版本及兼容工具。',
    watchingEmpty: '你尚未关注任何存储库。',
    watchingHelp: '并关注你感兴趣的存储库。',
    invalidQuery: '查询无效',
    invalidRepositories: '无法搜索列出的用户和存储库，因为这些资源不存在或你没有查看权限。',
    collection: '创建集合',
    date: '日期（由远及近）',
    dateSoonest: '日期（由近及远）',
    advanced: '高级搜索'
  },
  {
    name: '繁体',
    bundle: zhTW,
    types: '類型',
    programExit: '你已退出 GitHub 開發人員計畫。很遺憾看到你離開！',
    thanks: '感謝',
    joined: '感謝加入！',
    started: '你已加入！以下是入門方式：',
    apiGuide: '閱讀我們的 GitHub API 入門指南。',
    benefits: '瞭解部分開發人員計畫權益。',
    integration: '向我們介紹與 GitHub 整合的應用程式。',
    wikiWarning: '你的變更將遺失。',
    loginSuccess: '你的帳號已成功建立！請登入以繼續。',
    members: '成員',
    trending: '熱門儲存庫',
    trendingMore: '查看更多熱門儲存庫',
    hash: '選擇雜湊演算法',
    hashHelp: '選擇 Git 識別此儲存庫中物件的方式。建立後無法變更。',
    defaultHash: '預設選項，所有 Git 版本和工具均支援。',
    secureHash: '更安全，但需要 Git 2.30 或更新版本及相容工具。',
    watchingEmpty: '你尚未關注任何儲存庫。',
    watchingHelp: '並關注你感興趣的儲存庫。',
    invalidQuery: '查詢無效',
    invalidRepositories: '無法搜尋列出的使用者和儲存庫，因為這些資源不存在或你沒有檢視權限。',
    collection: '建立精選集',
    date: '日期（由遠及近）',
    dateSoonest: '日期（由近到遠）',
    advanced: '進階搜尋'
  }
])('12 月导航与常规页面补译（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const text = (id: string) => document.getElementById(id)!.textContent

  function start(html: string, path: string, title = ''): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    document.title = title
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.head.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('通知类型筛选译出，查询提交值保持原文', () => {
    const t = start(
      '<details><summary id="types">Types</summary><input name="query" value="is:done"></details>',
      '/notifications?query=is%3Adone'
    )
    expect(text('types')).toBe(locale.types)
    expect((document.querySelector('input') as HTMLInputElement).value).toBe('is:done')
    t.stop()
    expect(text('types')).toBe('Types')
  })

  it('开发人员计划退出反馈译出，个人输入原样保留', () => {
    const t = start(
      `<div class="flash flash-success" role="alert" id="feedback">${PROGRAM_EXIT}</div><textarea name="bio">${PROGRAM_EXIT}</textarea>`,
      '/settings/profile#github-developer-program'
    )
    expect(text('feedback')).toBe(locale.programExit)
    expect((document.querySelector('textarea') as HTMLTextAreaElement).value).toBe(PROGRAM_EXIT)
    t.stop()
    expect(text('feedback')).toBe(PROGRAM_EXIT)
  })

  it('开发人员欢迎页按三个真实链接槽位译出整句并保留原节点与标题', () => {
    const t = start(
      '<h1 id="joined">Thanks for joining!</h1><p id="started">You’re in! Here’s how to get started:</p>' +
        '<ul><li id="api">Read our <a id="api-link" href="https://docs.github.com/rest">guide to getting started</a> with the GitHub API.</li>' +
        '<li id="benefits">Check out some of the <a id="benefits-link" href="/developer">developer program benefits</a>.</li>' +
        '<li id="integration"><a id="integration-link" href="/contact">Tell us about an integration</a> that works with GitHub.</li></ul>',
      '/developer/thanks?account=octocat',
      'Thanks · GitHub'
    )
    const links = ['api-link', 'benefits-link', 'integration-link'].map(id => document.getElementById(id)!)
    expect(text('joined')).toBe(locale.joined)
    expect(text('started')).toBe(locale.started)
    expect(text('api')).toBe(locale.apiGuide)
    expect(text('benefits')).toBe(locale.benefits)
    expect(text('integration')).toBe(locale.integration)
    expect(links.map(link => link.getAttribute('href'))).toEqual(['https://docs.github.com/rest', '/developer', '/contact'])
    expect(document.title).toBe(locale.thanks + ' · GitHub')
    links.forEach(link => expect(document.getElementById(link.id)).toBe(link))
    t.stop()
    expect(text('api')).toBe('Read our guide to getting started with the GitHub API.')
    expect(text('benefits')).toBe('Check out some of the developer program benefits.')
    expect(text('integration')).toBe('Tell us about an integration that works with GitHub.')
    expect(document.title).toBe('Thanks · GitHub')
  })

  it('Wiki 未保存更改的确认属性译出，编辑内容保持原文', () => {
    const t = start(
      '<form id="wiki" data-warn-unsaved-changes="Your changes will be lost."><textarea name="wiki[body]">Your changes will be lost.</textarea></form>',
      '/octo-org/hello-world/wiki/_new'
    )
    const form = document.getElementById('wiki')!
    expect(form.getAttribute('data-warn-unsaved-changes')).toBe(locale.wikiWarning)
    expect((document.querySelector('textarea') as HTMLTextAreaElement).value).toBe('Your changes will be lost.')
    t.stop()
    expect(form.getAttribute('data-warn-unsaved-changes')).toBe('Your changes will be lost.')
  })

  it('注册完成后的登录成功提示译出，return_to 参数不变', () => {
    const t = start(
      `<div class="flash flash-success" role="alert" id="success">${LOGIN_SUCCESS}</div>`,
      '/login?return_to=https%3A%2F%2Fgithub.com%2Fdashboard'
    )
    expect(text('success')).toBe(locale.loginSuccess)
    expect(new URL(location.href).searchParams.get('return_to')).toBe('https://github.com/dashboard')
    t.stop()
    expect(text('success')).toBe(LOGIN_SUCCESS)
  })

  it('组织 People 导航与标题使用成员，用户名和用户正文保持原文', () => {
    start(
      '<nav><a href="/orgs/octo-org/people" id="people">People</a></nav><h1 id="heading">People</h1><a class="author" id="user">People</a><div class="markdown-body" id="body">People</div>',
      '/orgs/octo-org/people',
      'People · octo-org · GitHub'
    )
    expect(text('people')).toBe(locale.members)
    expect(text('heading')).toBe(locale.members)
    expect(document.title).toBe(locale.members + ' · octo-org · GitHub')
    expect(text('user')).toBe('People')
    expect(text('body')).toBe('People')
  })

  it('动态信息流的推荐标签与侧栏统一使用热门存储库', async () => {
    const t = start(
      '<main><span id="single">Trending repository</span><h2 id="plural">Trending repositories</h2><a id="more" href="/trending">See more trending repositories</a><div id="later"></div><div class="markdown-body" id="user-copy">Trending repository</div></main>',
      '/feed'
    )
    expect(text('single')).toBe(locale.trending)
    expect(text('plural')).toBe(locale.trending)
    expect(text('more')).toBe(locale.trendingMore)
    document.getElementById('later')!.innerHTML = '<span id="dynamic">Trending repository</span>'
    await settle()
    expect(text('dynamic')).toBe(locale.trending)
    expect(text('user-copy')).toBe('Trending repository')
    t.stop()
    expect(text('single')).toBe('Trending repository')
    expect(text('dynamic')).toBe('Trending repository')
  })

  it.each([
    ['The default, supported by all Git versions andtools.', 'More secure, but requires Git 2.30 or later andcompatible tools.'],
    ['The default, supported by all Git versions and tools.', 'More secure, but requires Git 2.30 or later and compatible tools.']
  ])('创建仓库的哈希说明译出，SHA 选项与表单值保持原文：%s', (defaultHelp, secureHelp) => {
    const t = start(
      `<fieldset><legend id="hash">Choose hash algorithm</legend><p id="hash-help">Choose how Git identifies objects in this repository. This cannot be changed after creation.</p><label><input type="radio" name="hash_algorithm" value="sha1"><strong id="sha1">SHA-1</strong><span id="default">${defaultHelp}</span></label><label><input type="radio" name="hash_algorithm" value="sha256"><strong id="sha256">SHA-256</strong><span id="secure">${secureHelp}</span></label></fieldset>`,
      '/new'
    )
    expect(text('hash')).toBe(locale.hash)
    expect(text('hash-help')).toBe(locale.hashHelp)
    expect(text('default')).toBe(locale.defaultHash)
    expect(text('secure')).toBe(locale.secureHash)
    expect(text('sha1')).toBe('SHA-1')
    expect(text('sha256')).toBe('SHA-256')
    expect(Array.from(document.querySelectorAll<HTMLInputElement>('input'), input => input.value)).toEqual(['sha1', 'sha256'])
    t.stop()
    expect(text('default')).toBe(defaultHelp)
    expect(text('secure')).toBe(secureHelp)
  })

  it('关注列表空状态与带链接的建议译出，链接保持原样', () => {
    const t = start(
      '<h2 id="empty">You’re not watching any repositories.</h2><p><a id="explore" href="/explore">Explore GitHub</a><span id="watch-help"> and watch the ones you’re interested.</span></p>',
      '/watching'
    )
    const link = document.getElementById('explore')!
    expect(text('empty')).toBe(locale.watchingEmpty)
    expect(text('watch-help')?.trim()).toBe(locale.watchingHelp)
    expect(link.getAttribute('href')).toBe('/explore')
    t.stop()
    expect(text('empty')).toBe('You’re not watching any repositories.')
    expect(text('watch-help')).toBe(' and watch the ones you’re interested.')
  })

  it('仓库列表查询错误译出，查询语法与搜索内容不变', () => {
    const t = start(
      `<query-builder><input id="query" value="admin:@me"></query-builder><h2 id="invalid">Invalid query</h2><p id="details">${INVALID_REPOSITORIES}</p>`,
      '/repos?q=admin%3A%40me'
    )
    expect(text('invalid')).toBe(locale.invalidQuery)
    expect(text('details')).toBe(locale.invalidRepositories)
    expect((document.getElementById('query') as HTMLInputElement).value).toBe('admin:@me')
    t.stop()
    expect(text('invalid')).toBe('Invalid query')
    expect(text('details')).toBe(INVALID_REPOSITORIES)
  })

  it('集合创建入口和活动日期排序译出，DevOps 技术名称保留', () => {
    const t = start(
      '<a id="create" href="/collections/new">Create a collection</a><button id="date">Date (latest)</button><button id="devops">DevOps</button>',
      '/collections'
    )
    expect(text('create')).toBe(locale.collection)
    expect(text('date')).toBe(locale.date)
    expect(text('devops')).toBe('DevOps')
    t.stop()
    expect(text('create')).toBe('Create a collection')
    expect(text('date')).toBe('Date (latest)')
  })

  it('即将举行的活动按最晚或最早日期排序，保留排序提交值', () => {
    // 实际 payload：latest 为 date_desc，soonest 为 date_asc；未来活动的最晚日期应是由远及近。
    const t = start(
      '<select name="sort"><option id="latest" value="date_desc">Date (latest)</option><option id="soonest" value="date_asc">Date (soonest)</option></select>',
      '/resources/events'
    )
    expect(text('latest')).toBe(locale.date)
    expect(text('soonest')).toBe(locale.dateSoonest)
    expect(document.querySelector<HTMLOptionElement>('#latest')?.value).toBe('date_desc')
    expect(document.querySelector<HTMLOptionElement>('#soonest')?.value).toBe('date_asc')
    t.stop()
    expect(text('latest')).toBe('Date (latest)')
    expect(text('soonest')).toBe('Date (soonest)')
  })

  it.each(['Where software is built', 'Build and ship software on a single, collaborative platform'])(
    '高级搜索的后备页面标题按路由译出且不影响账号页：%s',
    tagline => {
      const source = 'GitHub · ' + tagline
      const t = start('<h1 id="advanced">Advanced search</h1>', '/search/advanced?q=Sample+text+label%3A', source)
      expect(document.title).toBe(locale.advanced + ' · GitHub')
      expect(text('advanced')).toBe(locale.advanced)
      const url = new URL('https://github.com/orgs/octo-org/followers')
      expect(translateTitleText(source, text => matcher.translate(text, detectPages(url)), url.pathname, url.hostname)).toBe(source)
      expect(translateTitleText(source, () => undefined, '/search/advanced')).toBe(source)
      t.stop()
      expect(document.title).toBe(source)
    }
  )
})
