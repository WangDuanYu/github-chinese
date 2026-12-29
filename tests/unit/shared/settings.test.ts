import { fakeBrowser } from 'wxt/testing/fake-browser'
import { DEFAULT_AUTO_LOAD_SCOPES } from '../../../src/shared/auto-load'
import { toggleFreshnessScope } from '../../../src/shared/freshness'
import { DEFAULT_BILINGUAL_SCOPES } from '../../../src/shared/bilingual'
import {
  DEFAULT_SETTINGS,
  addExcludedPath,
  canExcludePath,
  customEntriesItem,
  getCustomEntries,
  getSearchBlockRules,
  getSettings,
  isPathExcluded,
  isTranslationOn,
  matchesPathPattern,
  normalizeExcludedPath,
  mergeSettings,
  removeExcludedPath,
  sanitizeCustomEntries,
  sanitizeSearchBlockRules,
  searchBlockRulesItem,
  setCustomEntries,
  setSearchBlockRules,
  settingsItem,
  updateSettings,
  watchCustomEntries,
  watchSearchBlockRules,
  watchSettings
} from '../../../src/shared/settings'

beforeEach(() => {
  fakeBrowser.reset()
})

describe('mergeSettings', () => {
  it('术语规则只接受非空的中文词语，丢弃无效或无变化的配置', () => {
    const termReplacements = { 存储库: '仓库', 用户: 2, '': '空', 仓库: '仓库', 议题: '{}', '.*': '全部' }
    expect(mergeSettings({ termReplacements }).termReplacements).toEqual({ 存储库: '仓库' })
    expect(mergeSettings({}).termReplacements).toEqual({})
  })

  it('读取存储和备份时同样限制术语的长度和数量', () => {
    const entries = Array.from({ length: 25 }, (_, i) => [String.fromCharCode(0x4e00 + i), '示例'])
    const termReplacements = { ['长'.repeat(17)]: '短', 词语: '长'.repeat(17), ...Object.fromEntries(entries) }
    expect(mergeSettings({ termReplacements }).termReplacements).toEqual(Object.fromEntries(entries.slice(0, 24)))
  })

  it.each([undefined, null, 'x', 1, true])('非对象 %s → 默认值', input => {
    expect(mergeSettings(input)).toEqual(DEFAULT_SETTINGS)
  })

  it('保留合法字段，补齐缺失字段', () => {
    expect(mergeSettings({ enabled: false, excludedPaths: ['/settings'] })).toEqual({
      ...DEFAULT_SETTINGS,
      enabled: false,
      excludedPaths: ['/settings']
    })
  })

  it('丢弃类型不符的字段', () => {
    expect(
      mergeSettings({
        enabled: 'no',
        translateTime: 0,
        translateTitle: false,
        excludedPaths: ['/a', 1]
      })
    ).toEqual({ ...DEFAULT_SETTINGS, translateTitle: false })
  })

  it('忽略未知字段（含旧版本的 collectUntranslated）', () => {
    const merged = mergeSettings({ enabled: false, collectUntranslated: false, unknown: 1 })
    expect(merged).toEqual({ ...DEFAULT_SETTINGS, enabled: false })
    expect(Object.hasOwn(merged, 'collectUntranslated')).toBe(false)
  })

  it('excludedPaths 不是数组时用默认值', () => {
    expect(mergeSettings({ excludedPaths: '/a' }).excludedPaths).toEqual([])
  })

  it('语言与外观：默认自动；保留合法取值，非法取值用默认值', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ language: 'auto', uiLanguage: 'auto', theme: 'auto' })
    expect(mergeSettings({ language: 'zh-TW', uiLanguage: 'en', theme: 'dark' })).toEqual({
      ...DEFAULT_SETTINGS,
      language: 'zh-TW',
      uiLanguage: 'en',
      theme: 'dark'
    })
    expect(mergeSettings({ language: 'en', uiLanguage: 'ja', theme: 'neon' })).toEqual(DEFAULT_SETTINGS)
    expect(mergeSettings({ language: null, uiLanguage: 1, theme: ['dark'] })).toEqual(DEFAULT_SETTINGS)
  })
})

