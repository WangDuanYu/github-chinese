import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const COMMUNITY_URL = new URL('https://github.com/setube/stackprism/graphs/community?period=last_year')
const CODE_SCANNING_URL = new URL(
  'https://github.com/setube/stackprism/security/code-scanning/tools/CodeQL/status/configurations/automatic/a6cb24c8ba37f0a28a0b6292647c90c7a52801e94029a1e730951829e240f7d1'
)

describe.each([
  {
    name: '简体中文',
    bundle: zhCN,
    visits: ['0 次匿名访问', '4 次已登录访问'],
    chartLabels: ['数量', '时间线'],
    loggedIn: '已登录',
    warning: '1 条警告',
    heading: '语法错误导致部分文件无法处理',
    parseError: (path: string) =>
      '处理 ' + path + ' 时发生解析错误，因此无法分析此文件。请使用 python -m py_compile 命令检查文件语法并更正无效语法。',
    updated: '更新于'
  },
  {
    name: '繁體中文',
    bundle: zhTW,
    visits: ['0 次匿名造訪', '4 次已登入造訪'],
    chartLabels: ['數量', '時間軸'],
    loggedIn: '已登入',
    warning: '1 則警告',
    heading: '語法錯誤導致部分檔案無法處理',
    parseError: (path: string) =>
      '處理 ' + path + ' 時發生剖析錯誤，因此無法分析此檔案。請使用 python -m py_compile 命令檢查檔案語法並更正無效語法。',
    updated: '更新於'
  }
])('补齐社区图、CodeQL 诊断和 Projects 列表翻译（$name）', expected => {
  const matcher = createMatcher(expected.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it('翻译社区访问量图表标签和带动态数量的图例', () => {
    const pages = detectPages(COMMUNITY_URL)
    expect(matcher.translate('Quantity', pages)).toBe(expected.chartLabels[0])
    expect(matcher.translate('Timeline', pages)).toBe(expected.chartLabels[1])
    expect(matcher.translate('logged in', pages)).toBe(expected.loggedIn)
    expect(matcher.translate('anonymous', pages)).toBe('匿名')
    expect(matcher.translate('0 anonymous visits', pages)).toBe(expected.visits[0])
    expect(matcher.translate('4 logged in visits', pages)).toBe(expected.visits[1])
    expect(matcher.translate('4 logged in visits. Explore the graph.', pages)).toBeUndefined()
  })

  it('翻译 CodeQL 单数警告及带文件路径的语法错误诊断', () => {
    const pages = detectPages(CODE_SCANNING_URL)
    const path = 'src/i18n/write_trans_temp.py'
    const source =
      'A parse error occurred while processing ' +
      path +
      ', and as a result this file could not be analyzed. ' +
      'Check the syntax of the file using the python -m py_compile command and correct any invalid syntax.'
    expect(matcher.translate('1 warning', pages)).toBe(expected.warning)
    expect(matcher.translate(source, pages)).toBe(expected.parseError(path))
    expect(matcher.translate('Could not process some files due to syntax errors', pages)).toBeUndefined()
    expect(matcher.translate(source.replace('invalid syntax.', 'errors.'), pages)).toBeUndefined()

    history.replaceState({}, '', CODE_SCANNING_URL.pathname)
    document.body.innerHTML =
      '<toggle-message><h4 id="diagnostic">Could not process some files due to syntax errors</h4>' +
      '<div class="cs-status-message" id="detail">' +
      source +
      '</div></toggle-message>'
    translator = createTranslator({ matcher, host: window, resolvePages: () => detectPages(new URL(location.href)) })
    translator.start()

    expect(document.getElementById('diagnostic')?.textContent).toBe(expected.heading)
    expect(document.getElementById('detail')?.textContent).toBe(expected.parseError(path))
  })

  it('/projects 列表中的小写 updated 状态有对应译文', () => {
    const pages = detectPages(new URL('https://github.com/projects'))
    expect(matcher.translate('updated', pages)).toBe(expected.updated)
    expect(matcher.translate('Updated recently', pages)).toBeUndefined()
  })

  it('异步诊断跨路径和命令节点翻译，路径更新、节点身份及还原不受影响', () => {
    const path = 'src/i18n/write_trans_temp.py'
    const command = 'python -m py_compile'
    const message = (file: string, compile: string): string =>
      'A parse error occurred while processing ' +
      file +
      ', and as a result this file could not be analyzed. ' +
      'Check the syntax of the file using the ' +
      compile +
      ' command and correct any invalid syntax.'
    history.replaceState({}, '', CODE_SCANNING_URL.pathname)
    document.body.innerHTML =
      '<toggle-message><div id="detail" class="cs-status-message"></div></toggle-message>' +
      '<div class="markdown-body" id="user-body">' +
      message('<code>' + path + '</code>', '<code>' + command + '</code>') +
      '</div>' +
      '<pre id="raw-log">' +
      message(path, command) +
      '</pre>'
    translator = createTranslator({ matcher, host: window })
    translator.start()
    const detail = document.getElementById('detail')!
    for (const layout of ['path', 'command', 'both', 'link']) {
      const file =
        layout === 'command'
          ? path
          : layout === 'link'
            ? '<a id="file" href="/setube/stackprism/blob/main/' + path + '">' + path + '</a>'
            : '<code id="file">' + path + '</code>'
      const compile = layout === 'path' ? command : '<code id="command">' + command + '</code>'
      const source = '<p class="md-paragraph">' + message(file, compile) + '</p>'
      detail.innerHTML = source
      const fileNode = document.getElementById('file')
      const commandNode = document.getElementById('command')
      const href = fileNode?.getAttribute('href')
      translator.flush()
      expect(detail.textContent).toBe(expected.parseError(path))
      expect(document.getElementById('file')).toBe(fileNode)
      expect(document.getElementById('command')).toBe(commandNode)
      if (fileNode) {
        expect(fileNode.textContent).toBe(path)
        expect(fileNode.getAttribute('href')).toBe(href)
        fileNode.firstChild!.textContent = 'src/another file.py'
        translator.flush()
        expect(detail.textContent).toBe(expected.parseError('src/another file.py'))
      }
      if (commandNode) expect(commandNode.textContent).toBe(command)
    }
    expect(document.getElementById('user-body')!.textContent).toBe(message(path, command))
    expect(document.getElementById('raw-log')!.textContent).toBe(message(path, command))
    translator.stop()
    expect(detail.textContent).toBe(message('src/another file.py', command))
    expect(document.getElementById('file')!.getAttribute('href')).toBe('/setube/stackprism/blob/main/' + path)
  })
})
