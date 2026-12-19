import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const TITLE = 'GitHub · Change is constant. GitHub keeps you ahead. · GitHub'
const HERO =
  '<h1 class="Intro__header_title___UJ-qc" aria-label="Software still starts  with you"><span class="line" aria-hidden="true" data-content="Software still starts"><span class="word" data-reveal-group="0">Software</span> <span class="word" data-reveal-group="1">still</span> <span class="word" data-reveal-group="2">starts</span></span><span class="line" aria-hidden="true" data-content=" with you"> <span class="word" data-reveal-group="3">with</span> <span class="word" data-reveal-group="4">you</span></span></h1>'
const QUOTE =
  "GitHub is one of the de facto tools that engineers want to use, and because of that, we don't have long, expensive onboarding periods or productivity gaps."

describe.each([
  { language: '简体', bundle: zhCN, hero: '软件创作依然始于你' },
  { language: '繁体', bundle: zhTW, hero: '軟體創作依然始於你' }
])('GitHub /home 营销首页正式语言包（$language）', locale => {
  let translator: Translator | undefined
  let originalHref: string
  let originalTitle: string

  function start(html: string): Translator {
    history.replaceState(null, '', '/home')
    document.body.innerHTML = '<main><react-app app-name="landing-pages" initial-path="/home">' + html + '</react-app></main>'
    expect(detectPages(new URL(location.href))).toEqual(['common'])
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    return translator
  }

  beforeEach(() => {
    originalHref = location.href
    originalTitle = document.title
  })

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    document.title = originalTitle
    history.replaceState(null, '', originalHref)
  })

  it('完整 SSR 首屏和浏览器标题翻译', () => {
    document.title = TITLE
    const t = start('<h1 id="title">Software still starts with you</h1>')
    expect($('#title').textContent).toBe(locale.hero)
    expect(document.title).toContain('GitHub')
    expect(document.title).toMatch(/[\u3400-\u9fff]/)
    expect(document.title).not.toContain('Change is constant')
    t.stop()
    expect($('#title').textContent).toBe('Software still starts with you')
    expect(document.title).toBe(TITLE)
  })

  it('实际动画首屏逐行合并，保留全部 word 节点、换行、标记及无障碍名称', () => {
    history.replaceState(null, '', '/home')
    document.body.innerHTML = '<main><react-app app-name="landing-pages" initial-path="/home">' + HERO + '</react-app></main>'
    const heading = $('h1')
    const lines = Array.from(heading.querySelectorAll('.line'))
    const words = Array.from(heading.querySelectorAll('.word'))
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    expect(heading.textContent?.replace(/\s+/g, '')).toBe(locale.hero)
    expect(heading.getAttribute('aria-label')).toBe(locale.hero)
    expect(Array.from(heading.querySelectorAll('.line'))).toEqual(lines)
    expect(Array.from(heading.querySelectorAll('.word'))).toEqual(words)
    expect(lines.map(line => line.getAttribute('data-content'))).toEqual(['Software still starts', ' with you'])
    expect(words.map(word => word.getAttribute('data-reveal-group'))).toEqual(['0', '1', '2', '3', '4'])
    expect(lines.every(line => line.getAttribute('aria-hidden') === 'true')).toBe(true)
    translator.stop()
    expect(heading.outerHTML).toBe(HERO)
  })

  it('动画脚本晚插入后重译，停止时还原最新英文结构', async () => {
    const t = start('<div id="root"></div>')
    $('#root').innerHTML = HERO
    await settle()
    const heading = $('h1')
    expect(heading.textContent?.replace(/\s+/g, '')).toBe(locale.hero)
    expect(heading.getAttribute('aria-label')).toBe(locale.hero)
    $('#root').innerHTML = HERO
    await settle()
    const current = $('h1')
    expect(current).not.toBe(heading)
    expect(current.textContent?.replace(/\s+/g, '')).toBe(locale.hero)
    t.stop()
    expect(current.outerHTML).toBe(HERO)
  })

  it('产品入口、导览和客户案例营销正文翻译，链接原样', () => {
    const phrases = [
      'Let Copilot handle the models',
      'Copilot Fusion selects or combines models to balance quality, speed, and cost for the task.',
      'Product walkthrough',
      'Review changes',
      'Direct the fix',
      'Check the results',
      'Approve and merge',
      'See it shipped',
      'Repository hosting, code review, and collaboration',
      'AI coding agent for tasks, projects, and automated work',
      'More ways to use GitHub',
      'Quality analysis, fixes, and enforcement',
      'Vulnerability detection and response',
      'Secret scanning and leak prevention',
      'Cloud development environments',
      'Figma streamlines development and strengthens security',
      'Mercedes-Benz standardizes source code and automates onboarding',
      'Mercado Libre cuts coding time by 50%with GitHub Copilot',
      'Every project adds something new to the community. Explore what developers are building across GitHub, then create an account and contribute your own.'
    ]
    const t = start(phrases.map((phrase, i) => '<a id="phrase-' + i + '" href="/customer-stories/figma">' + phrase + '</a>').join(''))
    phrases.forEach((phrase, i) => {
      expect($('#phrase-' + i).textContent).not.toBe(phrase)
      expect($('#phrase-' + i).textContent).toMatch(/[\u3400-\u9fff]/)
      expect($('#phrase-' + i).getAttribute('href')).toBe('/customer-stories/figma')
    })
    t.stop()
    phrases.forEach((phrase, i) => expect($('#phrase-' + i).textContent).toBe(phrase))
  })

  it.each([
    ['See plans and pricing', '查看方案与定价', '查看方案與定價', '/pricing'],
    ['Explore Actions', '探索 GitHub 操作', '探索 GitHub 動作', '/features/actions'],
    ['Explore Code Quality', '探索代码质量', '探索程式碼品質', '/features/code-quality'],
    ['Start Enterprise free trial', '开始免费试用企业版', '開始免費試用企業版', '/enterprise/trial']
  ])('首页 CTA 精确翻译并保留目标和节点：%s', (source, cn, tw, href) => {
    const html =
      '<a id="cta" href="' + href + '"><span class="Primer_Brand__Button-module__Button--label___qrkyz">' + source + '</span></a>'
    const t = start(html)
    const anchor = $('#cta')
    const label = $('#cta span')
    expect(label.textContent).toBe(locale.language === '简体' ? cn : tw)
    expect(anchor.getAttribute('href')).toBe(href)
    t.stop()
    expect($('#cta')).toBe(anchor)
    expect($('#cta span')).toBe(label)
    expect(anchor.outerHTML).toBe(html)
  })

  it('首页原生客户引言和职务翻译，人名、公司和组件不变', () => {
    const html =
      '<figure data-testid="Testimonial" class="Primer_Brand__Testimonial-module__Testimonial___kxB6R"><div data-testid="Testimonial__quoteWrapper"><blockquote><span>' +
      QUOTE +
      '</span></blockquote></div><figcaption><span class="Primer_Brand__Testimonial-module__Testimonial-from___XLpqj">Rob Witoff</span><span class="Primer_Brand__Testimonial-module__Testimonial-position____jQ17">CTO, Coinbase</span></figcaption></figure>'
    const t = start(html)
    expect($('blockquote').textContent).not.toBe(QUOTE)
    expect($('blockquote').textContent).toMatch(/[\u3400-\u9fff]/)
    expect($('[class*="Testimonial-position"]').textContent).toContain('Coinbase')
    expect($('[class*="Testimonial-position"]').textContent).toMatch(/[\u3400-\u9fff]/)
    expect($('[class*="Testimonial-from"]').textContent).toBe('Rob Witoff')
    t.stop()
    expect($('figure').outerHTML).toBe(html)
  })

  it.each([
    ['repo forked', 'from', 'from'],
    ['repo starred', 'by', 'by'],
    ['push', 'from', 'push'],
    ['pull request', 'from', 'Open'],
    ['branch merged', 'from', 'security']
  ])('动态活动界面翻译、同名用户名保持原文：%s', (action, preposition, actor) => {
    const html =
      '<span class="DataMarquee__event_label__abc"><span class="DataMarquee__event_label_text__abc"><span id="action">' +
      action +
      '</span> <span id="preposition">' +
      preposition +
      '</span> <span id="actor">' +
      actor +
      '</span></span></span><a id="repository" href="/octocat/Open" class="RepositoryName__abc"><span>octocat</span> / <span id="repository-name">Open</span></a><p id="outside">from</p>'
    const t = start(html)
    expect($('#action').textContent).not.toBe(action)
    expect($('#action').textContent).toMatch(/[\u3400-\u9fff]/)
    expect($('#preposition').textContent).not.toBe(preposition)
    expect($('#actor').textContent).toBe(actor)
    expect($('#repository-name').textContent).toBe('Open')
    expect($('#repository').getAttribute('href')).toBe('/octocat/Open')
    expect($('#outside').textContent).toBe('from')
    t.stop()
    expect($('react-app').innerHTML).toBe(html)
  })

  it('动态客户评价序号和总数的无障碍名称翻译，更新与还原保留数值', async () => {
    const t = start('<button id="jump" aria-label="Go to testimonial 12"></button><div id="count" aria-label="Testimonial 12 of 25"></div>')
    const jump = $('#jump')
    const count = $('#count')
    expect(jump.getAttribute('aria-label')).toBe(locale.language === '简体' ? '转到第 12 条客户评价' : '前往第 12 則客戶評價')
    expect(count.getAttribute('aria-label')).toBe(locale.language === '简体' ? '客户评价 12 / 25' : '客戶評價 12 / 25')
    jump.setAttribute('aria-label', 'Go to testimonial 3')
    count.setAttribute('aria-label', 'Testimonial 3 of 8')
    await settle()
    expect(jump.getAttribute('aria-label')).toContain('3')
    expect(jump.getAttribute('aria-label')).not.toContain('Go to testimonial')
    expect(count.getAttribute('aria-label')).toBe(locale.language === '简体' ? '客户评价 3 / 8' : '客戶評價 3 / 8')
    t.stop()
    expect(jump.getAttribute('aria-label')).toBe('Go to testimonial 3')
    expect(count.getAttribute('aria-label')).toBe('Testimonial 3 of 8')
  })

  it('精选仓库新增星标数支持动态数量、千分位与单复数，用户描述不改写', async () => {
    const t = start(
      '<p id="stars" class="RepositoryStars__rtQAbq">1,234 new stars this week</p><p id="star" class="RepositoryStars__rtQAbq">1 new star this week</p><p id="description" class="RepositoryDescription__XmIaio">1,234 new stars this week</p>'
    )
    expect($('#stars').textContent).toBe(locale.language === '简体' ? '本周新增 1,234 个星标' : '本週新增 1,234 個星號')
    expect($('#star').textContent).toBe(locale.language === '简体' ? '本周新增 1 个星标' : '本週新增 1 個星號')
    expect($('#description').textContent).toBe('1,234 new stars this week')
    $('#stars').firstChild!.textContent = '2,345 new stars this week'
    await settle()
    expect($('#stars').textContent).toBe(locale.language === '简体' ? '本周新增 2,345 个星标' : '本週新增 2,345 個星號')
    t.stop()
    expect($('#stars').textContent).toBe('2,345 new stars this week')
    expect($('#star').textContent).toBe('1 new star this week')
  })

  it('用户 Markdown、代码、编辑值、仓库名称和仓库描述保持原文', () => {
    const phrase = 'Let Copilot handle the models'
    const t = start(
      '<p id="ui">' +
        phrase +
        '</p>' +
        '<div class="markdown-body"><h2 id="markdown">' +
        phrase +
        '</h2></div>' +
        '<pre><code id="code">' +
        phrase +
        '</code></pre>' +
        '<input id="input" value="' +
        phrase +
        '">' +
        '<div><a id="repo" data-hovercard-type="repository" href="/octocat/Software">octocat / Software</a>' +
        '<p id="description" class="RepositoryDescription__XmIaio">' +
        phrase +
        '</p></div>' +
        '<div class="notranslate"><p id="excluded">' +
        phrase +
        '</p></div>'
    )
    expect($('#ui').textContent).not.toBe(phrase)
    for (const id of ['markdown', 'code', 'description', 'excluded']) expect($('#' + id).textContent).toBe(phrase)
    expect(($('input') as HTMLInputElement).value).toBe(phrase)
    expect($('#repo').textContent).toBe('octocat / Software')
    expect($('#repo').getAttribute('href')).toBe('/octocat/Software')
    t.stop()
    expect($('#ui').textContent).toBe(phrase)
  })
})