describe('加速设置', () => {
  it('默认关闭，不替换原链接，没有改动；下载文件夹默认开启，下载次数默认关闭', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      accelerate: false,
      accelerateImages: false,
      failover: false,
      folderDownload: true,
      downloadCount: false,
      categories: [],
      removedCategories: [],
      customSources: [],
      removedSources: [],
      replaceCategory: '',
      releaseAcceleratePosition: 'below-name'
    })
  })

  it('保留合法字段；丢弃类型不符的字段与不合法的分类、加速源', () => {
    const mirror = { id: 'custom-1', name: 'Mirror', template: 'https://mirror.example/{url}', category: 'category-1' }
    expect(
      mergeSettings({
        accelerate: true,
        accelerateImages: true,
        failover: 'yes',
        folderDownload: false,
        downloadCount: true,
        categories: [{ id: 'category-1', name: 'Team' }, { id: 'category-2' }],
        removedCategories: ['wget-la', 'category-1'],
        customSources: [mirror, { id: 'custom-2', name: 'HTTP', template: 'http://insecure.example/{url}' }],
        removedSources: ['gh-monlor', 3],
        replaceCategory: 'category-1'
      })
    ).toEqual({
      ...DEFAULT_SETTINGS,
      accelerate: true,
      accelerateImages: true,
      folderDownload: false,
      downloadCount: true,
      categories: [{ id: 'category-1', name: 'Team' }],
      removedCategories: ['wget-la'],
      customSources: [mirror],
      removedSources: ['gh-monlor'],
      replaceCategory: 'category-1'
    })
    expect(
      mergeSettings({
        accelerateImages: 'yes',
        folderDownload: 0,
        downloadCount: 'yes',
        releaseAcceleratePosition: 'somewhere',
        categories: 'x',
        removedCategories: {},
        customSources: 'x',
        removedSources: {},
        replaceCategory: 'gone'
      })
    ).toEqual(DEFAULT_SETTINGS)
  })
})

describe('旧版本的加速设置', () => {
  it('首选为自动选择：开启故障转移；其余首选不再使用', () => {
    expect(mergeSettings({ accelerateSource: 'auto' }).failover).toBe(true)
    const merged = mergeSettings({ accelerateSource: 'gh-proxy-hk' })
    expect(merged).toEqual(DEFAULT_SETTINGS)
    expect(Object.hasOwn(merged, 'accelerateSource')).toBe(false)
  })

  it('没有分类的自定义源归入「自定义」；与内置源重复的去掉', () => {
    const copy = { id: 'custom-1', name: 'Mirror', template: 'https://gh-proxy.com' }
    const mirror = { id: 'custom-2', name: 'Mirror 2', template: 'https://mirror.example/{url}' }
    expect(mergeSettings({ customSources: [copy, mirror] }).customSources).toEqual([{ ...mirror, category: 'custom' }])
  })
})

describe('搜索净化', () => {
  it('默认开启；保留布尔值，其余用默认值', () => {
    expect(DEFAULT_SETTINGS.purifySearch).toBe(true)
    expect(mergeSettings({ purifySearch: false }).purifySearch).toBe(false)
    expect(mergeSettings({ purifySearch: 'no' }).purifySearch).toBe(true)
  })

  it('内置规则：默认开启；保留布尔值，其余用默认值', () => {
    expect(DEFAULT_SETTINGS.purifyBuiltin).toBe(true)
    expect(mergeSettings({ purifyBuiltin: false }).purifyBuiltin).toBe(false)
    expect(mergeSettings({ purifyBuiltin: 1 }).purifyBuiltin).toBe(true)
  })

  it.each([undefined, null, 'x', { 0: '@octocat' }])('屏蔽规则不是数组 %s → 没有规则', input => {
    expect(sanitizeSearchBlockRules(input)).toEqual([])
  })

  it('屏蔽规则：过滤非字符串与空行，去掉首尾空白', () => {
    expect(sanitizeSearchBlockRules([' @octocat ', '', '  ', 3, null, 'vuejs/core'])).toEqual(['@octocat', 'vuejs/core'])
  })
})

