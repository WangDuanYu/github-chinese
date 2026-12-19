import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const CASES = [
  {
    id: 23,
    title: 'Relative Path Traversal',
    description:
      'The product uses external input to construct a pathname that should be within a restricted directory, but it does not properly neutralize sequences such as .. that can resolve to a location that is outside of that directory.',
    cn: ['相对路径遍历', '产品使用外部输入构造本应位于受限目录内的路径名，但未正确处理 .. 等可能解析到该目录之外位置的序列。'],
    tw: ['相對路徑周遊', '產品使用外部輸入建構本應位於受限目錄內的路徑名稱，但未正確處理 .. 等可能解析至該目錄以外位置的序列。']
  },
  {
    id: 80,
    title: 'Improper Neutralization of Script-Related HTML Tags in a Web Page',
    description:
      'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes special characters such as <, >, and & that could be interpreted as web-scripting elements when they are sent to a downstream component that processes web pages.',
    cn: [
      '网页中脚本相关 HTML 标签处理不当',
      '产品接收来自上游组件的输入，但未处理或未正确处理 <、> 和 & 等特殊字符，导致它们在发送给处理网页的下游组件时可能被解释为网页脚本元素。'
    ],
    tw: [
      '網頁中指令碼相關 HTML 標籤處理不當',
      '產品接收來自上游元件的輸入，但未處理或未正確處理 <、> 和 & 等特殊字元，導致它們在傳送至處理網頁的下游元件時可能被解譯為網頁指令碼元素。'
    ]
  }
] as const

/** 特殊字符按文字写入，符合 GitHub 弱点卡片的文本节点，不经 HTML 重新解释。 */
function card(weakness: (typeof CASES)[number]): HTMLElement {
  const details = document.createElement('details')
  details.dataset.component = 'AlertMetadataDetails'
  details.open = true
  details.innerHTML = '<summary></summary><div data-component="Stack"><h4><a></a></h4><span data-view-component="true"></span></div>'
  details.querySelector('summary')!.textContent = 'CWE-' + weakness.id
  const link = details.querySelector('a')!
  link.href = 'https://cwe.mitre.org/data/definitions/' + weakness.id + '.html'
  link.textContent = weakness.title
  details.querySelector('div > span')!.textContent = weakness.description
  return details
}

describe.each([
  { name: '简体', bundle: zhCN, expected: 'cn' as const },
  { name: '繁体', bundle: zhTW, expected: 'tw' as const }
])('CWE-23 / CWE-80 标准弱点补译：$name', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
  })

  function start(path = 'security/code-scanning/1'): void {
    const pages = detectPages(new URL('https://github.com/octo-org/hello-world/' + path))
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window, resolvePages: () => pages })
    translator.start()
  }

  it.each(['code-scanning/1', 'dependabot/1'])('%s 元数据卡片翻译名称和说明，保留编号、特殊字符、链接及节点', route => {
    const cards = CASES.map(card)
    document.body.append(...cards)
    const links = cards.map(item => item.querySelector('a')!)
    const descriptions = cards.map(item => item.querySelector('div > span')!)
    start('security/' + route)

    CASES.forEach((weakness, index) => {
      expect(links[index]!.textContent).toBe(weakness[locale.expected][0])
      expect(descriptions[index]!.textContent).toBe(weakness[locale.expected][1])
      expect(links[index]!.href).toBe('https://cwe.mitre.org/data/definitions/' + weakness.id + '.html')
      expect(cards[index]!.querySelector('summary')!.textContent).toBe('CWE-' + weakness.id)
      expect(cards[index]!.querySelector('a')).toBe(links[index])
      expect(cards[index]!.querySelector('div > span')).toBe(descriptions[index])
      expect(descriptions[index]!.childElementCount).toBe(0)
    })

    translator!.stop()
    CASES.forEach((weakness, index) => {
      expect(links[index]!.textContent).toBe(weakness.title)
      expect(descriptions[index]!.textContent).toBe(weakness.description)
    })
  })

  it('异步展开后翻译新增卡片，停用时还原英文', async () => {
    start()
    const item = card(CASES[0])
    document.body.append(item)
    await settle()
    expect(item.querySelector('a')!.textContent).toBe(CASES[0][locale.expected][0])
    expect(item.querySelector('div > span')!.textContent).toBe(CASES[0][locale.expected][1])
    translator!.stop()
    expect(item.querySelector('a')!.textContent).toBe(CASES[0].title)
    expect(item.querySelector('div > span')!.textContent).toBe(CASES[0].description)
  })

  it('切换简繁时以原文重新查表', () => {
    const item = card(CASES[1])
    document.body.append(item)
    start()
    const expected = locale.expected === 'cn' ? 'tw' : 'cn'
    translator!.setLocale(createMatcher(expected === 'cn' ? zhCN : zhTW), expected === 'cn' ? 'zh-CN' : 'zh-TW')
    expect(item.querySelector('a')!.textContent).toBe(CASES[1][expected][0])
    expect(item.querySelector('div > span')!.textContent).toBe(CASES[1][expected][1])
  })

  it('评论、公告正文、源代码和显式忽略区内的仿制卡片保持原文', () => {
    for (const [tag, attribute, value] of [
      ['div', 'class', 'markdown-body'],
      ['div', 'class', 'comment-body'],
      ['div', 'class', 'blob-code-inner'],
      ['pre', 'class', ''],
      ['div', 'translate', 'no']
    ] as const) {
      const container = document.createElement(tag)
      container.setAttribute(attribute, value)
      container.append(...CASES.map(card))
      document.body.append(container)
    }
    const original = document.body.innerHTML
    start()
    expect(document.body.innerHTML).toBe(original)
  })

  it('其他页面或元数据卡片外不将标准文字当作界面翻译', () => {
    document.body.append(...CASES.map(card))
    start('issues/1')
    CASES.forEach((weakness, index) => {
      expect(document.querySelectorAll('h4 a')[index]!.textContent).toBe(weakness.title)
      expect(document.querySelectorAll('div > span')[index]!.textContent).toBe(weakness.description)
    })
    translator!.stop()
    document.body.replaceChildren()
    for (const weakness of CASES) {
      const paragraph = document.createElement('p')
      paragraph.textContent = weakness.title + ': ' + weakness.description
      document.body.append(paragraph)
    }
    const original = document.body.innerHTML
    start()
    expect(document.body.innerHTML).toBe(original)
  })
})
