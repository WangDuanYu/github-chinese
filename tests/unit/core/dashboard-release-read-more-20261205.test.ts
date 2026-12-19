import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from './helpers'

const releaseCard = (cardType: string, body = '') => {
  const metadata = JSON.stringify({ payload: { feed_card: { card_type: cardType } } }).replaceAll('"', '&quot;')
  return (
    '<article class="js-feed-item-component" data-hydro-view="' +
    metadata +
    '"><div class="markdown-body" id="release-body">' +
    body +
    '</div></article>'
  )
}

const readMoreLink =
  '<p>Release summary <a href="/octocat/project/releases/tag/v1.0.0"><span id="release-more">Read more</span></a></p>' +
  '<p>User text: Read more</p>' +
  '<p><a href="https://example.com/releases/tag/v1.0.0">Read more</a></p>'

describe.each([
  { name: '简体', bundle: zhCN, translated: '阅读更多' },
  { name: '繁体', bundle: zhTW, translated: '閱讀更多' }
])('首页发行版卡片中的 Read more（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  function start(cards: string, path = '/'): Translator {
    history.replaceState(null, '', path)
    document.body.innerHTML =
      cards + '<div class="markdown-body" id="ordinary-markdown"><a href="/octocat/project/releases/tag/v1.0.0">Read more</a></div>'
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('仅翻译发行版卡片里的原生发行版链接，保留其他 Markdown 文本', () => {
    const t = start(releaseCard('PUBLISHED_RELEASE', readMoreLink) + releaseCard('STARRED_REPOSITORY', readMoreLink))
    expect($('#release-more').textContent).toBe(locale.translated)
    expect($('#release-body').querySelectorAll('p')[1]?.textContent).toBe('User text: Read more')
    expect($('#release-body').querySelectorAll('a')[1]?.textContent).toBe('Read more')
    expect(document.querySelectorAll('.js-feed-item-component')[1]?.querySelector('#release-more')?.textContent).toBe('Read more')
    expect($('#ordinary-markdown').textContent).toBe('Read more')
    t.stop()
    expect($('#release-more').textContent).toBe('Read more')
  })

  it('动态插入时翻译，卡片类型变化时还原，停用后保持原文', async () => {
    const t = start('')
    document.body.insertAdjacentHTML('afterbegin', releaseCard('PUBLISHED_RELEASE'))
    await settle()
    $('#release-body').innerHTML = readMoreLink
    await settle()
    expect($('#release-more').textContent).toBe(locale.translated)

    const card = $('.js-feed-item-component')
    const metadata = JSON.parse(card.getAttribute('data-hydro-view')!) as { payload: { feed_card: { card_type: string } } }
    metadata.payload.feed_card.card_type = 'STARRED_REPOSITORY'
    card.setAttribute('data-hydro-view', JSON.stringify(metadata))
    await settle()
    expect($('#release-more').textContent).toBe('Read more')

    t.stop()
    expect($('#release-more').textContent).toBe('Read more')
  })

  it('仅翻译合并拉取请求卡片中由 hydro 标记的正文展开链接', async () => {
    const mergedBody =
      '<p><a id="merged-pr-more" data-hovercard-type="pull_request" data-hovercard-url="/setube/vue-idle-xiuxian/pull/25/hovercard" ' +
      'data-hydro-click="{&quot;payload&quot;:{&quot;click_target&quot;:&quot;pull_request_body&quot;}}" ' +
      'href="/setube/vue-idle-xiuxian/pull/25">Read more</a></p>' +
      '<p>Read more</p>' +
      '<p><a id="unmarked-pr-more" data-hovercard-type="pull_request" href="/setube/vue-idle-xiuxian/pull/26">Read more</a></p>'
    const t = start(releaseCard('MERGED_PULL_REQUEST', mergedBody) + releaseCard('STARRED_REPOSITORY', mergedBody))
    expect($('#merged-pr-more').textContent).toBe(locale.translated)
    expect($('#release-body').querySelectorAll('p')[1]?.textContent).toBe('Read more')
    expect($('#unmarked-pr-more').textContent).toBe('Read more')
    expect(document.querySelectorAll('.js-feed-item-component')[1]?.querySelector('#merged-pr-more')?.textContent).toBe('Read more')

    const card = document.querySelector<HTMLElement>('.js-feed-item-component')!
    const metadata = JSON.parse(card.getAttribute('data-hydro-view')!) as { payload: { feed_card: { card_type: string } } }
    metadata.payload.feed_card.card_type = 'STARRED_REPOSITORY'
    card.setAttribute('data-hydro-view', JSON.stringify(metadata))
    await settle()
    expect($('#merged-pr-more').textContent).toBe('Read more')

    t.stop()
  })
  it('在 GitHub 动态流 /feed 中翻译合并拉取请求卡片的展开链接', () => {
    const mergedBody =
      '<section class="comment-body markdown-body"><a id="feed-pr-more" data-hovercard-type="pull_request" ' +
      'data-hydro-click="{&quot;payload&quot;:{&quot;click_target&quot;:&quot;pull_request_body&quot;}}" ' +
      'href="/setube/project/pull/25">Read more</a></section>'
    start(releaseCard('MERGED_PULL_REQUEST', mergedBody), '/feed')

    expect($('#feed-pr-more').textContent).toBe(locale.translated)

    translator?.stop()
  })
})
