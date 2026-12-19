import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const ROUTES = [
  {
    path: '/platform',
    title: 'GitHub Platform · Repositories, Collaboration, and AI · GitHub',
    titleCN: 'GitHub 平台 · 存储库、协作与 AI · GitHub',
    titleTW: 'GitHub 平臺 · 存儲庫、協作與 AI · GitHub',
    source: 'Repository hosting, code review, and collaboration.',
    cn: '存储库托管、代码审查与协作。',
    tw: '存儲庫託管、代碼審查與協作。'
  },
  {
    path: '/apps/desktop',
    title: 'GitHub Desktop | Simple collaboration from your desktop · GitHub',
    titleCN: 'GitHub Desktop | 在桌面端轻松协作 · GitHub',
    titleTW: 'GitHub Desktop | 在桌面端輕鬆協作 · GitHub',
    source: 'Experience Git without the struggle',
    cn: '轻松使用 Git',
    tw: '輕鬆使用 Git'
  },
  {
    path: '/mobile',
    title: 'GitHub Mobile · GitHub',
    titleCN: 'GitHub 移动版 · GitHub',
    titleTW: 'GitHub 移動版 · GitHub',
    source: 'Build from anywhere with GitHub Mobile',
    cn: '使用 GitHub 移动版随时随地构建',
    tw: '使用 GitHub 移動版隨時隨地構建'
  },
  {
    path: '/services',
    title: 'Expert Services | GitHub · GitHub',
    titleCN: '专家服务 | GitHub · GitHub',
    titleTW: '專家服務 | GitHub · GitHub',
    source: 'Hands-on consulting, guided workshops, and training for your teams.',
    cn: '为你的团队提供实践咨询、引导式研讨会和培训。',
    tw: '為你的團隊提供實踐諮詢、引導式研討會和培訓。'
  }
] as const

describe.each([
  { name: '简体中文', bundle: zhCN, titleKey: 'titleCN' },
  { name: '繁體中文', bundle: zhTW, titleKey: 'titleTW' }
] as const)('GitHub 营销落地页（$name）', locale => {
  it.each(ROUTES)('$path 的标题和正文可翻译，路由使用独立页面词典', route => {
    const url = new URL(`https://github.com${route.path}`)
    const pages = detectPages(url)
    expect(pages).toContain('marketing-pages')

    const matcher = createMatcher(locale.bundle)
    const title = route[locale.titleKey]
    expect(translateTitleText(route.title, text => matcher.translate(text, pages), route.path)).toBe(title)
    expect(matcher.translate(route.source, pages)).toBe(locale.name === '简体中文' ? route.cn : route.tw)
  })
})

describe.each([
  { name: '简体中文', bundle: zhCN, language: 'zh-CN' },
  { name: '繁體中文', bundle: zhTW, language: 'zh-TW' }
] as const)('桌面与移动端落地页补充内容（$name）', ({ bundle, language }) => {
  it('翻译完整桌面评价、Android 下载项与直撇号移动端文案', () => {
    const matcher = createMatcher(bundle)
    const desktopPages = detectPages(new URL('https://github.com/apps/desktop'))
    expect(matcher.translate(
      'GitHub Desktop is really one of the best 80/20 programs I have seen. It hides the details of git (which are irrelevant) and just lets you get on with your work.',
      desktopPages
    )).toBe(language === 'zh-CN'
      ? 'GitHub Desktop 确实是我见过最出色的 80/20 工具之一。它隐藏了 Git 中无关紧要的细节，让你专注于手头的工作。'
      : 'GitHub Desktop 確實是我見過最出色的 80/20 工具之一。它隱藏了 Git 中無關緊要的細節，讓你專注於手頭的工作。')

    const mobilePages = detectPages(new URL('https://github.com/mobile'))
    expect(matcher.translate('Download for Android', mobilePages)).toBe(language === 'zh-CN' ? '下载 Android 版' : '下載 Android 版')
    expect(matcher.translate(
      "Whether you're reviewing a bug fix or merging code, we've got you covered.",
      mobilePages
    )).toBe(language === 'zh-CN'
      ? '无论是审查错误修复还是合并代码，我们都能助你一臂之力。'
      : '無論是審查錯誤修復還是合併代碼，我們都能助你一臂之力。')
  })

  it('可翻译被内联元素拆开的 Desktop 标语片段', () => {
    const matcher = createMatcher(bundle)
    const pages = detectPages(new URL('https://github.com/apps/desktop'))
    expect(matcher.translate('The ultimate GUI Git client', pages)).toBe(language === 'zh-CN' ? '强大的图形化 Git 客户端' : '強大的圖形化 Git 客戶端')
    expect(matcher.translate('for streamlining and enhancing your local code management process', pages)).toBe(language === 'zh-CN'
      ? '让本地代码管理更高效也更轻松'
      : '讓本地代碼管理更高效也更輕鬆')
  })
})
