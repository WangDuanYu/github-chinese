import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const SECURITY_PAGES = ['common', 'repository', 'security'] as const
const COPY_LABELS = ['Copy Package', 'Copy Affected versions', 'Copy Patched version'] as const
const HELP_TEXT = 'Learn more about troubleshooting Dependabot errors'
const HELP_URL = 'https://docs.github.com/github/managing-security-vulnerabilities/troubleshooting-dependabot-errors'

const LOCALES = [
  {
    name: '简体',
    bundle: zhCN,
    copyLabels: ['复制软件包', '复制受影响的版本', '复制已修补的版本'],
    copied: '已复制！',
    detected: '检测于',
    create: '创建 Dependabot 安全更新',
    started: '已开始为 sharp 生成安全更新。',
    creating: '正在为 sharp 创建安全更新',
    creatingInline: '正在为以下软件包创建安全更新 sharp',
    progress: 'Dependabot 正在创建安全更新以修复 pnpm-lock.yaml 中 sharp 的 3 个 Dependabot 警报。',
    splitProgress: 'Dependabot 正在创建安全更新以修复 3 个 Dependabot 警报，涉及软件包 sharp，位于 pnpm-lock.yaml。',
    help: '了解如何排查 Dependabot 错误'
  },
  {
    name: '繁体',
    bundle: zhTW,
    copyLabels: ['複製套件', '複製受影響的版本', '複製已修補的版本'],
    copied: '已複製！',
    detected: '偵測於',
    create: '建立 Dependabot 安全性更新',
    started: '已開始為 sharp 產生安全性更新。',
    creating: '正在為 sharp 建立安全性更新',
    creatingInline: '正在為下列套件建立安全性更新 sharp',
    progress: 'Dependabot 正在建立安全性更新以修正 pnpm-lock.yaml 中 sharp 的 3 個 Dependabot 警示。',
    splitProgress: 'Dependabot 正在建立安全性更新以修正 3 個 Dependabot 警示，涉及套件 sharp，位於 pnpm-lock.yaml。',
    help: '了解 Dependabot 錯誤的疑難排解'
  }
] as const

function copyButton(label: string, index: number): string {
  return `<span class="MetadataCopyButton__HN4qph"><button data-component="IconButton" type="button" aria-labelledby="copy-${index}"><svg aria-hidden="true"></svg></button><span class="tooltip__XwO6MO prc-TooltipV2-Tooltip-tLeuB" data-direction="s" data-component="Tooltip" aria-label="${label}" aria-hidden="true" id="copy-${index}" popover="auto">${label}</span></span>`
}

