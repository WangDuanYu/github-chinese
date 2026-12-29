// @vitest-environment-options { "url": "https://github.com/vuejs/core/issues" }
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { createController, type Controller, type ResetReason } from '../../../src/core/controller'
import type { LocaleBundle } from '../../../src/core/types'
import zhCnTime from '../../../src/locales/zh-CN/common-ui/time'
import { DEFAULT_AUTO_LOAD_SCOPES } from '../../../src/shared/auto-load'
import { DEFAULT_BILINGUAL_SCOPES } from '../../../src/shared/bilingual'
import { DEFAULT_FRESHNESS_RANGES, DEFAULT_FRESHNESS_SCOPES } from '../../../src/shared/freshness'
import type { Settings } from '../../../src/shared/settings'
import { $, settle, TEST_BUNDLE } from './helpers'
import { defineFakeRelativeTime, settleTime } from './time-element'

const HOME = '/vuejs/core/issues'
const SETTINGS: Settings = {
  enabled: true,
  translation: true,
  bilingual: false,
  bilingualStyle: 'inline',
  bilingualScopes: DEFAULT_BILINGUAL_SCOPES,
  translateTime: true,
  timeFormat: 'default',
  customTimeFormat: 'YYYY-MM-DD HH:mm',
  translateTitle: true,
  paymentForm: true,
  termReplacements: {},
  excludedPaths: [],
  language: 'auto',
  uiLanguage: 'auto',
  theme: 'auto',
  accelerate: false,
  accelerateImages: false,
  failover: false,
  releaseAcceleratePosition: 'below-name',
  purifySearch: true,
  searchDropdownOptimization: true,
  purifyBuiltin: true,
  autoLoad: false,
  autoLoadScopes: DEFAULT_AUTO_LOAD_SCOPES,
  imagePreview: false,
  folderDownload: true,
  downloadCount: false,
  newTab: false,
  newTabScopes: ['external', 'search'],
  newTabPaths: [],
  chineseReadme: false,
  freshness: false,
  freshnessScopes: DEFAULT_FRESHNESS_SCOPES,
  freshnessRanges: DEFAULT_FRESHNESS_RANGES,
  freshnessBackground: false,
  updateCheck: true,
  updateInterval: 'daily',
  categories: [],
  categoryOrder: [],
  sourceOrder: [],
  removedCategories: [],
  customSources: [],
  removedSources: [],
  replaceCategory: ''
}

/** 简化的排除规则：前缀匹配（正式实现见 shared/settings） */
function isPathExcluded(pathname: string, patterns: readonly string[]): boolean {
  return patterns.some(pattern => pathname === pattern || pathname.startsWith(`${pattern}/`))
}

let controller: Controller | undefined
const onReset = vi.fn()
const onActiveChange = vi.fn()

function create(
  html: string,
  settings: Partial<Settings> = {},
  customEntries: Record<string, string> = {},
  bundle: LocaleBundle = TEST_BUNDLE
): Controller {
  document.head.innerHTML = '<title>Issues · vuejs/core</title>'
  document.body.innerHTML = html
  controller = createController({
    bundle,
    settings: { ...SETTINGS, ...settings },
    customEntries,
    isPathExcluded,
    onReset,
    onActiveChange,
    host: window
  })
  return controller
}

afterEach(() => {
  controller?.dispose()
  controller = undefined
  onReset.mockClear()
  onActiveChange.mockClear()
  document.head.innerHTML = ''
  document.body.innerHTML = ''
  history.replaceState(null, '', HOME)
})