describe('搜索下拉面板优化', () => {
  it('默认开启；旧配置补齐默认值，并保留合法布尔值', () => {
    expect(DEFAULT_SETTINGS.searchDropdownOptimization).toBe(true)
    expect(mergeSettings({}).searchDropdownOptimization).toBe(true)
    expect(mergeSettings({ searchDropdownOptimization: false }).searchDropdownOptimization).toBe(false)
    expect(mergeSettings({ searchDropdownOptimization: 'no' }).searchDropdownOptimization).toBe(true)
  })
})

describe('双语对照', () => {
  it('默认关闭，使用并排样式，范围默认全部；旧配置补齐默认值', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ bilingual: false, bilingualStyle: 'inline', bilingualScopes: DEFAULT_BILINGUAL_SCOPES })
    expect(mergeSettings({ translation: true })).toEqual(DEFAULT_SETTINGS)
  })

  it('保留合法设置，范围丢弃未知项、去重并按固定顺序', () => {
    expect(mergeSettings({ bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['other', 'pulls', 'unknown', 'pulls'] })).toEqual(
      {
        ...DEFAULT_SETTINGS,
        bilingual: true,
        bilingualStyle: 'brackets',
        bilingualScopes: ['pulls', 'other']
      }
    )
    expect(mergeSettings({ bilingualStyle: 'hover' }).bilingualStyle).toBe('hover')
    expect(mergeSettings({ bilingualScopes: [] }).bilingualScopes).toEqual([])
  })

  it('类型不符、未知样式和非数组范围用默认值', () => {
    expect(mergeSettings({ bilingual: 'yes', bilingualStyle: 'stacked', bilingualScopes: 'issues' })).toEqual(DEFAULT_SETTINGS)
    expect(mergeSettings({ bilingual: 1, bilingualStyle: null, bilingualScopes: null })).toEqual(DEFAULT_SETTINGS)
  })

  it('存储更新与监听保留开关、样式和范围', async () => {
    const callback = vi.fn()
    const stop = watchSettings(callback)
    const patch = { bilingual: true, bilingualStyle: 'hover', bilingualScopes: ['pulls'] } as const
    const next = await updateSettings(patch)
    expect(await getSettings()).toEqual({ ...DEFAULT_SETTINGS, ...patch })
    expect(callback).toHaveBeenLastCalledWith(next, DEFAULT_SETTINGS)
    stop()
  })
})

describe('时间格式', () => {
  it('默认按元素渲染；自定义写法默认为 YYYY-MM-DD HH:mm', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ timeFormat: 'default', customTimeFormat: 'YYYY-MM-DD HH:mm' })
  })

  it('保留合法值，写法去掉首尾空白；类型不符的用默认值', () => {
    expect(mergeSettings({ timeFormat: 'custom', customTimeFormat: '  YYYY/MM/DD  ' })).toEqual({
      ...DEFAULT_SETTINGS,
      timeFormat: 'custom',
      customTimeFormat: 'YYYY/MM/DD'
    })
    expect(mergeSettings({ timeFormat: 'custom', customTimeFormat: '' }).customTimeFormat).toBe('')
    expect(mergeSettings({ timeFormat: 'relative', customTimeFormat: 42 })).toEqual(DEFAULT_SETTINGS)
  })
})

describe('自动加载、图片预览、新标签页打开', () => {
  it('默认都关闭；自动加载的范围默认全部，新标签页打开的范围默认为站外链接与搜索结果，没有自定义页面', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({
      autoLoad: false,
      autoLoadScopes: DEFAULT_AUTO_LOAD_SCOPES,
      imagePreview: false,
      newTab: false,
      newTabScopes: ['external', 'search'],
      newTabPaths: []
    })
  })

  it('保留合法字段；范围丢弃未知项、按固定顺序；类型不符的用默认值', () => {
    expect(
      mergeSettings({
        autoLoad: true,
        autoLoadScopes: ['other', 'issues', 'unknown'],
        imagePreview: true,
        newTab: true,
        newTabScopes: ['issues', 'external', 'unknown'],
        newTabPaths: ['/*/*/releases']
      })
    ).toEqual({
      ...DEFAULT_SETTINGS,
      autoLoad: true,
      autoLoadScopes: ['issues', 'other'],
      imagePreview: true,
      newTab: true,
      newTabScopes: ['external', 'issues'],
      newTabPaths: ['/*/*/releases']
    })
    expect(
      mergeSettings({
        autoLoad: 'yes',
        autoLoadScopes: 'issues',
        imagePreview: 1,
        newTab: null,
        newTabScopes: 'search',
        newTabPaths: ['/a', 2]
      })
    ).toEqual(DEFAULT_SETTINGS)
    expect(mergeSettings({ newTabScopes: [] }).newTabScopes).toEqual([])
    expect(mergeSettings({ autoLoadScopes: [] }).autoLoadScopes).toEqual([])
  })
})

