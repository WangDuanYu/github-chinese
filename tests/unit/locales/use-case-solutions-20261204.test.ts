import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import zhCN from '../../../src/locales/zh-CN/common/use-case-solutions'
import zhTW from '../../../src/locales/zh-TW/common/use-case-solutions'

const ROUTES = [
  { path: '/solutions/use-case', title: 'GitHub Use Case Solutions | GitHub', headline: 'Explore GitHub solutions' },
  { path: '/solutions/use-case/app-modernization', title: 'App Modernization Solutions | GitHub', headline: 'Modernize your applications in days, not months' },
  { path: '/solutions/use-case/automate-simple-code-tasks', title: 'Automate repetitive tasks', headline: 'Backlog drag' },
  { path: '/solutions/use-case/improve-code-quality', title: 'Improve quality and maintainability', headline: 'Growing technical debt' },
  { path: '/solutions/use-case/devsecops', title: 'Unified DevSecOps Solutions Built for Security | GitHub', headline: 'The AI-powered DevSecOps platform' },
  { path: '/solutions/use-case/devops', title: 'Unified AI-Powered Platforms for DevOps Solutions | GitHub', headline: 'The unified platform for your DevOps lifecycle' },
  { path: '/solutions/use-case/ci-cd', title: 'A Complete CI/CD Solution for Software Development | GitHub', headline: 'The complete CI/CD solution' }
]
let translator: Translator | undefined

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
  history.replaceState({}, '', '/')
})

describe.each([
  { name: '简体中文', dictionary: zhCN },
  { name: '繁體中文', dictionary: zhTW }
])('使用场景解决方案页面（$name）', locale => {
  it.each(ROUTES)('$path 页面标题与已收录的可见文案均可翻译并还原', route => {
    history.replaceState({}, '', route.path)
    const table: Readonly<Record<string, string>> = locale.dictionary.static ?? {}
    const entries = Object.entries(table)
    const title: [string, string] = [route.title, table[route.title]!]
    expect(title[1], '该页面应包含可翻译的浏览器标题').toBeTruthy()
    document.title = title[0]
    document.body.innerHTML = `<main><h1>${route.headline}</h1>${entries.map(([source]) => `<p>${source}</p>`).join('')}</main>`
    const paragraphs = Array.from(document.querySelectorAll('main p'))
    const originals = paragraphs.map(node => node.textContent)

    translator = createTranslator({
      host: window,
      matcher: createMatcher([['common', locale.dictionary]])
    })
    translator.start()

    expect(document.title).toBe(title![1])
    expect(document.querySelector('h1')?.textContent).toBe(table[route.headline])
    for (const [index, [source, translation]] of entries.entries()) {
      expect(paragraphs[index]?.textContent, source).toBe(translation)
    }

    translator.stop()
    translator = undefined
    expect(document.title).toBe(title[0])
    expect(paragraphs.map(node => node.textContent)).toEqual(originals)
  })
})