describe.each(LOCALES)('Dependabot 操作与状态反馈（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  it('收录完整排错链接与复制提示，不依赖只匹配后半句的旧词条', () => {
    expect(matcher.translate(HELP_TEXT, SECURITY_PAGES)).toBe(locale.help)
    COPY_LABELS.forEach((source, index) => {
      expect(matcher.translate(source, SECURITY_PAGES)).toBe(locale.copyLabels[index])
    })
    expect(matcher.translate('Copied!', SECURITY_PAGES)).toBe(locale.copied)
  })

  it.each([
    ['@xmldom/xmldom', 'npm'],
    ['extract-zip', 'npm'],
    ['@isaacs/brace-expansion', 'npm'],
    ['example-package', 'Other ecosystem']
  ])('列表检测来源整段匹配并保留软件包 %s 与生态 %s', (name, ecosystem) => {
    expect(matcher.translate(`Detected in ${name} (${ecosystem})`, SECURITY_PAGES)).toBe(`${locale.detected} ${name} (${ecosystem})`)
    expect(matcher.translate(`Detected in ${name} (${ecosystem})`, ['common', 'repository', 'issues'])).toBeUndefined()
  })

  it.each([
    'Detected in sample package (npm)',
    'Detected in sharp (npm',
    'Detected in sharp (npm) and other packages',
    'Detected in sharp ()'
  ])('不匹配不完整来源或普通说明：%s', source => {
    expect(matcher.translate(source, SECURITY_PAGES)).toBeUndefined()
  })

  it('列表真实同节点检测来源可以动态更新，保留分隔符和软件包文字', async () => {
    document.body.innerHTML =
      '<span><span aria-hidden="true" data-component="Text">·&nbsp;</span><span id="detected">Detected in @xmldom/xmldom (npm)</span></span>'
    const detected = document.querySelector('#detected')!
    const separator = document.querySelector('[aria-hidden="true"]')!
    const originalSeparator = separator.innerHTML
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    expect(detected.textContent).toBe(`${locale.detected} @xmldom/xmldom (npm)`)
    expect(separator.innerHTML).toBe(originalSeparator)
    detected.textContent = 'Detected in @isaacs/brace-expansion (npm)'
    await settle()
    expect(detected.textContent).toBe(`${locale.detected} @isaacs/brace-expansion (npm)`)
    expect(document.querySelector('#detected')).toBe(detected)
    translator.stop()
    expect(detected.textContent).toBe('Detected in @isaacs/brace-expansion (npm)')
    expect(separator.innerHTML).toBe(originalSeparator)
  })

  it('真实创建按钮保留隐藏品牌元素，安全更新生成状态支持纯文本与包名元素', () => {
    document.body.innerHTML = `<button type="submit"><svg class="octicon octicon-dependabot"></svg><span id="create">Create <span class="hide-sm">Dependabot</span> security update</span></button>
      <p id="started">Started generating a security update for <span class="text-mono">sharp</span>.</p>
      <h3 id="creating">Creating a security update for <span class="text-mono">sharp</span></h3>`
    const brand = document.querySelector('.hide-sm')!
    const packages = [...document.querySelectorAll('.text-mono')]
    const original = document.body.innerHTML
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    expect(document.querySelector('#create')?.textContent).toBe(locale.create)
    expect(document.querySelector('#started')?.textContent).toBe(locale.started)
    expect(document.querySelector('#creating')?.textContent).toBe(locale.creatingInline)
    expect(document.querySelector('.hide-sm')).toBe(brand)
    expect(brand.textContent).toBe('Dependabot')
    expect([...document.querySelectorAll('.text-mono')]).toEqual(packages)
    for (const name of ['sharp', '@scope/other-package', 'sample.package']) {
      expect(matcher.translate(`Started generating a security update for ${name}.`, SECURITY_PAGES)).toBe(
        locale.started.replace('sharp', name)
      )
      expect(matcher.translate(`Creating a security update for ${name}`, SECURITY_PAGES)).toBe(locale.creating.replace('sharp', name))
    }
    translator.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it.each([0, 1, 2, 3, 4, 5, 6, 7])('安全更新进度支持动态元素组合 %s，链接与包名路径均保留', mask => {
    const count =
      mask & 1 ? '<a href="/octo-org/hello-world/security/dependabot?q=package%3Asharp">3 Dependabot alerts</a>' : '3 Dependabot alerts'
    const name = mask & 2 ? '<span class="text-mono">sharp</span>' : 'sharp'
    const manifest = mask & 4 ? '<a href="/octo-org/hello-world/blob/main/pnpm-lock.yaml">pnpm-lock.yaml</a>' : 'pnpm-lock.yaml'
    document.body.innerHTML = `<p>Dependabot is creating a security update to fix ${count} on ${name} in ${manifest}.</p>`
    const progress = document.querySelector('p')!
    const elements = [...progress.querySelectorAll('*')]
    const links = [...progress.querySelectorAll('a')]
    const hrefs = links.map(link => link.getAttribute('href'))
    const original = progress.innerHTML
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    expect(progress.textContent).toBe(mask === 0 ? locale.progress : locale.splitProgress)
    expect([...progress.querySelectorAll('*')]).toEqual(elements)
    expect(links.map(link => link.getAttribute('href'))).toEqual(hrefs)
    const otherLocale = LOCALES[locale.name === '简体' ? 1 : 0]
    translator.setLocale(createMatcher(otherLocale.bundle), locale.name === '简体' ? 'zh-TW' : 'zh-CN')
    expect(progress.textContent).toBe(mask === 0 ? otherLocale.progress : otherLocale.splitProgress)
    expect([...progress.querySelectorAll('*')]).toEqual(elements)
    translator.stop()
    expect(progress.innerHTML).toBe(original)
  })

  it('真实复制提示同时翻译可见文案和无障碍名称，动态复制反馈仍可译出并还原', async () => {
    document.body.innerHTML = COPY_LABELS.map(copyButton).join('')
    const wrappers = [...document.querySelectorAll('.MetadataCopyButton__HN4qph')]
    const buttons = [...document.querySelectorAll('button')]
    const tooltips = [...document.querySelectorAll<HTMLElement>('[data-component="Tooltip"]')]
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    tooltips.forEach((tooltip, index) => {
      expect(tooltip.textContent).toBe(locale.copyLabels[index])
      expect(tooltip.getAttribute('aria-label')).toBe(locale.copyLabels[index])
      expect(buttons[index]?.getAttribute('aria-labelledby')).toBe(tooltip.id)
    })

    tooltips[0]!.textContent = 'Copied!'
    tooltips[0]!.setAttribute('aria-label', 'Copied!')
    await settle()
    expect(tooltips[0]!.textContent).toBe(locale.copied)
    expect(tooltips[0]!.getAttribute('aria-label')).toBe(locale.copied)
    expect([...document.querySelectorAll('.MetadataCopyButton__HN4qph')]).toEqual(wrappers)
    expect([...document.querySelectorAll('button')]).toEqual(buttons)
    expect([...document.querySelectorAll('[data-component="Tooltip"]')]).toEqual(tooltips)
    const otherLocale = LOCALES[locale.name === '简体' ? 1 : 0]
    translator.setLocale(createMatcher(otherLocale.bundle), locale.name === '简体' ? 'zh-TW' : 'zh-CN')
    tooltips.forEach((tooltip, index) => {
      const expected = index === 0 ? otherLocale.copied : otherLocale.copyLabels[index]
      expect(tooltip.textContent).toBe(expected)
      expect(tooltip.getAttribute('aria-label')).toBe(expected)
    })

    translator.stop()
    tooltips.forEach((tooltip, index) => {
      const source = index === 0 ? 'Copied!' : COPY_LABELS[index]
      expect(tooltip.textContent).toBe(source)
      expect(tooltip.getAttribute('aria-label')).toBe(source)
    })
  })

  it('排错链接完整译出，保留原节点与地址，公告正文和代码保持原文', () => {
    document.body.innerHTML = `<div class="mt-2 tmp-mt-2 d-flex flex-items-center flex-wrap"><a href="${HELP_URL}" target="_blank" data-view-component="true" class="text-normal ws-normal word-wrap-break-word btn-link">    ${HELP_TEXT}</a></div>
      <div class="markdown-body" id="advisory"><p>${HELP_TEXT}</p><p>Started generating a security update for sharp.</p><p>Detected in sharp (npm)</p>${copyButton('Copy Package', 10)}</div>
      <code id="code">${HELP_TEXT}</code>`
    const link = document.querySelector('a')!
    const original = link.innerHTML
    const advisory = document.querySelector('#advisory')!
    const originalAdvisory = advisory.innerHTML
    translator = createTranslator({ matcher, host: window, resolvePages: () => SECURITY_PAGES })
    translator.start()

    expect(link.textContent?.trim()).toBe(locale.help)
    expect(document.querySelector('a')).toBe(link)
    expect(link.getAttribute('href')).toBe(HELP_URL)
    expect(advisory.innerHTML).toBe(originalAdvisory)
    expect(document.querySelector('#code')?.textContent).toBe(HELP_TEXT)
    translator.stop()
    expect(link.innerHTML).toBe(original)
    expect(advisory.innerHTML).toBe(originalAdvisory)
  })
})