describe('createController', () => {
  it('切换术语时重译现有页面，保留用户内容、自定义译文及切换语言后的偏好', () => {
    const c = create(
      '<button aria-label="Create repository">Repository</button><code>Repository</code><p>Private</p>',
      {},
      { Private: '私有存储库' },
      [['common', { static: { Repository: '存储库' }, attributeRules: [['button', 'aria-label', /^Create repository$/, '创建存储库']] }]]
    )
    c.updateSettings({ ...SETTINGS, termReplacements: { 存储库: '仓库', 儲存庫: '倉庫' } })
    expect($('button').textContent).toBe('仓库')
    expect($('button').getAttribute('aria-label')).toBe('创建仓库')
    expect($('code').textContent).toBe('Repository')
    expect($('p').textContent).toBe('私有存储库')
    c.updateLocale([['common', { static: { Repository: '儲存庫' } }]], 'zh-TW')
    expect($('button').textContent).toBe('倉庫')
    c.updateSettings(SETTINGS)
    expect($('button').textContent).toBe('儲存庫')
  })

  it('启用且未排除时立即翻译', () => {
    const c = create('<button aria-label="Copy">Issues</button>')
    expect(c.translator.active).toBe(true)
    expect($('button').textContent).toBe('议题')
    expect(document.title).toBe('议题 · vuejs/core')
  })

  it('总开关关闭时不翻译，切换开关时还原与重译', () => {
    const c = create('<p>Issues</p>', { enabled: false })
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Issues')
    c.updateSettings({ ...SETTINGS })
    expect($('p').textContent).toBe('议题')
    c.updateSettings({ ...SETTINGS, enabled: false })
    expect($('p').textContent).toBe('Issues')
    expect(document.title).toBe('Issues · vuejs/core')
  })

  it('汉化关闭时不翻译（正文、标题保持原文），再开启时重译', () => {
    const c = create('<p>Issues</p>', { translation: false })
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Issues')
    expect(c.getStatus()).toMatchObject({ active: false, translatedCount: 0 })
    c.updateSettings({ ...SETTINGS })
    expect($('p').textContent).toBe('议题')
    c.updateSettings({ ...SETTINGS, translation: false })
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Issues')
    expect(document.title).toBe('Issues · vuejs/core')
  })

  it('命中排除路径时不翻译；离开排除路径后开始翻译', async () => {
    const c = create('<p>Issues</p><main></main>', { excludedPaths: ['/vuejs/core/issues'] })
    expect(c.translator.active).toBe(false)
    history.pushState(null, '', '/vuejs/core/pulls')
    $('main').append(document.createElement('i'))
    await settle()
    expect(c.translator.active).toBe(true)
    expect($('p').textContent).toBe('议题')
  })

  it('软导航进入排除路径时停止并还原', async () => {
    const c = create('<p>Issues</p><main></main>', { excludedPaths: ['/settings'] })
    expect($('p').textContent).toBe('议题')
    history.pushState(null, '', '/settings/profile')
    $('main').append(document.createElement('i'))
    await settle()
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Issues')
    history.pushState(null, '', '/vuejs/core/issues')
    window.dispatchEvent(new Event('popstate'))
    expect(c.translator.active).toBe(true)
    expect($('p').textContent).toBe('议题')
  })

  it('修改排除路径立即生效', () => {
    const c = create('<p>Issues</p>')
    c.updateSettings({ ...SETTINGS, excludedPaths: ['/vuejs/core'] })
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Issues')
  })

  it('功能开关传给引擎', () => {
    const c = create('<relative-time></relative-time>')
    c.updateSettings({ ...SETTINGS, translateTitle: false, translateTime: false })
    expect(document.title).toBe('Issues · vuejs/core')
    expect($('relative-time').hasAttribute('lang')).toBe(false)
    expect(c.translator.features).toMatchObject({ translateTime: false, translateTitle: false })
  })

  it('不收集未翻译文本：引擎的诊断收集保持关闭', async () => {
    const c = create('<p>Issues</p><p>Hello world</p>')
    c.updateSettings({ ...SETTINGS, translateTitle: false })
    document.body.insertAdjacentHTML('beforeend', '<p>Another phrase</p>')
    await settle()
    expect(c.translator.features.collectUntranslated).toBe(false)
    expect(c.translator.drainUntranslated()).toEqual([])
  })

  it('双语开关、样式与范围传给引擎，创建与更新都生效', () => {
    const c = create('<p>Issues</p>', { bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['issues'] })
    expect(c.translator.features).toMatchObject({ bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['issues'] })
    c.updateSettings({ ...SETTINGS, bilingual: true, bilingualStyle: 'hover', bilingualScopes: ['pulls'] })
    expect(c.translator.features).toMatchObject({ bilingual: true, bilingualStyle: 'hover', bilingualScopes: ['pulls'] })
  })

  it('自定义词条变化时重译', () => {
    const c = create('<p>Issues</p>', {}, { Issues: '问题' })
    expect($('p').textContent).toBe('问题')
    c.updateCustomEntries({})
    expect($('p').textContent).toBe('议题')
  })

  it('checkLocation 在页面类型变化时重译', () => {
    const c = create('<b>Open</b>')
    expect($('b').textContent).toBe('未解决')
    history.pushState(null, '', '/vuejs/core/pulls')
    c.checkLocation()
    expect($('b').textContent).toBe('开启中')
  })

  it('处理 popup 消息', () => {
    const c = create('<p>Issues</p><p>Hello world</p><p>Hello world</p>', { excludedPaths: ['/other'] })
    expect(c.getStatus()).toEqual({
      active: true,
      excluded: false,
      pages: ['common', 'repository', 'issues'],
      translatedCount: 2
    })
  })

  it('排除时的状态', () => {
    const c = create('<p>Issues</p>', { excludedPaths: ['/vuejs'] })
    expect(c.getStatus()).toEqual({
      active: false,
      excluded: true,
      pages: ['common', 'repository', 'issues'],
      translatedCount: 0
    })
  })

  it('dispose 后还原且不再响应', async () => {
    const c = create('<p>Issues</p>')
    c.dispose()
    c.dispose()
    expect($('p').textContent).toBe('Issues')
    c.updateSettings({ ...SETTINGS })
    c.updateCustomEntries({ Issues: '问题' })
    c.checkLocation()
    document.body.append(document.createElement('i'))
    await settle()
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Issues')
  })

  it('自定义词条没变时不重建匹配器（不整页重新遍历）', () => {
    const c = create('<p>Issues</p>', {}, { Issues: '问题' })
    const setMatcher = vi.spyOn(c.translator, 'setMatcher')
    c.updateCustomEntries({ Issues: '问题' })
    expect(setMatcher).not.toHaveBeenCalled()
    c.updateCustomEntries({ Issues: '事项' })
    expect(setMatcher).toHaveBeenCalledTimes(1)
    expect($('p').textContent).toBe('事项')
    c.updateCustomEntries({ Issues: '事项', Pulls: '拉取' })
    c.updateCustomEntries({ Pulls: '拉取' })
    expect(setMatcher).toHaveBeenCalledTimes(3)
    expect($('p').textContent).toBe('议题')
  })
})