describe('汉化', () => {
  it('默认开启；保留布尔值，其余用默认值', () => {
    expect(DEFAULT_SETTINGS.translation).toBe(true)
    expect(mergeSettings({ translation: false })).toEqual({ ...DEFAULT_SETTINGS, translation: false })
    expect(mergeSettings({ translation: 'no' }).translation).toBe(true)
  })

  it('总开关与汉化都开启才翻译', () => {
    expect(isTranslationOn({ enabled: true, translation: true })).toBe(true)
    expect(isTranslationOn({ enabled: true, translation: false })).toBe(false)
    expect(isTranslationOn({ enabled: false, translation: true })).toBe(false)
  })
})

describe('中文版自述', () => {
  it('默认关闭；保留布尔值，其余用默认值', () => {
    expect(DEFAULT_SETTINGS.chineseReadme).toBe(false)
    expect(mergeSettings({ chineseReadme: true })).toEqual({ ...DEFAULT_SETTINGS, chineseReadme: true })
    expect(mergeSettings({ chineseReadme: 'yes' }).chineseReadme).toBe(false)
  })
})

describe('更新时间着色', () => {
  it('默认关闭，范围默认全部；保留布尔值与合法范围，其余用默认值', () => {
    expect(DEFAULT_SETTINGS.freshness).toBe(false)
    expect(DEFAULT_SETTINGS.freshnessScopes).toEqual(['repository', 'search'])
    expect(mergeSettings({ freshness: true, freshnessScopes: ['search', 'unknown'] })).toEqual({
      ...DEFAULT_SETTINGS,
      freshness: true,
      freshnessScopes: ['search']
    })
    expect(mergeSettings({ freshness: 1, freshnessScopes: 'search' })).toEqual(DEFAULT_SETTINGS)
    expect(mergeSettings({ freshnessScopes: [] }).freshnessScopes).toEqual([])
  })

  it('时段：默认 30、365 天，颜色都为空，不加背景色；存储值逐项校验（见 shared/freshness）', () => {
    const empty = { light: '', dark: '' }
    expect(DEFAULT_SETTINGS.freshnessRanges).toEqual({
      ranges: [
        { days: 30, text: empty, background: empty },
        { days: 365, text: empty, background: empty }
      ],
      stale: { text: empty, background: empty }
    })
    expect(DEFAULT_SETTINGS.freshnessBackground).toBe(false)
    const merged = mergeSettings({
      freshnessRanges: { ranges: [{ days: 7, text: { light: '#CF222E', dark: 'red' } }] },
      freshnessBackground: true
    })
    expect(merged.freshnessRanges.ranges).toEqual([{ days: 7, text: { light: '#cf222e', dark: 'red' }, background: empty }])
    expect(merged.freshnessBackground).toBe(true)
    expect(mergeSettings({ freshnessRanges: 'Sample text' }).freshnessRanges).toEqual(DEFAULT_SETTINGS.freshnessRanges)
  })

  it('1.6 的设置（freshnessDays、freshnessColors）：换算成时段，保存时不再写入', () => {
    const merged = mergeSettings({ freshnessDays: { fresh: 7, recent: 90 }, freshnessColors: { recent: { light: '', dark: '#d29922' } } })
    expect(merged.freshnessRanges.ranges.map(range => [range.days, range.text.dark])).toEqual([
      [7, ''],
      [90, '#d29922']
    ])
    expect(merged).not.toHaveProperty('freshnessDays')
    expect(merged).not.toHaveProperty('freshnessColors')
  })
})

