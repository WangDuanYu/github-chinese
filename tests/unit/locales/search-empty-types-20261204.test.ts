import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const tips = [
  ['pull requests', '可尝试以下提示查找更多拉取请求', '嘗試以下提示以找到更多拉取請求'],
  ['commits', '可尝试以下提示查找更多提交', '嘗試以下提示以找到更多提交'],
  ['packages', '可尝试以下提示查找更多软件包', '嘗試以下提示以找到更多套件'],
  ['wikis', '可尝试以下提示查找更多 Wiki', '嘗試以下提示以找到更多 Wiki'],
  ['marketplace', '可尝试以下提示查找更多市场应用', '嘗試以下提示以找到更多市集項目'],
  ['users', '可尝试以下提示查找更多用户', '嘗試以下提示以找到更多使用者'],
  ['topics', '可尝试以下提示查找更多主题', '嘗試以下提示以找到更多主題']
] as const

const source = (kind: string) => 'Try one of the tips below to find more ' + kind

describe.each([
  { name: '简体', bundle: zhCN, column: 1 },
  { name: '繁体', bundle: zhTW, column: 2 }
])('搜索空结果类型提示（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string): Translator {
    history.replaceState({}, '', '/search?q=repo%3Aoctocat%2Fexample+example&type=issues')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('覆盖七种已知类型并保持未知类型原文，停用后恢复', () => {
    const t = start(
      tips.map(([kind], index) => '<p id="tip-' + index + '">' + source(kind) + '</p>').join('') +
        '<p id="unknown">' +
        source('projects') +
        '</p>'
    )
    tips.forEach((row, index) => expect($('#tip-' + index).textContent).toBe(row[locale.column]))
    expect($('#unknown').textContent).toBe(source('projects'))
    t.stop()
    tips.forEach(([kind], index) => expect($('#tip-' + index).textContent).toBe(source(kind)))
  })

  it('异步挂载空结果面板及重建时继续翻译', async () => {
    const t = start('<main id="empty-results"></main>')
    for (const row of tips) {
      $('#empty-results').innerHTML = '<p data-component="Blankslate.Description" id="dynamic-tip">' + source(row[0]) + '</p>'
      await settle()
      expect($('#dynamic-tip').textContent).toBe(row[locale.column])
    }
    t.stop()
    expect($('#dynamic-tip').textContent).toBe(source('topics'))
  })

  it('切换搜索类型后复用同一文本节点，译文跟随新原文', async () => {
    const t = start('<p id="changing-tip">' + source('pull requests') + '</p>')
    const element = $('#changing-tip')
    const text = element.firstChild!
    for (const row of tips) {
      const type = row[0] === 'pull requests' ? 'pullrequests' : row[0]
      history.replaceState({}, '', '/search?q=repo%3Aoctocat%2Fexample+example&type=' + type)
      text.textContent = source(row[0])
      await settle()
      expect(element.textContent).toBe(row[locale.column])
      expect(element.firstChild).toBe(text)
    }
    t.stop()
    expect(element.textContent).toBe(source('topics'))
  })

  it('同文的用户结果标题、摘要、代码与搜索框内容保持原文', () => {
    const query = source('pull requests')
    const t = start(
      '<input id="query" value="' +
        query +
        '">' +
        '<div data-testid="results-list"><h3 class="search-title"><a id="result-title" href="/octocat/example">' +
        query +
        '</a></h3><div class="Content__example" id="summary">' +
        tips.map(([kind], index) => '<p id="user-tip-' + index + '">' + source(kind) + '</p>').join('') +
        '</div></div><pre id="code">' +
        source('packages') +
        '</pre><code id="inline-code">' +
        source('topics') +
        '</code>'
    )
    expect(($('#query') as HTMLInputElement).value).toBe(query)
    expect($('#result-title').textContent).toBe(query)
    expect($('#result-title').getAttribute('href')).toBe('/octocat/example')
    tips.forEach(([kind], index) => expect($('#user-tip-' + index).textContent).toBe(source(kind)))
    expect($('#code').textContent).toBe(source('packages'))
    expect($('#inline-code').textContent).toBe(source('topics'))
    t.stop()
    expect(($('#query') as HTMLInputElement).value).toBe(query)
  })
})
