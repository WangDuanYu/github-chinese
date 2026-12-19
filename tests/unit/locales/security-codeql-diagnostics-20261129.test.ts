import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import {
  BUILD_MODES_HREF,
  CODEQL_DIAGNOSTICS_BODY,
  CODEQL_DIAGNOSTICS_PATH,
  DEPENDENCY_DESCRIPTION,
  GRADLE_PLUGIN,
  ORIGIN_DESCRIPTION,
  ORIGIN_SHORT_TITLE,
  ORIGIN_TITLE,
  QUALITY_TITLE,
  qualityHtml
} from '../../fixtures/security-codeql-diagnostics-20261129'
import { settle } from '../core/helpers'

describe.each([
  { name: '简体', bundle: zhCN, title: 'Java 分析质量较低', suite: '查询套件', extensions: '扩展' },
  { name: '繁体', bundle: zhTW, title: 'Java 分析品質偏低', suite: '查詢套件', extensions: '擴充功能' }
])('CodeQL 标准诊断（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)
  const text = (id: string): string => document.getElementById(id)!.textContent!.replace(/\s+/g, ' ').trim()

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
  })

  function start(html = CODEQL_DIAGNOSTICS_BODY, path = CODEQL_DIAGNOSTICS_PATH): Translator {
    window.history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  it('翻译标准诊断与字段，配置标识、查询套件值和扩展坐标保持原样', () => {
    start()
    expect(text('quality-title')).toBe(locale.title)
    expect(text('query-suite-label')).toBe(locale.suite)
    expect(text('extensions-label')).toBe(locale.extensions)
    for (const [id, source] of [
      ['configuration-label', 'language:java-kotlin'],
      ['configuration-value', '/language:java-kotlin'],
      ['query-suite-value', 'security-extended'],
      ['extension-value', 'codeql/java-queries (1.12.2)']
    ])
      expect(text(id!)).toBe(source)
    expect(text('status-count')).toMatch(/[13]/)
    expect(text('status-count')).not.toContain('warning')
    expect(text('status-count')).not.toContain('suggestions')
    expect(text('warning-count')).not.toContain('Warnings detected')
    expect(text('view-configuration')).not.toBe('View configuration')
    expect(text('loading-files')).not.toContain('Loading scanned files')
    for (const id of ['dependency-title', 'graph-title', 'no-build-title', 'dependency-description', 'no-build-description']) {
      expect(text(id)).toMatch(/[\u3400-\u9fff]/)
    }
  })

  it('完整翻译跨代码和链接的说明，保留指标、构建模式、插件节点与跳转地址', () => {
    const t = start()
    const autobuild = document.getElementById('autobuild')!
    const manual = document.getElementById('manual')!
    const plugin = document.getElementById('gradle-plugin')!
    const modes = document.getElementById('build-modes')!
    expect(text('quality-description')).not.toContain('Scanning Java code completed successfully')
    expect(text('quality-description')).not.toContain('Ideally these metrics')
    expect(
      text('quality-description')
        .match(/\d+(?:\.\d+)?\s*%/g)
        ?.map(value => value.replace(/\s/g, ''))
    ).toEqual(['60%', '85%', '80%', '85%'])
    expect(autobuild.textContent).toBe('autobuild')
    expect(manual.textContent).toBe('manual')
    expect(plugin.textContent).toBe(GRADLE_PLUGIN)
    expect(modes.getAttribute('href')).toBe(BUILD_MODES_HREF)
    expect(text('graph-description')).not.toContain('precise dependency information will be unavailable')
    expect(text('graph-description')).toContain(GRADLE_PLUGIN)
    expect(text('no-build-description')).toContain("'none'")
    expect(text('no-build-description')).toContain('Maven')
    expect(text('no-build-description')).toContain('Gradle')
    t.stop()
    expect(document.getElementById('autobuild')).toBe(autobuild)
    expect(document.getElementById('manual')).toBe(manual)
    expect(document.getElementById('gradle-plugin')).toBe(plugin)
    expect(document.getElementById('build-modes')).toBe(modes)
    expect(text('quality-title')).toBe(QUALITY_TITLE)
    expect(text('dependency-description')).toBe(DEPENDENCY_DESCRIPTION)
    expect(text('quality-description')).toContain('Ideally these metrics')
  })

  it('动态指标变化和服务器重绘仍翻译，关闭后还原最新的原文', async () => {
    const t = start()
    const quality = document.getElementById('quality-description')!
    quality.innerHTML = qualityHtml('72.5', '90', '81.25', '95')
    document.getElementById('quality-title')!.textContent = QUALITY_TITLE
    await settle()
    expect(text('quality-title')).toBe(locale.title)
    expect(text('quality-description')).not.toContain('Scanning Java code completed successfully')
    expect(
      text('quality-description')
        .match(/\d+(?:\.\d+)?\s*%/g)
        ?.map(value => value.replace(/\s/g, ''))
    ).toEqual(['72.5%', '90%', '81.25%', '95%'])
    t.stop()
    expect(quality.innerHTML).toBe(qualityHtml('72.5', '90', '81.25', '95'))
  })

  it('展开和收起按钮的真实分段结构两态均译出，切换双语不改代码节点', () => {
    const t = start()
    const more = document.getElementById('show-more')!
    const less = document.getElementById('show-less')!
    const button = document.getElementById('show-diagnostics')!
    const code = document.getElementById('autobuild')!
    expect(more.textContent).not.toContain('more')
    expect(less.textContent).not.toBe('less')
    more.hidden = true
    less.hidden = false
    t.flush()
    expect(less.textContent).toMatch(/[\u3400-\u9fff]/)
    t.setFeatures({ bilingual: true, bilingualStyle: 'inline' })
    expect(text('quality-title')).toContain(locale.title)
    expect(text('quality-title')).toContain(QUALITY_TITLE)
    expect(document.getElementById('autobuild')).toBe(code)
    expect(code.textContent).toBe('autobuild')
    expect(document.getElementById('show-diagnostics')).toBe(button)
    t.setFeatures({ bilingual: false })
    expect(text('quality-title')).toBe(locale.title)
    t.stop()
    expect(more.textContent).toBe('2 more')
    expect(less.textContent).toBe('less')
    expect(button.querySelector('.Button-label')!.firstChild!.textContent).toBe('Show ')
  })

  it('原始日志、用户正文、未知诊断与区域外同名标题保持原文', () => {
    start()
    expect(text('raw-log')).toBe(QUALITY_TITLE + ' ' + DEPENDENCY_DESCRIPTION)
    expect(text('user-body')).toBe(QUALITY_TITLE + DEPENDENCY_DESCRIPTION + ORIGIN_DESCRIPTION)
    expect(text('ordinary-title')).toBe(QUALITY_TITLE)
    expect(text('custom-title')).toBe('Custom diagnostic produced by build')
    expect(text('custom-description')).toBe('Unrecognized custom log output.')
  })

  it.each([ORIGIN_TITLE, ORIGIN_SHORT_TITLE])('CodeQL 标准 origin 规则页头和行内说明译出：%s', title => {
    const t = start(
      '<react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="origin-title">' +
        title +
        '</span></h1></react-partial><div class="js-file-line-container"><table><tbody><tr><td><aside class="code-scanning-alert-warning-message"><header><div id="origin-rule">' +
        title +
        '</div></header><div class="cs-message code-scanning-font-size-inherit" id="origin-description">' +
        ORIGIN_DESCRIPTION +
        '</div></aside></td></tr><tr><td class="blob-code-inner" id="origin-code">' +
        ORIGIN_DESCRIPTION +
        '</td></tr></tbody></table></div>',
      '/octo-org/hello-world/security/code-scanning/25'
    )
    expect(text('origin-title')).toMatch(/[\u3400-\u9fff]/)
    expect(text('origin-rule')).toBe(text('origin-title'))
    expect(text('origin-description')).toMatch(/[\u3400-\u9fff]/)
    expect(text('origin-code')).toBe(ORIGIN_DESCRIPTION)
    if (title === ORIGIN_TITLE) expect(text('origin-title')).toContain('postMessage')
    t.stop()
    expect(text('origin-title')).toBe(title)
    expect(text('origin-description')).toBe(ORIGIN_DESCRIPTION)
  })
})