describe('更新检查', () => {
  it('默认开启、每天；不合法的用默认', () => {
    expect(DEFAULT_SETTINGS.updateCheck).toBe(true)
    expect(DEFAULT_SETTINGS.updateInterval).toBe('daily')
    expect(mergeSettings({ updateCheck: false, updateInterval: 'weekly' })).toMatchObject({ updateCheck: false, updateInterval: 'weekly' })
    expect(mergeSettings({ updateCheck: 'no', updateInterval: 'hourly' })).toMatchObject({ updateCheck: true, updateInterval: 'daily' })
  })
})

describe('matchesPathPattern', () => {
  it('* 匹配单段，** 匹配任意多段，含下级路径，不分大小写；不以 / 开头的规则无效', () => {
    expect(matchesPathPattern('/vuejs/core/releases', ['/*/*/releases'])).toBe(true)
    expect(matchesPathPattern('/vuejs/core/releases/tag/v3.5.0', ['/*/*/releases'])).toBe(true)
    expect(matchesPathPattern('/vuejs/core/tags', ['/*/*/releases'])).toBe(false)
    expect(matchesPathPattern('/vuejs/core/wiki/Home', ['/**/wiki'])).toBe(true)
    expect(matchesPathPattern('/VueJS/Core', [' /vuejs/core '])).toBe(true)
    expect(matchesPathPattern('/vuejs/core', ['vuejs/core'])).toBe(false)
    expect(matchesPathPattern('/vuejs/core', [])).toBe(false)
  })

  it.each([
    ['/a/b', ['/*'], true],
    ['/a/b', ['/*b'], false],
    ['/a/b', ['/**b'], true],
    ['/a/b', ['/***/b'], true],
    ['/a+b/[c]?(d)$^|\\', ['/a+b/[c]?(d)$^|\\'], true],
    ['/aab/cd', ['/a+b/[c]?(d)$^|\\'], false],
    ['/Ω', ['/ω'], true],
    ['/K', ['/k'], false],
    ['/ſ', ['/s'], false],
    ['/ẞ', ['/ß'], false],
    ['/a\nb', ['/*'], true],
    ['/a\nb', ['/**'], false],
    ['/a/\nb', ['/a'], false]
  ])('保留通配符、字面字符与大小写语义：%j 对 %j → %s', (pathname, patterns, expected) => {
    expect(matchesPathPattern(pathname, patterns)).toBe(expected)
  })

  it('短路径与通配符组合保持原先正则的匹配语义', () => {
    const combinations = (alphabet: readonly string[], max: number): string[] => {
      const result = ['']
      let layer = ['']
      for (let length = 1; length <= max; length += 1) {
        layer = layer.flatMap(prefix => alphabet.map(char => prefix + char))
        result.push(...layer)
      }
      return result
    }
    const paths = combinations(['a', 'A', '/', '\n'], 4)
    for (const suffix of combinations(['a', '/', '*', '.'], 3)) {
      const pattern = `/${suffix}`
      const source = pattern
        .replace(/\/+$/, '')
        .split(/(\*\*|\*)/)
        .map(part => (part === '**' ? '.*' : part === '*' ? '[^/]*' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')))
        .join('')
      const previous = new RegExp(`^${source}(?:/.*)?$`, 'i')
      for (const pathname of paths) {
        expect(matchesPathPattern(pathname, [pattern]), JSON.stringify({ pattern, pathname })).toBe(previous.test(pathname))
      }
    }
  })
})

describe('sanitizeCustomEntries', () => {
  it.each([undefined, null, 'x', ['a', 'b']])('非对象 %s → 空对象', input => {
    expect(sanitizeCustomEntries(input)).toEqual({})
  })

  it('过滤非字符串值与空键空值', () => {
    expect(sanitizeCustomEntries({ Issues: '议题', ' ': '空', Empty: '  ', Count: 3, Pulls: '拉取请求' })).toEqual({
      Issues: '议题',
      Pulls: '拉取请求'
    })
  })
})

describe('isPathExcluded', () => {
  it.each([
    ['/settings', ['/settings'], true],
    ['/settings/profile', ['/settings'], true],
    ['/settingsx', ['/settings'], false],
    ['/vuejs/core/wiki', ['/*/*/wiki'], true],
    ['/vuejs/core/wiki/Home', ['/*/*/wiki'], true],
    ['/vuejs/wiki', ['/*/*/wiki'], false],
    ['/a/b/c/wiki', ['/**/wiki'], true],
    ['/Settings', ['/settings'], true],
    ['/settings', ['/settings/'], true],
    ['/settings', ['  /settings  '], true],
    ['/settings', ['settings'], false],
    ['/a.b', ['/a.b'], true],
    ['/aXb', ['/a.b'], false],
    ['/anything', [], false]
  ])('%s 对 %j → %s', (pathname, patterns, expected) => {
    expect(isPathExcluded(pathname, patterns)).toBe(expected)
  })
})

describe('normalizeExcludedPath', () => {
  it('去掉首尾空白', () => {
    expect(normalizeExcludedPath(' /settings ')).toBe('/settings')
    expect(normalizeExcludedPath('/*/*/wiki')).toBe('/*/*/wiki')
  })

  it('不以 / 开头：无效', () => {
    for (const value of ['', '  ', 'settings', '*/wiki']) expect(normalizeExcludedPath(value), value).toBeUndefined()
  })
})

describe('排除此页 / 取消排除', () => {
  it('根路径不可排除', () => {
    expect(canExcludePath('/')).toBe(false)
    expect(canExcludePath('')).toBe(false)
    expect(canExcludePath('/vuejs/core')).toBe(true)
  })

  it('加入当前路径，去掉末尾斜杠', () => {
    expect(addExcludedPath(['/settings'], '/vuejs/core/')).toEqual(['/settings', '/vuejs/core'])
  })

  it('已命中或根路径时原样返回', () => {
    const patterns = ['/vuejs']
    expect(addExcludedPath(patterns, '/vuejs/core')).toBe(patterns)
    expect(addExcludedPath(patterns, '/')).toBe(patterns)
  })

  it('移除所有命中当前路径的规则', () => {
    expect(removeExcludedPath(['/vuejs', '/*/*/wiki', '/settings', '/vuejs/core'], '/vuejs/core')).toEqual(['/*/*/wiki', '/settings'])
  })
})

describe('存储读写', () => {
  it('无存储值时返回默认设置', async () => {
    expect(await getSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('旧版连续覆盖设置时，监听与重新读取都保留已关闭的范围；显式写入优先', async () => {
    await updateSettings({ freshnessScopes: [] })
    const callback = vi.fn()
    const stop = watchSettings(callback)
    try {
      await settingsItem.setValue({ enabled: false })
      await settingsItem.setValue({ enabled: true })
      expect(callback).toHaveBeenLastCalledWith(
        expect.objectContaining({ enabled: true, freshnessScopes: [] }),
        expect.objectContaining({ enabled: false, freshnessScopes: [] })
      )
      expect((await getSettings()).freshnessScopes).toEqual([])
      await updateSettings({ freshnessScopes: ['search'] })
      expect((await getSettings()).freshnessScopes).toEqual(['search'])
      await settingsItem.setValue({ enabled: false })
      expect((await updateSettings({ freshness: true })).freshnessScopes).toEqual(['search'])
    } finally {
      stop()
    }
  })

  it('两个设置页共用同一把锁，后一个范围补丁基于前一个的结果', async () => {
    let queue = Promise.resolve<unknown>(undefined)
    const request = vi.fn((_name: string, write: () => Promise<unknown>) => {
      queue = queue.then(write)
      return queue
    })
    vi.stubGlobal('navigator', { locks: { request } })
    try {
      await Promise.all([
        updateSettings(current => ({ freshnessScopes: toggleFreshnessScope(current.freshnessScopes, 'repository', false) })),
        updateSettings(current => ({ freshnessScopes: toggleFreshnessScope(current.freshnessScopes, 'search', false) }))
      ])
      expect(request.mock.calls.map(([name]) => name)).toEqual(['gcn:settings', 'gcn:settings'])
      expect((await getSettings()).freshnessScopes).toEqual([])
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('updateSettings 合并写入', async () => {
    await settingsItem.setValue({ translateTime: false })
    const next = await updateSettings({ enabled: false })
    expect(next).toEqual({ ...DEFAULT_SETTINGS, enabled: false, translateTime: false })
    expect(await settingsItem.getValue()).toEqual({ ...next, collectUntranslated: false })
  })

  it('updateSettings 传函数：按写入前存储中的最新设置计算', async () => {
    await settingsItem.setValue({ removedSources: ['wget-la'] })
    const next = await updateSettings(current => ({ removedSources: [...current.removedSources, 'ghfast'] }))
    expect(next.removedSources).toEqual(['wget-la', 'ghfast'])
    expect((await getSettings()).removedSources).toEqual(['wget-la', 'ghfast'])
  })

  it.each<[string, Record<string, unknown>]>([
    ['开启', { collectUntranslated: true }],
    ['关闭', { collectUntranslated: false }],
    ['没有该字段', {}]
  ])(
    '旧版本的 collectUntranslated（%s）：读取时忽略；写入时固定为 false（设置会同步，未更新的旧版本读不到时按开启处理）',
    async (_name, legacy) => {
      await fakeBrowser.storage.sync.set({ settings: { enabled: false, ...legacy } })
      expect(await getSettings()).toEqual({ ...DEFAULT_SETTINGS, enabled: false })
      const next = await updateSettings({ translateTitle: false })
      expect(Object.hasOwn(next, 'collectUntranslated')).toBe(false)
      expect(await settingsItem.getValue()).toEqual({
        ...DEFAULT_SETTINGS,
        enabled: false,
        translateTitle: false,
        collectUntranslated: false
      })
    }
  )

  it('watchSettings 回调合并后的设置与变化前的设置', async () => {
    const callback = vi.fn()
    const stop = watchSettings(callback)
    await settingsItem.setValue({ enabled: false, excludedPaths: 'bad' as never })
    expect(callback).toHaveBeenLastCalledWith({ ...DEFAULT_SETTINGS, enabled: false }, DEFAULT_SETTINGS)
    await settingsItem.setValue({ enabled: false, paymentForm: false })
    expect(callback).toHaveBeenLastCalledWith(
      { ...DEFAULT_SETTINGS, enabled: false, paymentForm: false },
      { ...DEFAULT_SETTINGS, enabled: false }
    )
    stop()
  })

  it('汉化付款表单默认开启；类型不符时按默认', () => {
    expect(DEFAULT_SETTINGS.paymentForm).toBe(true)
    expect(mergeSettings({ paymentForm: false }).paymentForm).toBe(false)
    expect(mergeSettings({ paymentForm: 'no' }).paymentForm).toBe(true)
  })

  it('setCustomEntries 过滤后写入', async () => {
    const saved = await setCustomEntries({ Issues: '议题', Bad: ' ' })
    expect(saved).toEqual({ Issues: '议题' })
    expect(await customEntriesItem.getValue()).toEqual({ Issues: '议题' })
    expect(await getCustomEntries()).toEqual({ Issues: '议题' })
  })

  it('watchCustomEntries 回调过滤后的词条', async () => {
    const callback = vi.fn()
    const stop = watchCustomEntries(callback)
    await customEntriesItem.setValue({ Pulls: '拉取请求', Bad: 1 as never })
    expect(callback).toHaveBeenLastCalledWith({ Pulls: '拉取请求' })
    stop()
  })

  it('屏蔽规则存于 local 区：无存储值时没有规则；setSearchBlockRules 过滤后写入', async () => {
    expect(await getSearchBlockRules()).toEqual([])
    const saved = await setSearchBlockRules(['@octocat', ' '])
    expect(saved).toEqual(['@octocat'])
    expect(await fakeBrowser.storage.local.get('searchBlockRules')).toEqual({ searchBlockRules: ['@octocat'] })
    expect(await getSearchBlockRules()).toEqual(['@octocat'])
  })

  it('watchSearchBlockRules 回调过滤后的规则', async () => {
    const callback = vi.fn()
    const stop = watchSearchBlockRules(callback)
    await searchBlockRulesItem.setValue(['vuejs/core', 1 as never])
    expect(callback).toHaveBeenLastCalledWith(['vuejs/core'])
    stop()
  })
})
