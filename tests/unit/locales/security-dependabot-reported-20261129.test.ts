import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const SECURITY_PAGES = ['common', 'repository', 'security'] as const

describe.each([
  ['简体', zhCN, '在你的代码中发现漏洞', '升级', '以修复', '将', '升级到', '或更高版本。例如：'],
  ['繁体', zhTW, '在你的程式碼中發現漏洞', '升級', '以修正', '將', '升級到', '或更新版本。例如：']
] as const)('Dependabot 详情与列表反馈（%s）', (_name, bundle, vulnerability, upgrade, fix, to, version, later) => {
  const matcher = createMatcher(bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  it('漏洞来源标题只在安全页面翻译', () => {
    expect(matcher.translate('Vulnerability found in your code', SECURITY_PAGES)).toBe(vulnerability)
    expect(matcher.translate('Vulnerability found in your code', ['common', 'repository', 'issues'])).toBeUndefined()
  })

  it.each(['sample-package', '@scope/sample-package', 'sample.package'])('修复和版本前缀保留动态软件包名 %s', name => {
    expect(matcher.translate(`Upgrade ${name} to fix`, SECURITY_PAGES)).toBe(`${upgrade} ${name} ${fix}`)
    expect(matcher.translate(`Upgrade ${name} to version`, SECURITY_PAGES)).toBe(`${to} ${name} ${version}`)
    expect(matcher.translate(`Upgrade ${name} to fix`, ['common', 'repository', 'issues'])).toBeUndefined()
  })

  it.each(['Upgrade sample package to fix', 'Upgrade sample package to version', 'Upgrade sample-package to fix this issue'])(
    '不把普通说明误当作软件包升级前缀：%s',
    source => {
      expect(matcher.translate(source, SECURITY_PAGES)).toBeUndefined()
    }
  )

  it('真实详情页的分段前缀译出，保留警报链接、清单链接及版本元素，重绘与停用均正确', async () => {
    document.body.innerHTML = `
      <h2 class="f4 text-semibold mb-2 tmp-mb-2" id="fix">Upgrade sample-package to fix <a href="/octocat/Sample/security/dependabot?q=is%3Aopen+package%3Asample-package+manifest%3Apnpm-lock.yaml+has%3Apatch">1 Dependabot alert</a> in <a href="/octocat/Sample/blob/-/pnpm-lock.yaml">pnpm-lock.yaml</a></h2>
      <p id="version">Upgrade sample-package to version <span class="text-mono">2.80.0</span> or later. For example:</p>`
    const heading = document.querySelector('#fix')!
    const versionLine = document.querySelector('#version')!
    const prefix = heading.firstChild as Text
    const links = [...heading.querySelectorAll('a')]
    const hrefs = links.map(link => link.getAttribute('href'))
    const versionNode = versionLine.querySelector('span')!
    const originalHeading = heading.innerHTML
    const originalVersion = versionLine.innerHTML
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    expect(prefix.data).toBe(`${upgrade} sample-package ${fix} `)
    expect(links[0]?.textContent).toBe(_name === '简体' ? '1 个 Dependabot 警报' : '1 個 Dependabot 警示')
    expect(links[1]?.textContent).toBe('pnpm-lock.yaml')
    expect([...heading.querySelectorAll('a')]).toEqual(links)
    expect(links.map(link => link.getAttribute('href'))).toEqual(hrefs)
    expect(versionLine.textContent).toBe(`${to} sample-package ${version} 2.80.0 ${later}`)
    expect(versionLine.querySelector('span')).toBe(versionNode)
    expect(versionNode.textContent).toBe('2.80.0')

    prefix.data = 'Upgrade @scope/other-package to fix '
    await settle()
    expect(prefix.data).toBe(`${upgrade} @scope/other-package ${fix} `)
    translator.stop()
    expect(heading.innerHTML).toBe(originalHeading.replace('Upgrade sample-package to fix ', 'Upgrade @scope/other-package to fix '))
    expect(versionLine.innerHTML).toBe(originalVersion)
  })

  it('标题译出，公告正文与代码中的同形内容保持原文，停用后还原', () => {
    document.body.innerHTML = `
      <h2 id="source">Vulnerability found in your code</h2>
      <div class="markdown-body" id="advisory"><h2>Vulnerability found in your code</h2><p>Upgrade sample-package to fix <a href="#sample">1 Dependabot alert</a> in package-lock.json</p></div>
      <code id="code">Vulnerability found in your code</code>`
    const advisory = document.querySelector('#advisory')!
    const originalAdvisory = advisory.innerHTML
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    expect(document.querySelector('#source')?.textContent).toBe(vulnerability)
    expect(advisory.innerHTML).toBe(originalAdvisory)
    expect(document.querySelector('#code')?.textContent).toBe('Vulnerability found in your code')
    translator.stop()
    expect(document.querySelector('#source')?.textContent).toBe('Vulnerability found in your code')
    expect(advisory.innerHTML).toBe(originalAdvisory)
  })
})
