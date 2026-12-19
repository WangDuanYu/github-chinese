import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createMatcher, normalizeText } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { RESOURCE_ARTICLE_PAGES } from '../../fixtures/resources-articles-20261201'
import { settle } from '../core/helpers'

type ArticlePage = (typeof RESOURCE_ARTICLE_PAGES)[number]
type Article = ArticlePage['articles'][number]
const bundles = { 'zh-CN': zhCN, 'zh-TW': zhTW } as const
let translator: Translator | undefined
let originalHref: string
let originalTitle: string

/** 与真实 React 卡片相同：链接位于 h3，摘要以 p 包含另一个富文本 p。 */
function renderCards(root: Element, articles: readonly Article[]): void {
  root.replaceChildren(
    ...articles.map(article => {
      const card = document.createElement('div')
      card.className = 'Primer_Brand__Card-module__Card___txAQX indexCard__6mKLOd'
      const heading = document.createElement('h3')
      const link = document.createElement('a')
      link.className = 'Primer_Brand__Card-module__Card__link___LyRm6'
      link.href = article.path
      link.textContent = article.heading
      heading.append(link)
      const description = document.createElement('p')
      description.className = 'Primer_Brand__Card-module__Card__description___6RhVF'
      const paragraph = document.createElement('p')
      paragraph.textContent = article.description
      description.append(paragraph)
      card.append(heading, description)
      return card
    })
  )
}

function expectTranslated(root: Element, page: ArticlePage): void {
  const links = root.querySelectorAll('h3 a')
  const paragraphs = root.querySelectorAll('p > p')
  expect(links).toHaveLength(page.articles.length)
  expect(paragraphs).toHaveLength(page.articles.length)
  page.articles.forEach((article, i) => {
    expect(links[i]?.textContent, `第 ${page.page} 页：${article.heading}`).toMatch(/[一-鿿]/)
    expect(links[i]?.getAttribute('href')).toBe(article.path)
    expect(normalizeText(paragraphs[i]!.textContent!), `第 ${page.page} 页摘要：${article.heading}`).not.toBe(
      normalizeText(article.description)
    )
    expect(paragraphs[i]?.textContent).toMatch(/[一-鿿]/)
  })
}

beforeEach(() => {
  originalHref = window.location.href
  originalTitle = document.title
})

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = originalTitle
  window.history.replaceState(null, '', originalHref)
})

describe.each(['zh-CN', 'zh-TW'] as const)('%s 资源文章全部分页', language => {
  function start(page: ArticlePage): Element {
    window.history.replaceState(null, '', page.initialPath)
    document.title = 'GitHub Articles • Technical Guides, Developer Insights & Best Practices · GitHub'
    document.body.innerHTML =
      `<main class="font-mktg"><react-app app-name="landing-pages" initial-path="${page.initialPath}">` +
      '<h1>GitHub Articles</h1><div id="cards"></div><nav aria-label="Pagination"><a id="next" href="/resources/articles?page=2">Next</a></nav></react-app></main>'
    const root = document.querySelector('#cards')!
    renderCards(root, page.articles)
    translator = createTranslator({ host: window, matcher: createMatcher(bundles[language]) })
    translator.start()
    return root
  }

  it.each(RESOURCE_ARTICLE_PAGES)('直接打开第 $page 页时翻译每篇文章标题与摘要，停用后还原', page => {
    const root = start(page)
    expect(document.title).not.toContain('Technical Guides')
    expect(document.querySelector('h1')?.textContent).toBe('GitHub 文章')
    expectTranslated(root, page)
    expect(document.querySelector('#next')?.getAttribute('href')).toBe('/resources/articles?page=2')
    translator!.stop()
    expect(Array.from(root.querySelectorAll('h3 a'), link => link.textContent)).toEqual(page.articles.map(article => article.heading))
    expect(Array.from(root.querySelectorAll('p > p'), paragraph => paragraph.textContent)).toEqual(
      page.articles.map(article => article.description)
    )
  })

  it('连续翻过全部分页并返回首页时，新加载的卡片持续翻译', async () => {
    const root = start(RESOURCE_ARTICLE_PAGES[0])
    for (const page of [...RESOURCE_ARTICLE_PAGES.slice(1), RESOURCE_ARTICLE_PAGES[0]]) {
      window.history.replaceState(null, '', page.initialPath)
      document.querySelector('react-app')!.setAttribute('initial-path', page.initialPath)
      renderCards(root, page.articles)
      const firstLink = root.querySelector('h3 a')!
      await settle()
      expectTranslated(root, page)
      expect(root.querySelector('h3 a')).toBe(firstLink)
    }
  })

  it('同名的用户标题、正文和代码仍保留原文', async () => {
    const page = RESOURCE_ARTICLE_PAGES[1]
    const root = start(page)
    const source = page.articles[0]
    const title = document.createElement('h2')
    title.className = 'markdown-title'
    title.textContent = source.heading
    const userContent = document.createElement('div')
    userContent.className = 'markdown-body'
    renderCards(userContent, page.articles)
    const original = userContent.textContent
    const code = document.createElement('code')
    code.textContent = source.description
    document.querySelector('main')!.append(title, userContent, code)
    await settle()
    expectTranslated(root, page)
    expect(title.textContent).toBe(source.heading)
    expect(userContent.textContent).toBe(original)
    expect(code.textContent).toBe(source.description)
  })
})