describe('软导航渲染时机', () => {
  const CODE = '/vuejs/core'
  const PULLS = '/vuejs/core/pulls'
  const NAVIGATION_BUNDLE: LocaleBundle = [
    ['common', { static: { Issues: '议题', Search: '搜索' } }],
    ['code', { scoped: { 'Go to file': '转到文件', Open: '代码打开' } }],
    [
      'pulls',
      {
        scoped: { 'New pull request': '新建拉取请求', Open: '拉取开启', 'Open issues': '未解决议题' },
        ignore: ['.pull-only-ignore', '.pull-structural:has(i)']
      }
    ]
  ]
  const COMPLETE_EVENTS = [
    'turbo:load',
    'turbo:render',
    'turbo:frame-load',
    'turbo:frame-render',
    'turbo:restored',
    'soft-nav:end',
    'soft-nav:success',
    'pjax:end'
  ] as const
  const FAILED_EVENTS = ['soft-nav:error', 'turbo:fetch-request-error', 'turbo:fetch-error', 'turbo:frame-missing', 'pjax:error'] as const

  function createCode(html: string, settings: Partial<Settings> = {}): Controller {
    history.replaceState(null, '', CODE)
    return create(html, settings, {}, NAVIGATION_BUNDLE)
  }

  it.each(['turbo:visit', 'soft-nav:start', 'pjax:send'])('%s开始导航后，地址先变化不会把仍可见的旧页还原成英文', async startEvent => {
    const c = createCode('<section><p id="old">Go to file</p><i id="persistent">Open</i></section><main></main>')
    const old = $('#old')
    expect(old.textContent).toBe('转到文件')
    document.dispatchEvent(new Event(startEvent))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    expect(c.translator.pages).toContain('pulls')
    expect(old.textContent).toBe('转到文件')
    expect($('#persistent').textContent).toBe('代码打开')

    // 导航还在等资源时的无关 loading 变动，不能触发旧屏范围还原。
    $('section').append(document.createElement('progress'))
    await settle()
    expect(old.textContent).toBe('转到文件')
    expect($('#persistent').textContent).toBe('代码打开')

    document.dispatchEvent(new Event('turbo:frame-render'))
    expect($('#old')).toBe(old)
    expect(old.textContent).toBe('Go to file')
    expect($('#persistent').textContent).toBe('拉取开启')
  })

  it('等待渲染时新插入的目标页节点按目标范围翻译，保留旧屏至完成', () => {
    const c = createCode('<p id="old">Go to file</p><main></main>')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    $('main').innerHTML = '<p>New pull request</p><b>Open</b>'
    c.translator.flush()
    expect($('main p').textContent).toBe('新建拉取请求')
    expect($('main b').textContent).toBe('拉取开启')
    expect($('#old').textContent).toBe('转到文件')
  })

  it('等待渲染时旧按钮追加spinner触发相邻文字重扫，仍保持旧屏中文', async () => {
    const c = createCode('<button id="old">Go to file</button><main></main>')
    const button = $('#old')
    const text = button.firstChild as Text
    expect(text.data).toBe('转到文件')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    const spinner = document.createElement('i')
    spinner.setAttribute('aria-hidden', 'true')
    button.append(spinner)
    await settle()
    expect(button.firstChild).toBe(text)
    expect(button.lastChild).toBe(spinner)
    expect(text.data).toBe('转到文件')
    document.dispatchEvent(new Event('turbo:frame-render'))
    expect(text.data).toBe('Go to file')
  })

  it('导航等待期间页面改写同一文本节点时，仍立即翻译目标页的新内容', () => {
    const c = createCode('<button>Go to file</button>')
    const text = $('button').firstChild as Text
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    text.data = 'New pull request'
    c.translator.flush()
    expect($('button').firstChild).toBe(text)
    expect(text.data).toBe('新建拉取请求')
  })

  it.each(['新插入', '改写旧节点'])('等待期间%s的目标文字后续被分步拼接时，仍立即重算整句', mode => {
    const c = createCode('<p id="old">Go to file</p><button id="reused">Go to file</button><main></main>')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    const target = mode === '新插入' ? document.createElement('p') : $('#reused')
    if (mode === '新插入') {
      target.textContent = 'Open'
      $('main').append(target)
    } else {
      ;(target.firstChild as Text).data = 'Open'
    }
    c.translator.flush()
    expect(target.textContent).toBe('拉取开启')
    target.append(document.createTextNode(' issues'))
    c.translator.flush()
    expect(target.textContent).toBe('未解决议题')
    expect($('#old').textContent).toBe('转到文件')
  })

  it('等待期间新目标节点随后命中结构忽略规则时，立即恢复该节点原文', async () => {
    const c = createCode('<p id="old">Go to file</p><main></main>')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    $('main').innerHTML = '<p class="pull-structural">Issues</p>'
    c.translator.flush()
    expect($('main p').textContent).toBe('议题')
    $('main p').append(document.createElement('i'))
    await settle()
    expect($('main p').textContent).toBe('Issues')
    expect($('#old').textContent).toBe('转到文件')
  })

  it('等待期间显式修改双语设置或语言时，立即按新设置重译', () => {
    const c = createCode('<p>Search</p>', { bilingual: true })
    expect($('p').textContent).toBe('Search 搜索')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    c.updateSettings({ ...SETTINGS, bilingual: false })
    expect($('p').textContent).toBe('搜索')
    c.updateLocale([['common', { static: { Search: '搜尋' } }]], 'zh-TW')
    expect($('p').textContent).toBe('搜尋')
    document.dispatchEvent(new Event('soft-nav:success'))
    expect($('p').textContent).toBe('搜尋')
    c.updateSettings({ ...SETTINGS, translation: false })
    expect($('p').textContent).toBe('Search')
  })

  it('等待期间旧屏新命中目标页忽略规则时，属性变化和 spinner 都不会提前还原', async () => {
    const c = createCode('<p class="pull-only-ignore" title="Issues">Issues</p><section class="pull-structural">Issues</section>')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    $('.pull-only-ignore').setAttribute('aria-label', 'Search')
    $('.pull-structural').append(document.createElement('i'))
    await settle()
    expect($('.pull-only-ignore').textContent).toBe('议题')
    expect($('.pull-only-ignore').getAttribute('title')).toBe('议题')
    expect($('.pull-structural').textContent).toBe('议题')
    document.dispatchEvent(new Event('soft-nav:success'))
    expect($('.pull-only-ignore').textContent).toBe('Issues')
    expect($('.pull-only-ignore').getAttribute('title')).toBe('Issues')
    expect($('.pull-only-ignore').getAttribute('aria-label')).toBe('Search')
    expect($('.pull-structural').textContent).toBe('Issues')
  })

  it.each(['turbo:frame-render', 'turbo:frame-load', 'turbo:frame-missing', 'turbo:fetch-request-error', 'turbo:fetch-error'])(
    '无关后台 frame 的%s不会提前结束页面导航',
    type => {
      const c = createCode('<p>Go to file</p><turbo-frame id="notifications"></turbo-frame>')
      document.dispatchEvent(new Event('soft-nav:start'))
      history.pushState(null, '', PULLS)
      c.checkLocation()
      $('turbo-frame').dispatchEvent(new Event(type, { bubbles: true }))
      expect($('p').textContent).toBe('转到文件')
      document.dispatchEvent(new Event('soft-nav:success'))
      expect($('p').textContent).toBe('Go to file')
    }
  )

  it('只有 popstate 和 DOM 更新的路由不会永久挂起旧范围', async () => {
    const c = createCode('<p id="persistent">Open</p><main></main>')
    history.pushState(null, '', PULLS)
    window.dispatchEvent(new Event('popstate'))
    $('main').innerHTML = '<p>New pull request</p>'
    await settle()
    expect($('#persistent').textContent).toBe('拉取开启')
    expect($('main p').textContent).toBe('新建拉取请求')
    history.pushState(null, '', CODE)
    c.checkLocation()
    expect($('#persistent').textContent).toBe('代码打开')
  })

  it('渲染完成时同步按最终范围重译持久节点并还原新命中的忽略区域', () => {
    const c = createCode('<p id="persistent">Open</p><p class="pull-only-ignore">Issues</p><main></main>')
    const persistent = $('#persistent')
    const ignored = $('.pull-only-ignore')
    expect(persistent.textContent).toBe('代码打开')
    expect(ignored.textContent).toBe('议题')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    expect(persistent.textContent).toBe('代码打开')
    expect(ignored.textContent).toBe('议题')
    $('main').innerHTML = '<p>New pull request</p>'
    document.dispatchEvent(new Event('soft-nav:success'))
    expect($('#persistent')).toBe(persistent)
    expect(persistent.textContent).toBe('拉取开启')
    expect(ignored.textContent).toBe('Issues')
    expect($('main p').textContent).toBe('新建拉取请求')
  })

  it.each(COMPLETE_EVENTS)('%s在地址未变化时也立即翻译待处理DOM，不等待MutationObserver', completeEvent => {
    createCode('<main></main>')
    document.dispatchEvent(new Event('soft-nav:start'))
    $('main').innerHTML = '<p>Search</p><b>Go to file</b>'
    document.dispatchEvent(new Event(completeEvent))
    expect($('main p').textContent).toBe('搜索')
    expect($('main b').textContent).toBe('转到文件')
  })

  it.each(FAILED_EVENTS)('%s结束失败导航后，后续地址变化不继续延后', failureEvent => {
    const c = createCode('<p id="old">Go to file</p><p id="persistent">Open</p>')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    expect($('#old').textContent).toBe('转到文件')
    document.dispatchEvent(new Event(failureEvent))
    expect($('#old').textContent).toBe('Go to file')
    expect($('#persistent').textContent).toBe('拉取开启')
    history.pushState(null, '', CODE)
    c.checkLocation()
    expect($('#old').textContent).toBe('转到文件')
    expect($('#persistent').textContent).toBe('代码打开')
  })

  it.each(['enabled', 'translation'] as const)('导航期间关闭%s立即还原，重新开启后不保留导航状态', setting => {
    const c = createCode('<p id="old">Go to file</p><p id="persistent">Open</p>')
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    c.updateSettings({ ...SETTINGS, [setting]: false })
    expect(c.translator.active).toBe(false)
    expect($('#old').textContent).toBe('Go to file')
    expect($('#persistent').textContent).toBe('Open')
    history.pushState(null, '', CODE)
    c.updateSettings({ ...SETTINGS })
    expect($('#old').textContent).toBe('转到文件')
    history.pushState(null, '', PULLS)
    c.checkLocation()
    expect($('#old').textContent).toBe('Go to file')
    expect($('#persistent').textContent).toBe('拉取开启')
  })

  it('导航进入排除路径时立即停止还原，离开后不沿用导航状态', () => {
    const c = createCode('<p>Go to file</p>', { excludedPaths: [PULLS] })
    document.dispatchEvent(new Event('soft-nav:start'))
    history.pushState(null, '', PULLS)
    c.checkLocation()
    expect(c.translator.active).toBe(false)
    expect($('p').textContent).toBe('Go to file')
    history.pushState(null, '', CODE)
    c.checkLocation()
    expect(c.translator.active).toBe(true)
    expect($('p').textContent).toBe('转到文件')
    history.pushState(null, '', '/vuejs/core/issues')
    c.checkLocation()
    expect($('p').textContent).toBe('Go to file')
  })
})

