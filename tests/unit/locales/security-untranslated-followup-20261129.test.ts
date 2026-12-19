import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const CODE_SCANNING_URL = 'https://github.com/octo-org/hello-world/security/code-scanning/29'
const ADVISORY_URL = 'https://github.com/octo-org/hello-world/security/advisories/GHSA-m47w-m673-45c7'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    values: [
      '位于分支',
      '误报',
      '安全',
      '漏洞',
      '正在加载...',
      '没有跟踪链接',
      '仅显示应用程序代码中的警报',
      '工作流未声明权限',
      'HTML 过滤正则表达式不当',
      '多字符净化不完整',
      '使用临时专用复刻协作修复此公告涉及的漏洞。',
      '请编辑公告并列出受影响的版本。',
      '告知用户可安全更新的选项。',
      '机密。仅维护者可见此评论。'
    ]
  },
  {
    name: '繁体',
    bundle: zhTW,
    values: [
      '位於分支',
      '誤報',
      '安全',
      '漏洞',
      '正在載入...',
      '沒有追蹤連結',
      '僅顯示應用程式碼中的警示',
      '工作流程未宣告權限',
      'HTML 篩選正規表示式不當',
      '多字元淨化不完整',
      '使用臨時私人分叉協作修補此公告涉及的漏洞。',
      '請編輯公告並列出受影響的版本。',
      '告知使用者可安全更新的選項。',
      '機密。只有維護者可看到此留言。'
    ]
  }
] as const)('安全页面补遗（$name）', ({ bundle, values }) => {
  const matcher = createMatcher(bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', '/')
  })

  function translatePage(url: string, html: string): void {
    history.replaceState({}, '', new URL(url).pathname)
    document.body.innerHTML = html
    const pages = detectPages(new URL(url))
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  it('覆盖扫描状态、规则名称与规则标签，只在固定安全界面翻译', () => {
    const sources = [
      'on branch',
      'false positive',
      'security',
      'vulnerability',
      'loading...',
      'has no tracking links',
      'Only show alerts in application code',
      'Workflow does not contain permissions',
      'Bad HTML filtering regexp',
      'Incomplete multi-character sanitization'
    ]
    const pages = detectPages(new URL(CODE_SCANNING_URL))
    sources.forEach((source, index) => {
      expect(matcher.translate(source, pages)).toBe(values[index])
    })
    expect(matcher.translateRaw('on branch ', pages)).toBe(values[0] + ' ')

    const sourceNodes = sources.map((source, index) => '<span id="source-' + index + '">' + source + '</span>').join('')
    translatePage(
      CODE_SCANNING_URL,
      '<div>' +
        sourceNodes +
        '<span class="IssueLabel" id="user-security-label">security</span>' +
        '<span class="IssueLabel" id="user-vulnerability-label">vulnerability</span>' +
        '<span class="IssueLabel" id="user-label">custom security</span>' +
        '<div class="markdown-body"><p id="comment">security vulnerability false positive</p></div></div>'
    )
    sources.forEach((_, index) => {
      expect(document.getElementById('source-' + index)?.textContent).toBe(values[index])
    })
    expect(document.getElementById('user-security-label')?.textContent).toBe('security')
    expect(document.getElementById('user-vulnerability-label')?.textContent).toBe('vulnerability')
    expect(document.getElementById('user-label')?.textContent).toBe('custom security')
    expect(document.getElementById('comment')?.textContent).toBe('security vulnerability false positive')
    translator?.stop()
  })

  it('其他页面的同名议题标签仍保留用户原文', () => {
    translatePage(
      'https://github.com/octo-org/hello-world/issues/1',
      '<span class="IssueLabel" id="security-label">security</span><span class="IssueLabel" id="vulnerability-label">vulnerability</span>'
    )
    expect(document.getElementById('security-label')?.textContent).toBe('security')
    expect(document.getElementById('vulnerability-label')?.textContent).toBe('vulnerability')
  })

  it('公告界面翻译协作提示，不改写公告正文', () => {
    const sources = [
      'Use the temporary private fork to collaborate on a patch for this advisory.',
      'Please edit the advisory and list affected version(s).',
      'Notify your users of safe update options.',
      'Confidential. Only maintainers will see this comment.'
    ]
    const pages = detectPages(new URL(ADVISORY_URL))
    sources.forEach((source, index) => expect(matcher.translate(source, pages)).toBe(values[index + 10]))
    const sourceNodes = sources.map((source, index) => '<p id="advisory-' + index + '">' + source + '</p>').join('')
    translatePage(
      ADVISORY_URL,
      '<section>' + sourceNodes + '<div class="markdown-body"><p id="advisory-body">' + sources[0] + '</p></div></section>'
    )
    sources.forEach((_, index) => {
      expect(document.getElementById('advisory-' + index)?.textContent).toBe(values[index + 10])
    })
    expect(document.getElementById('advisory-body')?.textContent).toBe(sources[0])
  })

  it('按真实公告组件结构翻译链接说明、前导破折号和拆分的机密提示', () => {
    translatePage(
      ADVISORY_URL,
      '<react-partial partial-name="repository-advisory-overview">' +
        '<p id="linked-patch">Use <a id="private-fork" href="/octo-org/hello-world-ghsa-abcd-1234-wxyz">the temporary private fork</a> to collaborate on a patch for this advisory.</p>' +
        '<div class="branch-action-item"><span id="required-info">— Please edit the advisory and list affected version(s).</span></div>' +
        '<div class="branch-action-item"><span id="safe-update">— Notify your users of safe update options.</span></div>' +
        '<label id="confidential-checkbox"><input type="checkbox"><strong id="confidential-title">Confidential.</strong> <span id="confidential-description">Only maintainers will see this comment.</span></label>' +
        '</react-partial>'
    )

    expect(document.getElementById('linked-patch')?.textContent).toBe(
      bundle === zhCN ? '使用临时专用复刻协作修复此公告涉及的漏洞。' : '使用臨時私人分叉協作修補此公告涉及的漏洞。'
    )
    expect(document.getElementById('private-fork')?.textContent).toBe(bundle === zhCN ? '临时专用复刻' : '臨時私人分叉')
    expect(document.getElementById('required-info')?.textContent).toBe(
      bundle === zhCN ? '— 请编辑公告并列出受影响的版本。' : '— 請編輯公告並列出受影響的版本。'
    )
    expect(document.getElementById('safe-update')?.textContent).toBe(
      bundle === zhCN ? '— 告知用户可安全更新的选项。' : '— 告知使用者可安全更新的選項。'
    )
    expect(document.getElementById('confidential-title')?.textContent).toBe(bundle === zhCN ? '机密。' : '機密。')
    expect(document.getElementById('confidential-description')?.textContent).toBe(
      bundle === zhCN ? '仅维护者可见此评论。' : '只有維護者可看到此留言。'
    )

    translator?.stop()
    expect(document.getElementById('linked-patch')?.textContent).toBe(
      'Use the temporary private fork to collaborate on a patch for this advisory.'
    )
    expect(document.getElementById('required-info')?.textContent).toBe('— Please edit the advisory and list affected version(s).')
    expect(document.getElementById('safe-update')?.textContent).toBe('— Notify your users of safe update options.')
    expect(document.getElementById('confidential-title')?.textContent).toBe('Confidential.')
    expect(document.getElementById('confidential-description')?.textContent).toBe('Only maintainers will see this comment.')
  })
})
