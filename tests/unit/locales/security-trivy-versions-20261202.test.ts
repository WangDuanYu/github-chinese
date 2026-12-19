import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const PATH = '/setube/github-chinese/security/code-scanning/13'

function message(fixed: string): string {
  return (
    '\n    Package: cross-spawn<br>\nInstalled Version: 7.0.6<br>\nVulnerability CVE-2026-137199<br>\nSeverity: CRITICAL<br>\nFixed Version: ' +
    fixed +
    '<br>\nLink: <a href="https://avd.aquasec.com/nvd/cve-2026-137199" rel="nofollow">CVE-2026-137199</a>\n  '
  )
}

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    pkg: '软件包：',
    installed: '已安装版本：',
    severity: '严重性：严重',
    fixed: '已修复版本：',
    link: '链接：'
  },
  { name: '繁体', bundle: zhTW, pkg: '套件：', installed: '已安裝版本：', severity: '嚴重性：重大', fixed: '已修正版本：', link: '連結：' }
])('Trivy 多个和缺失修复版本（$name）', locale => {
  let translator: Translator | undefined
  afterEach(() => {
    translator?.stop()
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  it.each(['7.1.0, 6.0.7', '7.1.2', ''])('真实警报结构翻译所有字段并保留版本列表和链接：%s', async fixed => {
    history.replaceState({}, '', PATH)
    const original = message(fixed)
    document.body.innerHTML =
      '<div class="js-file-line-container blob-wrapper data-type-json"><table class="tab-size js-highlight-code-snippet-columns"><tbody><tr><td class="border-top border-bottom"><aside class="color-bg-default p-2 tmp-pl-3 text-small color-border-danger-emphasis"><div class="text-mono code-scanning-font-size-inherit cs-message color-fg-muted" id="message">' +
      original +
      '</div></aside></td></tr></tbody></table></div><div class="markdown-body" id="user-body">' +
      original +
      '</div><pre id="code">Package: cross-spawn</pre>'
    const element = document.getElementById('message')!
    const link = element.querySelector('a')!
    const breaks = [...element.querySelectorAll('br')]
    const userBody = document.getElementById('user-body')!.innerHTML
    translator = createTranslator({ matcher: createMatcher(locale.bundle), host: window })
    translator.start()
    const translated = () => {
      const text = element.textContent!
      expect(text).toContain(locale.pkg + 'cross-spawn')
      expect(text).toContain(locale.installed + '7.0.6')
      expect(text).toContain('漏洞 CVE-2026-137199')
      expect(text).toContain(locale.severity)
      expect(text).toContain(locale.fixed + fixed)
      expect(text).toContain(locale.link)
      expect(element.querySelector('a')).toBe(link)
      expect(link.getAttribute('href')).toBe('https://avd.aquasec.com/nvd/cve-2026-137199')
      expect([...element.querySelectorAll('br')]).toEqual(breaks)
      expect(document.getElementById('user-body')!.innerHTML).toBe(userBody)
      expect(document.getElementById('code')!.textContent).toBe('Package: cross-spawn')
    }
    translated()
    document.body.append(document.createElement('span'))
    await settle()
    translated()
    translator.stop()
    expect(element.innerHTML).toBe(original)
  })
})