describe('updateLocale', () => {
  const TW_BUNDLE: LocaleBundle = [['common', { static: { Issues: '議題' } }]]

  it('换用新语言包重译；自定义词条仍优先；翻译中通知重置', () => {
    const c = create('<p>Issues</p><p>Pull requests</p>', {}, { 'Pull requests': '合并请求' })
    c.updateLocale(TW_BUNDLE, 'zh-TW')
    expect($('p').textContent).toBe('議題')
    expect($('p:last-child').textContent).toBe('合并请求')
    expect(onReset).toHaveBeenCalledWith('change')
  })

  it('之后更新自定义词条：沿用新语言包', () => {
    const c = create('<p>Issues</p>')
    c.updateLocale(TW_BUNDLE, 'zh-TW')
    c.updateCustomEntries({ Search: '搜尋' })
    expect($('p').textContent).toBe('議題')
  })

  it('同一语言包、未在翻译、已销毁：不重译、不通知', () => {
    const c = create('<p>Issues</p>')
    c.updateLocale(TEST_BUNDLE, 'zh-CN')
    expect(onReset).not.toHaveBeenCalled()

    c.updateSettings({ ...SETTINGS, enabled: false })
    onReset.mockClear()
    c.updateLocale(TW_BUNDLE, 'zh-TW')
    expect(onReset).not.toHaveBeenCalled()
    expect($('p').textContent).toBe('Issues')
    // 恢复翻译：缓存里的简体译文已过时，启动后补发一次
    c.updateSettings(SETTINGS)
    expect($('p').textContent).toBe('議題')
    expect(onReset.mock.calls).toEqual([['change']])

    c.dispose()
    controller = undefined
    onReset.mockClear()
    c.updateLocale(TEST_BUNDLE, 'zh-CN')
    expect(onReset).not.toHaveBeenCalled()
    expect($('p').textContent).toBe('Issues')
  })
})

describe('onReset（Turbo 缓存克隆体）', () => {
  it.each<[string, (c: Controller) => void]>([
    ['词条', c => c.updateCustomEntries({ Issues: '问题' })],
    ['时间本地化开关', c => c.updateSettings({ ...SETTINGS, enabled: false, translateTime: false })],
    ['双语开关', c => c.updateSettings({ ...SETTINGS, enabled: false, bilingual: true })],
    ['双语样式', c => c.updateSettings({ ...SETTINGS, enabled: false, bilingualStyle: 'brackets' })],
    ['双语范围', c => c.updateSettings({ ...SETTINGS, enabled: false, bilingualScopes: ['pulls'] })],
    ['语言包', c => c.updateLocale([['common', { static: { Issues: '議題' } }]], 'zh-TW')]
  ])('停止翻译期间换了%s：恢复翻译、启动后补发一次', (_name, act) => {
    const c = create('<p>Issues</p>')
    c.updateSettings({ ...SETTINGS, enabled: false })
    onReset.mockClear()
    act(c)
    expect(onReset).not.toHaveBeenCalled()
    const order: string[] = []
    onActiveChange.mockImplementation(() => order.push('active'))
    onReset.mockImplementation(() => order.push('reset'))
    c.updateSettings({ ...SETTINGS, translateTime: c.translator.active ? SETTINGS.translateTime : false })
    expect(order).toEqual(['active', 'reset'])
    // 只补发一次
    c.updateSettings({ ...SETTINGS, enabled: false })
    c.updateSettings({ ...SETTINGS })
    expect(onReset.mock.calls.filter(([reason]) => reason === 'change')).toHaveLength(2)
    onActiveChange.mockReset()
    onReset.mockReset()
  })

  it('从未翻译过（排除路径上启动）：停止期间的变化不补发', () => {
    const c = create('<p>Issues</p>', { excludedPaths: ['/vuejs/core'] })
    c.updateCustomEntries({ Issues: '问题' })
    c.updateSettings(SETTINGS)
    expect(c.translator.active).toBe(true)
    expect(onReset).not.toHaveBeenCalled()
  })

  it.each<[string, (c: Controller) => void, ResetReason]>([
    ['停用', c => c.updateSettings({ ...SETTINGS, enabled: false }), 'change'],
    ['排除路径设置命中当前页', c => c.updateSettings({ ...SETTINGS, excludedPaths: ['/vuejs/core'] }), 'change'],
    ['词条有变化', c => c.updateCustomEntries({ Issues: '问题' }), 'change'],
    ['时间本地化开关变化', c => c.updateSettings({ ...SETTINGS, translateTime: false }), 'change'],
    ['双语开关变化', c => c.updateSettings({ ...SETTINGS, bilingual: true }), 'change'],
    ['双语样式变化', c => c.updateSettings({ ...SETTINGS, bilingualStyle: 'brackets' }), 'change'],
    ['双语范围变化', c => c.updateSettings({ ...SETTINGS, bilingualScopes: ['pulls'] }), 'change'],
    ['dispose', c => c.dispose(), 'dispose']
  ])('翻译中%s：通知一次，带上原因', (_name, act, reason) => {
    const c = create('<p>Issues</p>')
    act(c)
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(onReset).toHaveBeenCalledWith(reason)
  })

  it('软导航进入排除路径：停止并通知', async () => {
    create('<p>Issues</p><main></main>', { excludedPaths: ['/settings'] })
    history.pushState(null, '', '/settings/profile')
    $('main').append(document.createElement('i'))
    await settle()
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(onReset).toHaveBeenCalledWith('change')
  })

  it('停用并同时改时间开关：只通知一次', () => {
    const c = create('<p>Issues</p>')
    c.updateSettings({ ...SETTINGS, enabled: false, translateTime: false })
    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('启用并同时改时间开关（同一次更新，如往返缓存恢复后补读设置）：不通知', () => {
    const c = create('<p>Issues</p>', { enabled: false, translateTime: false })
    c.updateSettings({ ...SETTINGS })
    expect(c.translator.active).toBe(true)
    expect(onReset).not.toHaveBeenCalled()
  })

  it('离开排除路径并同时改时间开关：不通知', () => {
    const c = create('<p>Issues</p>', { excludedPaths: ['/vuejs/core'], translateTime: false })
    c.updateSettings({ ...SETTINGS })
    expect(c.translator.active).toBe(true)
    expect(onReset).not.toHaveBeenCalled()
  })

  it.each<[string, (c: Controller) => void]>([
    ['词条相同', c => c.updateCustomEntries({})],
    ['只改标题开关', c => c.updateSettings({ ...SETTINGS, translateTitle: false })],
    ['双语范围内容相同', c => c.updateSettings({ ...SETTINGS, bilingualScopes: [...SETTINGS.bilingualScopes] })],
    ['双语范围仅顺序变化', c => c.updateSettings({ ...SETTINGS, bilingualScopes: [...SETTINGS.bilingualScopes].reverse() })],
    [
      '页面类型变化',
      c => {
        history.pushState(null, '', '/vuejs/core/pulls')
        c.checkLocation()
      }
    ]
  ])('%s：不通知', (_name, act) => {
    const c = create('<p>Issues</p>')
    act(c)
    expect(onReset).not.toHaveBeenCalled()
  })

  it('未在翻译时（已停用）：启用、改词条、改时间开关、dispose 都不通知', () => {
    const c = create('<p>Issues</p>', { enabled: false })
    c.updateCustomEntries({ Issues: '问题' })
    c.updateSettings({ ...SETTINGS, enabled: false, translateTime: false })
    c.dispose()
    expect(onReset).not.toHaveBeenCalled()
    const d = create('<p>Issues</p>', { enabled: false })
    d.updateSettings({ ...SETTINGS })
    expect(onReset).not.toHaveBeenCalled()
  })

  it('停用并同时改双语设置只通知一次；从未翻译时修改不通知', () => {
    const c = create('<p>Issues</p>')
    c.updateSettings({ ...SETTINGS, enabled: false, bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['issues'] })
    expect(onReset.mock.calls).toEqual([['change']])
    c.dispose()
    onReset.mockClear()
    const d = create('<p>Issues</p>', { enabled: false })
    d.updateSettings({ ...SETTINGS, enabled: false, bilingual: true, bilingualStyle: 'hover', bilingualScopes: ['issues'] })
    d.updateSettings({ ...SETTINGS, bilingual: true, bilingualStyle: 'hover', bilingualScopes: ['issues'] })
    expect(onReset).not.toHaveBeenCalled()
  })
})

describe('onActiveChange（实例标记）', () => {
  /** 各次通知的参数 */
  function changes(): boolean[] {
    return onActiveChange.mock.calls.map(([active]) => active as boolean)
  }

  it('启动、停止时各通知一次；状态没变时不通知', () => {
    const c = create('<p>Issues</p>')
    expect(changes()).toEqual([true])
    c.updateSettings({ ...SETTINGS, translateTitle: false })
    c.updateCustomEntries({ Issues: '问题' })
    expect(changes()).toEqual([true])
    c.updateSettings({ ...SETTINGS, enabled: false })
    c.updateSettings({ ...SETTINGS, enabled: false, translateTime: false })
    expect(changes()).toEqual([true, false])
    c.updateSettings({ ...SETTINGS })
    expect(changes()).toEqual([true, false, true])
    c.dispose()
    c.dispose()
    expect(changes()).toEqual([true, false, true, false])
  })

  it('先通知停止，再通知重置', () => {
    const c = create('<p>Issues</p>')
    c.updateSettings({ ...SETTINGS, enabled: false })
    expect(onActiveChange.mock.invocationCallOrder[1]).toBeLessThan(onReset.mock.invocationCallOrder[0]!)
  })

  it('软导航进出排除路径时通知', async () => {
    create('<p>Issues</p><main></main>', { excludedPaths: ['/settings'] })
    history.pushState(null, '', '/settings/profile')
    $('main').append(document.createElement('i'))
    await settle()
    expect(changes()).toEqual([true, false])
    history.pushState(null, '', HOME)
    window.dispatchEvent(new Event('popstate'))
    expect(changes()).toEqual([true, false, true])
  })

  it('一开始就停用或排除：不通知', () => {
    create('<p>Issues</p>', { enabled: false }).dispose()
    create('<p>Issues</p>', { excludedPaths: ['/vuejs/core'] }).dispose()
    expect(onActiveChange).not.toHaveBeenCalled()
  })
})

/**
 * 改了系统时区、页面不刷新（Node 改 TZ 时重设默认时区，同 Chrome）。
 * 假时间元素注册后对整个文件生效：放在最后，前面的用例按未定义的 relative-time 处理
 */
describe('本地时区变化', () => {
  /** 测试词典加上完整时间的词条 */
  const ZONE_BUNDLE: LocaleBundle = [...TEST_BUNDLE, ['common', zhCnTime]]
  const FULL_TIME = 'Oct 26, 2026, 10:03 AM GMT+8'
  const LOCAL_TIME = '2026年10月26日 10:03'
  const OTHER_ZONE_TIME = '2026年10月26日 10:03 (GMT+8)'

  beforeAll(defineFakeRelativeTime)

  afterEach(() => {
    process.env.TZ = 'Asia/Shanghai'
    vi.restoreAllMocks()
  })

  it('窗口获得焦点时发现时区变了：重建匹配器，完整时间的文字与属性按新时区重译；通知重置', () => {
    create(`<p title="${FULL_TIME}">${FULL_TIME}</p>`, {}, {}, ZONE_BUNDLE)
    expect($('p').textContent).toBe(LOCAL_TIME)

    process.env.TZ = 'Asia/Tokyo'
    window.dispatchEvent(new Event('focus'))

    expect($('p').textContent).toBe(OTHER_ZONE_TIME)
    expect($('p').getAttribute('title')).toBe(OTHER_ZONE_TIME)
    expect(onReset.mock.calls).toEqual([['change']])
  })

  it('时区没变：获得焦点、页面重新可见不重建匹配器、不通知', () => {
    const c = create('<p>Issues</p>')
    const setMatcher = vi.spyOn(c.translator, 'setMatcher')

    window.dispatchEvent(new Event('focus'))
    document.dispatchEvent(new Event('visibilitychange'))

    expect(setMatcher).not.toHaveBeenCalled()
    expect(onReset).not.toHaveBeenCalled()
  })

  it('翻译中（引擎与控制器各有一个监听）：一次事件只读一次探针', () => {
    create('<p>Issues</p>')
    const intl = vi.spyOn(Intl, 'DateTimeFormat')
    const offset = vi.spyOn(Date.prototype, 'getTimezoneOffset')

    window.dispatchEvent(new Event('focus'))

    expect(intl).toHaveBeenCalledTimes(1)
    expect(offset).toHaveBeenCalledTimes(2)
  })

  it('重建的匹配器沿用当前语言包与自定义词条', () => {
    const c = create(`<p>${FULL_TIME}</p><b>Issues</b><i>Search</i>`, {}, { Search: '查找' }, ZONE_BUNDLE)
    c.updateLocale(
      [
        ['common', { static: { Issues: '議題' } }],
        ['common', zhCnTime]
      ],
      'zh-CN'
    )

    process.env.TZ = 'Asia/Tokyo'
    document.dispatchEvent(new Event('visibilitychange'))

    expect($('p').textContent).toBe(OTHER_ZONE_TIME)
    expect($('b').textContent).toBe('議題')
    expect($('i').textContent).toBe('查找')
  })

  it('停止翻译期间时区变了：恢复翻译时按新时区翻译，启动后补发重置', () => {
    const c = create(`<p>${FULL_TIME}</p>`, {}, {}, ZONE_BUNDLE)
    c.updateSettings({ ...SETTINGS, enabled: false })
    onReset.mockClear()

    process.env.TZ = 'Asia/Tokyo'
    document.dispatchEvent(new Event('visibilitychange'))
    expect(onReset).not.toHaveBeenCalled()
    expect($('p').textContent).toBe(FULL_TIME)
    c.updateSettings({ ...SETTINGS })

    expect($('p').textContent).toBe(OTHER_ZONE_TIME)
    expect(onReset.mock.calls).toEqual([['change']])
  })

  it.each<[string, (c: Controller) => void]>([
    [
      '进出排除路径',
      c => {
        history.pushState(null, '', '/settings/profile')
        c.checkLocation()
        history.pushState(null, '', HOME)
        c.checkLocation()
      }
    ],
    [
      '停用再启用',
      c => {
        c.updateSettings({ ...SETTINGS, excludedPaths: ['/settings'], enabled: false })
        c.updateSettings({ ...SETTINGS, excludedPaths: ['/settings'] })
      }
    ]
  ])('改了时区、还没派发事件就%s：恢复翻译时按新时区翻译，与时间元素一致；启动后补发重置', async (_name, restart) => {
    const c = create(
      `<p title="${FULL_TIME}">${FULL_TIME}</p><relative-time datetime="2026-10-26T02:03:00Z"></relative-time>`,
      { excludedPaths: ['/settings'] },
      {},
      ZONE_BUNDLE
    )
    await settleTime()

    process.env.TZ = 'Asia/Tokyo'
    restart(c)
    await settleTime()

    expect($('p').textContent).toBe(OTHER_ZONE_TIME)
    expect($('p').getAttribute('title')).toBe(OTHER_ZONE_TIME)
    expect($('relative-time').getAttribute('title')).toBe('2026年10月26日 GMT+8 10:03')
    // 停止时通知一次，恢复翻译后补发一次
    expect(onReset.mock.calls).toEqual([['change'], ['change']])
    // 已按新时区重建：之后的事件不再重建
    const setMatcher = vi.spyOn(c.translator, 'setMatcher')
    window.dispatchEvent(new Event('focus'))
    expect(setMatcher).not.toHaveBeenCalled()
  })

  it('从未翻译过（停用启动）：改了时区、还没派发事件就启用，按新时区翻译，不通知重置', () => {
    const c = create(`<p>${FULL_TIME}</p>`, { enabled: false }, {}, ZONE_BUNDLE)

    process.env.TZ = 'Asia/Tokyo'
    c.updateSettings({ ...SETTINGS })

    expect($('p').textContent).toBe(OTHER_ZONE_TIME)
    expect(onReset).not.toHaveBeenCalled()
  })

  it('dispose 后不再响应', () => {
    const c = create(`<p>${FULL_TIME}</p>`, {}, {}, ZONE_BUNDLE)
    const setMatcher = vi.spyOn(c.translator, 'setMatcher')
    c.dispose()
    onReset.mockClear()

    process.env.TZ = 'Asia/Tokyo'
    window.dispatchEvent(new Event('focus'))

    expect(setMatcher).not.toHaveBeenCalled()
    expect(onReset).not.toHaveBeenCalled()
  })

  it('时间元素改写过的 title 与普通文本一并按新时区：元素仍按旧时区生成时保留时区', async () => {
    create(`<p>${FULL_TIME}</p><relative-time datetime="2026-10-26T02:03:00Z"></relative-time>`, {}, {}, ZONE_BUNDLE)
    await settleTime()
    expect($('relative-time').getAttribute('title')).toBe(LOCAL_TIME)

    process.env.TZ = 'Asia/Tokyo'
    window.dispatchEvent(new Event('focus'))
    await settleTime()

    expect($('p').textContent).toBe(OTHER_ZONE_TIME)
    expect($('relative-time').getAttribute('title')).toBe('2026年10月26日 GMT+8 10:03')
  })
})

describe('时间格式', () => {
  beforeAll(defineFakeRelativeTime)

  it('时间格式：选了自定义时把写法传给引擎，默认时传空串', async () => {
    const c = create('<relative-time datetime="2026-10-26T02:03:00Z"></relative-time>')
    await settleTime()
    expect(c.translator.features.timeFormat).toBe('')
    c.updateSettings({ ...SETTINGS, timeFormat: 'custom', customTimeFormat: 'YYYY/MM/DD' })
    expect(c.translator.features.timeFormat).toBe('YYYY/MM/DD')
    expect(($('relative-time') as HTMLElement).shadowRoot?.textContent).toBe('2026/10/26')
    c.updateSettings({ ...SETTINGS, timeFormat: 'default', customTimeFormat: 'YYYY/MM/DD' })
    expect(c.translator.features.timeFormat).toBe('')
    expect(($('relative-time') as HTMLElement).shadowRoot?.textContent).toBe('3天前')
  })
})
