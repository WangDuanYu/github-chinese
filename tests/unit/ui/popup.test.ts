import { enableAutoUnmount, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { fakeBrowser } from 'wxt/testing/fake-browser'
import { clearToasts } from '../../../src/components/toast'
import { REPOSITORY_URL } from '../../../src/shared/extension'
import { getSettings, settingsItem } from '../../../src/shared/settings'
import {
  STATUS,
  contentMissing,
  contentWith,
  focusWindow,
  mockContent,
  mockPermission,
  mockVersion,
  openTab,
  seedChineseUi,
  settle,
  ZH_SETTINGS
} from './helpers'
import { importSfc, required } from './sfc'

const App = await importSfc(() => import('../../../src/entrypoints/popup/App.vue'))

const REPO_URL = 'https://github.com/vuejs/core'

enableAutoUnmount(afterEach)

/** attached：接入文档（label 与控件的关联只在文档内生效） */
async function render(attached = false): Promise<VueWrapper> {
  const wrapper = mount(required(App), attached ? { attachTo: document.body } : {})
  await settle()
  return wrapper
}

function button(scope: VueWrapper | DOMWrapper<Element>, text: string): DOMWrapper<HTMLButtonElement> {
  const found = scope.findAll('button').find(item => item.text() === text)
  if (!found) throw new Error(`未找到按钮：${text}`)
  return found as DOMWrapper<HTMLButtonElement>
}

function hasButton(wrapper: VueWrapper, text: string): boolean {
  return wrapper.findAll('button').some(item => item.text() === text)
}

function stateText(wrapper: VueWrapper): string {
  return wrapper.get('[data-test="state"]').text()
}

/** 有标题的分区（常规、语言），按标题查找 */
function section(wrapper: VueWrapper, title: string): DOMWrapper<Element> {
  const found = wrapper.findAll('section').find(item => item.find('h2').exists() && item.get('h2').text() === title)
  if (!found) throw new Error(`未找到分区：${title}`)
  return found
}

/** 页面顶部的提示文字（读屏朗读的区域内），先显示的在前 */
function toastTexts(wrapper: VueWrapper): string[] {
  return wrapper
    .get('[aria-live="polite"]')
    .findAll('.ui-toast')
    .map(toast => toast.text())
}

function headings(wrapper: VueWrapper): string[] {
  return wrapper.findAll('h2').map(item => item.text())
}

function switchOf(scope: VueWrapper | DOMWrapper<Element>, label: string): DOMWrapper<HTMLButtonElement> {
  const labelEl = scope.findAll('label').find(item => item.text() === label)
  if (!labelEl) throw new Error(`未找到开关：${label}`)
  return scope.get(`#${CSS.escape(labelEl.attributes('for') ?? '')}`) as DOMWrapper<HTMLButtonElement>
}

/** 下拉框的按钮 */
function select(wrapper: VueWrapper, name: string): DOMWrapper<HTMLButtonElement> {
  return wrapper.get(`[data-test="${name}"]`) as DOMWrapper<HTMLButtonElement>
}

/** 下拉框的选项：在按钮 aria-controls 指向的列表里 */
function optionsOf(wrapper: VueWrapper, name: string): DOMWrapper<Element>[] {
  const id = select(wrapper, name).attributes('aria-controls') ?? ''
  return wrapper.get(`#${CSS.escape(id)}`).findAll('[role="option"]')
}

function optionLabels(wrapper: VueWrapper, name: string): string[] {
  return optionsOf(wrapper, name).map(option => option.text())
}

function optionLangs(wrapper: VueWrapper, name: string): (string | undefined)[] {
  return optionsOf(wrapper, name).map(option => option.attributes('lang'))
}

/** 选中项的文字 */
function selectedLabel(wrapper: VueWrapper, name: string): string | undefined {
  return optionsOf(wrapper, name)
    .find(option => option.attributes('aria-selected') === 'true')
    ?.text()
}

/** 按钮上显示的当前值：去掉对读屏隐藏、只用来撑开宽度的部分 */
function shownLabel(wrapper: VueWrapper, name: string): string {
  const clone = select(wrapper, name).element.cloneNode(true) as HTMLElement
  for (const hidden of clone.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return clone.textContent?.trim() ?? ''
}

/** 打开下拉并点选项 */
async function choose(wrapper: VueWrapper, name: string, label: string): Promise<void> {
  await select(wrapper, name).trigger('click')
  const option = optionsOf(wrapper, name).find(item => item.text() === label)
  if (!option) throw new Error(`未找到选项：${label}`)
  await option.trigger('click')
}

describe.skipIf(!App)('弹出页组件', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
    mockVersion('1.2.3')
    mockPermission(true)
  })

  afterEach(() => {
    delete document.documentElement.dataset.theme
    clearToasts()
    vi.restoreAllMocks()
  })

  it('标题后紧跟版本号（不在标题内）', async () => {
    mockContent(contentWith())
    const wrapper = await render()
    const title = wrapper.get('h1')
    const version = wrapper.get('[data-test="version"]')
    expect(title.text()).toBe('GitHub 中文化')
    expect(version.text()).toBe('v1.2.3')
    expect(title.element.nextElementSibling).toBe(version.element)
  })

  it('读不到版本号时不显示', async () => {
    vi.spyOn(fakeBrowser.runtime, 'getManifest').mockImplementation(() => {
      throw new Error('不可用')
    })
    mockContent(contentWith())
    const wrapper = await render()
    expect(wrapper.find('[data-test="version"]').exists()).toBe(false)
  })

  it('启用下方是状态行：左侧为「状态」，右侧为当前页状态', async () => {
    await openTab(REPO_URL)
    mockContent(contentWith())
    const wrapper = await render()
    const status = wrapper.get('section')
    const label = status.findAll('span').find(item => item.text() === '状态')
    const toggle = status.get('[role="switch"]').element
    const state = status.get('[data-test="state"]').element
    expect(label).toBeDefined()
    expect(toggle.compareDocumentPosition(label!.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(label!.element.compareDocumentPosition(state) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(state.textContent?.trim()).toBe('已翻译')
  })

  it('启用开关写入存储', async () => {
    await openTab(REPO_URL)
    mockContent(contentWith())
    const wrapper = await render()
    const toggle = wrapper.get('[role="switch"]')
    expect(toggle.attributes('aria-checked')).toBe('true')
    expect(wrapper.get(`label[for="${toggle.attributes('id')}"]`).text()).toBe('启用')

    await toggle.trigger('click')
    await settle()
    expect((await getSettings()).enabled).toBe(false)
    expect(toggle.attributes('aria-checked')).toBe('false')
  })

  it('非 GitHub 页面 → 不可用，无页面操作', async () => {
    await openTab('https://example.com/')
    mockContent(contentWith())
    const wrapper = await render()
    expect(stateText(wrapper)).toBe('不可用')
    expect(hasButton(wrapper, '排除此页')).toBe(false)
    expect(hasButton(wrapper, '刷新')).toBe(false)
    expect(hasButton(wrapper, '设置')).toBe(true)
  })

  it('没有未翻译一行与收集开关；存储里有旧版本的未翻译文本也不显示', async () => {
    await openTab(REPO_URL)
    await fakeBrowser.storage.local.set({
      'untranslated:Code': { count: 3, kinds: 1, seen: 1, pages: { code: 2 } },
      untranslatedMeta: { count: 1, full: true }
    })
    mockContent(contentWith())
    const wrapper = await render()
    expect(wrapper.find('[data-test="untranslated"]').exists()).toBe(false)
    for (const text of ['未翻译', '收集', '已满']) expect(wrapper.text()).not.toContain(text)
    for (const text of ['复制', '清空']) expect(hasButton(wrapper, text)).toBe(false)
  })

  it('无响应 → 未就绪 + 刷新', async () => {
    const tabId = await openTab(REPO_URL)
    mockContent(contentMissing)
    const reload = vi.fn(async () => undefined)
    vi.spyOn(fakeBrowser.tabs, 'reload').mockImplementation(reload as never)
    const wrapper = await render()
    expect(stateText(wrapper)).toBe('未就绪')
    await button(wrapper, '刷新').trigger('click')
    expect(reload).toHaveBeenCalledWith(tabId)
  })

  it.each([
    [{ ...STATUS, active: true }, '已翻译'],
    [{ ...STATUS, active: false, excluded: true }, '已排除'],
    [{ ...STATUS, active: false, excluded: false }, '已停用']
  ])('状态 → %s', async (status, expected) => {
    await openTab(REPO_URL)
    mockContent(contentWith(status))
    expect(stateText(await render())).toBe(expected)
  })

  it('总开关开着、汉化关闭 → 未翻译', async () => {
    await settingsItem.setValue({ ...ZH_SETTINGS, translation: false })
    await openTab(REPO_URL)
    mockContent(contentWith({ ...STATUS, active: false, excluded: false }))
    expect(stateText(await render())).toBe('未翻译')
  })

  it('未授权 → 授权按钮在点击时请求权限', async () => {
    mockPermission(false)
    await focusWindow()
    mockContent(contentWith())
    const request = vi.fn(async () => false)
    vi.spyOn(fakeBrowser.permissions, 'request').mockImplementation(request as never)
    const wrapper = await render()
    expect(stateText(wrapper)).toBe('未授权')

    await button(wrapper, '授权').trigger('click')
    expect(request).toHaveBeenCalledWith({
      origins: [
        'https://github.com/*',
        'https://gist.github.com/*',
        'https://www.githubstatus.com/*',
        'https://help.github.com/*',
        'https://support.github.com/*'
      ]
    })
  })

  it('未启用的企业版站点（像 GitHub 的页面）→ 未授权，授权申请该站点；授权后显示状态与排除按钮', async () => {
    await openTab('https://github.example.com/octocat/hello-world/issues')
    vi.spyOn(fakeBrowser.scripting, 'executeScript').mockResolvedValue([{ frameId: 0, result: true }] as never)
    mockContent(contentWith())
    const request = vi.spyOn(fakeBrowser.permissions, 'request')
    const wrapper = await render()
    expect(stateText(wrapper)).toBe('未授权')
    expect(hasButton(wrapper, '排除此页')).toBe(false)

    await button(wrapper, '授权').trigger('click')
    expect(request).toHaveBeenCalledWith({ origins: ['*://github.example.com/*', '*://gist.github.example.com/*'] })
    await settle()
    expect(stateText(wrapper)).toBe('已翻译')
    expect(hasButton(wrapper, '排除此页')).toBe(true)
  })

  it('排除此页 / 取消排除', async () => {
    await openTab(`${REPO_URL}/issues`)
    mockContent(contentWith())
    const wrapper = await render()

    await button(wrapper, '排除此页').trigger('click')
    await settle()
    expect((await getSettings()).excludedPaths).toEqual(['/vuejs/core/issues'])

    await button(wrapper, '取消排除').trigger('click')
    await settle()
    expect((await getSettings()).excludedPaths).toEqual([])
    expect(hasButton(wrapper, '排除此页')).toBe(true)
  })

  it('已被规则排除的页面显示取消排除', async () => {
    await openTab(`${REPO_URL}/wiki`)
    await settingsItem.setValue({ ...ZH_SETTINGS, excludedPaths: ['/*/*/wiki'] })
    mockContent(contentWith({ ...STATUS, active: false, excluded: true }))
    const wrapper = await render()
    expect(stateText(wrapper)).toBe('已排除')
    expect(hasButton(wrapper, '取消排除')).toBe(true)
  })

  it('根路径的排除按钮不可用', async () => {
    await openTab('https://github.com/')
    mockContent(contentWith())
    const wrapper = await render()
    expect(button(wrapper, '排除此页').element.disabled).toBe(true)
  })

  describe('设置', () => {
    it('打开设置页并关闭弹出页', async () => {
      mockContent(contentWith())
      const open = vi.spyOn(fakeBrowser.runtime, 'openOptionsPage').mockResolvedValue(undefined as never)
      const close = vi.spyOn(window, 'close').mockImplementation(() => undefined)
      const wrapper = await render()
      await button(wrapper, '设置').trigger('click')
      await settle()
      expect(open).toHaveBeenCalledTimes(1)
      expect(close).toHaveBeenCalledTimes(1)
    })

    it('打开失败时提示，不关闭弹出页', async () => {
      mockContent(contentWith())
      vi.spyOn(fakeBrowser.runtime, 'openOptionsPage').mockRejectedValue(new Error('失败'))
      const close = vi.spyOn(window, 'close').mockImplementation(() => undefined)
      const wrapper = await render()
      await button(wrapper, '设置').trigger('click')
      await settle()
      expect(toastTexts(wrapper)).toEqual(['打开失败'])
      expect(close).not.toHaveBeenCalled()
    })
  })

  describe('布局', () => {
    it('依次为标题栏、当前页（总开关、状态）、常规、语言、页脚（设置、赞助作者、检查更新、排除此页、GitHub），最后是顶部提示的区域', async () => {
      await openTab(`${REPO_URL}/issues`)
      mockContent(contentWith())
      const wrapper = await render()
      const children = [...wrapper.element.children]
      const app = wrapper.get('.app').element
      const general = section(wrapper, '常规').element
      const language = section(wrapper, '语言').element
      const footer = wrapper.get('footer')
      // 内容区收进 .app：头部、内容、页脚固定，滚动条只在 .app 内
      expect(children.map(item => item.tagName)).toEqual(['HEADER', 'DIV', 'FOOTER', 'DIV', 'DIALOG'])
      expect(children[1]).toBe(app)
      expect([...app.children].map(item => item.tagName)).toEqual(['SECTION', 'SECTION', 'SECTION'])
      expect(children[3]?.getAttribute('aria-live')).toBe('polite')
      expect(toastTexts(wrapper)).toEqual([])
      // 总开关在状态行之前，同在第一个分区
      const status = app.children[0]!
      const toggle = status.querySelector('[role="switch"]')
      const state = status.querySelector('[data-test="state"]')
      expect(toggle?.id).toBe(wrapper.get('[role="switch"]').attributes('id'))
      expect(state).not.toBeNull()
      expect(toggle!.compareDocumentPosition(state!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect([...app.children].indexOf(general)).toBe(1)
      expect([...app.children].indexOf(language)).toBe(2)
      expect(footer.findAll('button, a').map(item => item.attributes('aria-label') ?? item.text())).toEqual([
        '设置',
        '赞助作者',
        '检查更新',
        '排除此页',
        'GitHub'
      ])
    })

    it('页脚的赞助作者按钮位于检查更新左侧并打开打赏弹窗', async () => {
      mockContent(contentWith())
      const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
      const wrapper = await render()
      const sponsorButton = wrapper.get('[data-test="sponsor-author"]')
      const updateButton = wrapper.get('[data-test="check-update"]')
      expect(sponsorButton.element.nextElementSibling).toBe(updateButton.element)

      const dialog = wrapper.get('[data-test="donate-dialog"]')
      expect((dialog.element as HTMLDialogElement).open).toBe(false)
      await sponsorButton.trigger('click')
      await settle()
      expect(showModal).toHaveBeenCalledOnce()
      expect((dialog.element as HTMLDialogElement).open).toBe(true)
      expect(dialog.findAll('[data-test="donate-image"]')).toHaveLength(3)
    })

    it('页脚右侧的 GitHub 图标：在新标签页打开扩展的存储库', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const link = wrapper.get('footer a[data-test="repository"]')
      expect(link.attributes('href')).toBe(REPOSITORY_URL)
      expect(link.attributes('target')).toBe('_blank')
      expect(link.attributes('rel')).toBe('noreferrer')
      expect(link.attributes('aria-label')).toBe('GitHub')
      expect(link.attributes('title')).toBe('GitHub')
      expect(link.get('svg').attributes('aria-hidden')).toBe('true')
    })

    it('宽度 330px，弹出页更宽时铺满（右侧不留空白）', async () => {
      mockContent(contentWith())
      const wrapper = await render(true)
      const style = getComputedStyle(wrapper.get('main').element)
      expect(style.width).toBe('330px')
      expect(style.minWidth).toBe('100%')
    })

    it('常规、语言不折叠，标题为 h2，分区以标题为名', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      expect(wrapper.find('details').exists()).toBe(false)
      expect(headings(wrapper)).toEqual(['常规', '语言'])
      for (const title of ['常规', '语言']) {
        const found = section(wrapper, title)
        expect(found.attributes('aria-labelledby')).toBe(found.get('h2').attributes('id'))
      }
    })

    it('不重复：启用开关只在顶部；语言里没有外观下拉；没有快捷键、排除路径、自定义词条、关于', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      expect(wrapper.findAll('label').filter(item => item.text() === '启用')).toHaveLength(1)
      expect(wrapper.findAll('[role="switch"]')).toHaveLength(16)
      expect(wrapper.findAll('[role="combobox"]').map(item => item.attributes('data-test'))).toEqual(['ui-language', 'page-language'])
      // 下拉是自绘的：没有原生 select（其弹出列表的样式改不了）
      expect(wrapper.find('select').exists()).toBe(false)
      expect(wrapper.find('textarea').exists()).toBe(false)
      for (const text of ['快捷键', '排除路径', '自定义词条', '关于']) expect(wrapper.text()).not.toContain(text)
    })

    it('设置读取前开关、外观按钮、语言下拉不可用，读取后可用', async () => {
      mockContent(contentWith())
      const wrapper = mount(required(App))
      // 读取前的界面语言取决于缓存：按控件类型查找，不按文案
      const disabled = (): boolean[] =>
        wrapper
          .findAll('[role="switch"], [data-test="theme-toggle"], [role="combobox"]')
          .map(item => (item.element as HTMLButtonElement).disabled)
      expect(disabled()).toEqual(Array.from({ length: 19 }, () => true))
      await settle()
      expect(disabled()).toEqual(Array.from({ length: 19 }, () => false))
    })

    it.each([
      ['排除此页', '保存失败'],
      ['设置', '打开失败']
    ])('操作失败的提示（%s）显示在页面顶部，分区布局不变', async (action, message) => {
      await openTab(REPO_URL)
      mockContent(contentWith())
      vi.spyOn(fakeBrowser.storage.sync, 'set').mockRejectedValue(new Error('配额'))
      vi.spyOn(fakeBrowser.runtime, 'openOptionsPage').mockRejectedValue(new Error('失败'))
      const wrapper = await render()
      await button(wrapper, action).trigger('click')
      await settle()
      const children = [...wrapper.element.children]
      expect(children.map(item => item.tagName)).toEqual(['HEADER', 'DIV', 'FOOTER', 'DIV', 'DIALOG'])
      expect(toastTexts(wrapper)).toEqual([message])
      expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    })
  })

  describe('常规', () => {
    it('中英对照默认关闭，开关即时保存；汉化关闭时不可用但保留选择', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const general = section(wrapper, '常规')
      const bilingual = switchOf(general, '中英对照')
      expect(bilingual.attributes('aria-checked')).toBe('false')
      await bilingual.trigger('click')
      await settle()
      expect((await getSettings()).bilingual).toBe(true)
      await switchOf(general, '汉化').trigger('click')
      await settle()
      expect(bilingual.element.disabled).toBe(true)
      expect(bilingual.attributes('aria-checked')).toBe('true')
      expect((await getSettings()).bilingual).toBe(true)
      await switchOf(general, '汉化').trigger('click')
      await settle()
      expect(bilingual.element.disabled).toBe(false)
      expect(bilingual.attributes('aria-checked')).toBe('true')
    })

    it('包含汉化、中英对照、时间本地化、翻译标题、加速下载、净化搜索、优化搜索下拉、自动加载、图片预览、下载次数、下载文件夹、新标签页打开、中文版自述、更新时间着色、存储库分组', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      expect(
        section(wrapper, '常规')
          .findAll('label')
          .map(item => item.text())
      ).toEqual([
        '汉化',
        '中英对照',
        '时间本地化',
        '翻译标题',
        '加速下载',
        '净化搜索',
        '优化搜索下拉',
        '自动加载',
        '图片预览',
        '下载次数',
        '下载文件夹',
        '新标签页打开',
        '中文版\u200b自述',
        '更新时间着色',
        '存储库分组'
      ])
    })

    it('下载次数默认关闭，开关即时保存', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = switchOf(section(wrapper, '常规'), '下载次数')
      expect(toggle.attributes('aria-checked')).toBe('false')
      await toggle.trigger('click')
      await settle()
      expect((await getSettings()).downloadCount).toBe(true)
      expect(toggle.attributes('aria-checked')).toBe('true')
    })

    it('中文版自述默认关闭，开关即时保存', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = switchOf(section(wrapper, '常规'), '中文版\u200b自述')
      expect(toggle.attributes('aria-checked')).toBe('false')
      await toggle.trigger('click')
      await settle()
      expect((await getSettings()).chineseReadme).toBe(true)
      expect(toggle.attributes('aria-checked')).toBe('true')
    })

    it('中文版自述旁有说明按钮：点开显示说明，不切换开关；Esc 收起', async () => {
      mockContent(contentWith())
      const wrapper = await render(true)
      const general = section(wrapper, '常规')
      const helps = general.findAll('[data-test="help-tip"]')
      expect(helps).toHaveLength(2)
      const help = helps.find(item => item.attributes('aria-label') === '中文版\u200b自述说明')!
      expect(help).toBeTruthy()
      expect(help.attributes('aria-label')).toBe('中文版\u200b自述说明')
      const toggle = switchOf(general, '中文版\u200b自述')
      await help.trigger('click')
      await settle()
      const text = document.querySelector('[data-test="help-tip-text"]')
      expect(text?.textContent?.trim()).toBe('显示存储库自带的中文版自述文件（如 README.zh-CN.md）。不翻译原文。')
      expect(toggle.attributes('aria-checked')).toBe('false')
      expect((await getSettings()).chineseReadme).toBe(false)
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      await settle()
      expect(document.querySelector('[data-test="help-tip-text"]')).toBeNull()
      expect(help.attributes('aria-expanded')).toBe('false')
    })

    it('更新时间着色默认关闭，开关即时保存', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = switchOf(section(wrapper, '常规'), '更新时间着色')
      expect(toggle.attributes('aria-checked')).toBe('false')
      await toggle.trigger('click')
      await settle()
      expect((await getSettings()).freshness).toBe(true)
      expect(toggle.attributes('aria-checked')).toBe('true')
    })

    it('加速下载默认关闭，开关即时保存', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = switchOf(section(wrapper, '常规'), '加速下载')
      expect(toggle.attributes('aria-checked')).toBe('false')
      await toggle.trigger('click')
      await settle()
      expect((await getSettings()).accelerate).toBe(true)
      expect(toggle.attributes('aria-checked')).toBe('true')
    })

    it.each([
      ['汉化', 'translation'],
      ['时间本地化', 'translateTime'],
      ['翻译标题', 'translateTitle'],
      ['净化搜索', 'purifySearch'],
      ['优化搜索下拉', 'searchDropdownOptimization'],
      ['下载文件夹', 'folderDownload']
    ] as const)('%s 默认开启，开关即时保存', async (label, key) => {
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = switchOf(section(wrapper, '常规'), label)
      expect(toggle.attributes('aria-checked')).toBe('true')
      await toggle.trigger('click')
      await settle()
      expect((await getSettings())[key]).toBe(false)
      expect(toggle.attributes('aria-checked')).toBe('false')
    })

    it('反映已保存的设置', async () => {
      await settingsItem.setValue({ ...ZH_SETTINGS, translateTime: false })
      mockContent(contentWith())
      const wrapper = await render()
      expect(switchOf(section(wrapper, '常规'), '时间本地化').attributes('aria-checked')).toBe('false')
    })

    it('每个开关一格（紧凑开关）；开启的格子标为开启，随开关切换', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const tiles = (): DOMWrapper<Element>[] => section(wrapper, '常规').findAll('.toggle-grid > .toggle-tile')
      expect(tiles()).toHaveLength(15)
      expect(tiles().every(tile => tile.get('.ui-switch').classes().includes('ui-switch-compact'))).toBe(true)
      const on = (): boolean[] => tiles().map(tile => tile.classes().includes('is-on'))
      const checked = (): boolean[] => tiles().map(tile => tile.get('[role="switch"]').attributes('aria-checked') === 'true')
      expect(on()).toEqual(checked())
      await switchOf(section(wrapper, '常规'), '加速下载').trigger('click')
      await settle()
      expect(tiles()[4]!.classes()).toContain('is-on')
      expect(on()).toEqual(checked())
    })

    it('汉化关闭时时间本地化、翻译标题不可用，格子不标为开启；再开启时恢复', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const general = section(wrapper, '常规')
      const dependents = ['时间本地化', '翻译标题']
      const tileOf = (label: string): DOMWrapper<Element> => {
        const found = general.findAll('.toggle-tile').find(tile => tile.text() === label)
        if (!found) throw new Error(`未找到格子：${label}`)
        return found
      }
      const disabledOf = (label: string): boolean => (switchOf(general, label).element as HTMLButtonElement).disabled
      await switchOf(general, '汉化').trigger('click')
      await settle()
      expect((await getSettings()).translation).toBe(false)
      for (const label of dependents) {
        expect(disabledOf(label)).toBe(true)
        expect(switchOf(general, label).attributes('aria-checked')).toBe('true')
        expect(tileOf(label).classes()).toContain('is-blocked')
        expect(tileOf(label).classes()).not.toContain('is-on')
      }
      expect(disabledOf('加速下载')).toBe(false)
      await switchOf(general, '汉化').trigger('click')
      await settle()
      for (const label of dependents) {
        expect(disabledOf(label)).toBe(false)
        expect(tileOf(label).classes()).toContain('is-on')
        expect(tileOf(label).classes()).not.toContain('is-blocked')
      }
    })

    it('保存失败时在页面顶部提示，开关不变；再次保存成功时收起', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const set = vi.spyOn(fakeBrowser.storage.sync, 'set').mockRejectedValue(new Error('配额'))
      await switchOf(section(wrapper, '常规'), '翻译标题').trigger('click')
      await settle()
      expect(toastTexts(wrapper)).toEqual(['保存失败'])
      expect(switchOf(section(wrapper, '常规'), '翻译标题').attributes('aria-checked')).toBe('true')
      set.mockRestore()
      await switchOf(section(wrapper, '常规'), '翻译标题').trigger('click')
      await settle()
      expect(toastTexts(wrapper)).toEqual([])
      expect(switchOf(section(wrapper, '常规'), '翻译标题').attributes('aria-checked')).toBe('false')
    })

    it('与顶部总开关共用设置：读取一次存储，各自写入都保留', async () => {
      mockContent(contentWith())
      const get = vi.spyOn(fakeBrowser.storage.sync, 'get')
      const wrapper = await render()
      // 设置与分组配置各读一次
      expect(get).toHaveBeenCalledTimes(2)
      await wrapper.get('[role="switch"]').trigger('click')
      await switchOf(section(wrapper, '常规'), '翻译标题').trigger('click')
      await settle()
      expect(await getSettings()).toMatchObject({ enabled: false, translateTitle: false })
    })
  })

  describe('语言', () => {
    it('选项与已保存的设置', async () => {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['zh-HK', 'en'])
      await settingsItem.setValue({ ...ZH_SETTINGS, language: 'zh-CN' })
      mockContent(contentWith())
      const wrapper = await render()
      // 「自动」括注识别结果，用界面语言书写；其余语言名用各自语言书写并标注 lang
      expect(optionLabels(wrapper, 'ui-language')).toEqual(['自动（繁体中文）', '简体中文', '繁體中文', 'English'])
      expect(optionLabels(wrapper, 'page-language')).toEqual(['自动（繁体中文）', '简体中文', '繁體中文'])
      expect(optionLangs(wrapper, 'ui-language')).toEqual([undefined, 'zh-CN', 'zh-TW', 'en'])
      expect(optionLangs(wrapper, 'page-language')).toEqual([undefined, 'zh-CN', 'zh-TW'])
      for (const name of ['ui-language', 'page-language']) {
        expect(selectedLabel(wrapper, name)).toBe('简体中文')
        expect(shownLabel(wrapper, name)).toBe('简体中文')
      }
    })

    it('下拉（按钮与展开的列表）以标签为名', async () => {
      mockContent(contentWith())
      const wrapper = await render(true)
      const language = section(wrapper, '语言')
      for (const [name, label] of [
        ['ui-language', '界面语言'],
        ['page-language', '翻译语言']
      ] as const) {
        const button = select(wrapper, name)
        expect(language.get(`label[for="${button.attributes('id')}"]`).text()).toBe(label)
        await button.trigger('click')
        expect(wrapper.get(`#${CSS.escape(button.attributes('aria-controls') ?? '')}`).attributes('aria-label')).toBe(label)
        await button.trigger('click')
      }
    })

    it('界面语言：写入设置，界面随之切换', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      await choose(wrapper, 'ui-language', 'English')
      await settle()
      expect((await getSettings()).uiLanguage).toBe('en')
      expect(shownLabel(wrapper, 'ui-language')).toBe('English')
      expect(headings(wrapper)).toEqual(['General', 'Language'])
      expect(wrapper.get('h1').text()).toBe('GitHub Chinese')
      expect(document.documentElement.lang).toBe('en')
    })

    it('翻译语言写入设置', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      await choose(wrapper, 'page-language', '繁體中文')
      await settle()
      expect((await getSettings()).language).toBe('zh-TW')
      expect(shownLabel(wrapper, 'page-language')).toBe('繁體中文')
    })

    it('保存失败时提示，下拉仍显示已保存的值（连续失败、跨下拉也一样）', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const autoLabel = optionLabels(wrapper, 'page-language')[0]
      vi.spyOn(fakeBrowser.storage.sync, 'set').mockRejectedValue(new Error('配额'))
      await choose(wrapper, 'page-language', '繁體中文')
      await settle()
      expect(toastTexts(wrapper)).toEqual(['保存失败'])
      expect(shownLabel(wrapper, 'page-language')).toBe(autoLabel)
      await choose(wrapper, 'page-language', '简体中文')
      await settle()
      expect(shownLabel(wrapper, 'page-language')).toBe(autoLabel)
      expect(selectedLabel(wrapper, 'page-language')).toBe(autoLabel)
      await choose(wrapper, 'ui-language', 'English')
      await settle()
      expect(shownLabel(wrapper, 'ui-language')).toBe('简体中文')
      expect(document.documentElement.lang).toBe('zh-CN')
      expect(await getSettings()).toMatchObject({ uiLanguage: 'zh-CN', language: 'auto' })
      // 连续失败只留一条
      expect(toastTexts(wrapper)).toEqual(['保存失败'])
    })

    it('英文界面：标签、「自动」括注用简短的英文（与下拉同一行）', async () => {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['zh-TW', 'en'])
      await settingsItem.setValue({ ...ZH_SETTINGS, uiLanguage: 'en' })
      mockContent(contentWith())
      const wrapper = await render()
      const language = section(wrapper, 'Language')
      expect(language.findAll('label').map(item => item.text())).toEqual(['Interface', 'Translation'])
      expect(optionLabels(wrapper, 'ui-language')).toEqual(['Auto (Traditional)', '简体中文', '繁體中文', 'English'])
      expect(optionLabels(wrapper, 'page-language')).toEqual(['Auto (Traditional)', '简体中文', '繁體中文'])
    })

    it('标签与下拉同一行：不换行；放不下时标签折行，下拉不收窄', async () => {
      mockContent(contentWith())
      const wrapper = await render(true)
      for (const name of ['ui-language', 'page-language']) {
        const trigger = wrapper.get(`[data-test="${name}"]`).element
        const item = trigger.closest('li')
        if (!item) throw new Error(`未找到下拉所在的行：${name}`)
        const row = getComputedStyle(item)
        expect(row.display).toBe('flex')
        expect(row.flexWrap).not.toBe('wrap')
        expect(getComputedStyle(item.querySelector('label')!).overflowWrap).toBe('anywhere')
        const select = getComputedStyle(trigger.closest('.select')!)
        expect(select.flexShrink).toBe('0')
        expect(select.minWidth).toBe('180px')
      }
    })
  })

  describe('外观', () => {
    it('按钮依次切换自动、浅色、深色，写入设置并应用到页面', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = wrapper.get('[data-test="theme-toggle"]')
      expect(toggle.attributes('aria-label')).toBe('外观：自动')
      expect(document.documentElement.dataset.theme).toBeUndefined()

      for (const [theme, label] of [
        ['light', '外观：浅色'],
        ['dark', '外观：深色'],
        ['auto', '外观：自动']
      ] as const) {
        await toggle.trigger('click')
        await settle()
        expect((await getSettings()).theme).toBe(theme)
        expect(toggle.attributes('aria-label')).toBe(label)
        expect(toggle.attributes('title')).toBe(label)
        expect(document.documentElement.dataset.theme).toBe(theme === 'auto' ? undefined : theme)
      }
    })

    it.each([
      ['en', ['Appearance: Auto', 'Appearance: Light', 'Appearance: Dark']],
      ['zh-TW', ['外觀：自動', '外觀：淺色', '外觀：深色']]
    ] as const)('%s 界面的外观名', async (uiLanguage, labels) => {
      await settingsItem.setValue({ ...ZH_SETTINGS, uiLanguage })
      mockContent(contentWith())
      const wrapper = await render()
      const toggle = wrapper.get('[data-test="theme-toggle"]')
      const seen = [toggle.attributes('aria-label')]
      for (let step = 1; step < labels.length; step += 1) {
        await toggle.trigger('click')
        await settle()
        seen.push(toggle.attributes('aria-label'))
      }
      expect(seen).toEqual(labels)
    })

    it('反映已保存的外观', async () => {
      await settingsItem.setValue({ ...ZH_SETTINGS, theme: 'dark' })
      mockContent(contentWith())
      const wrapper = await render()
      expect(wrapper.get('[data-test="theme-toggle"]').attributes('aria-label')).toBe('外观：深色')
      expect(document.documentElement.dataset.theme).toBe('dark')
    })

    it('保存失败时提示，外观不变', async () => {
      mockContent(contentWith())
      const wrapper = await render()
      vi.spyOn(fakeBrowser.storage.sync, 'set').mockRejectedValue(new Error('配额'))
      await wrapper.get('[data-test="theme-toggle"]').trigger('click')
      await settle()
      expect(toastTexts(wrapper)).toEqual(['保存失败'])
      expect(document.documentElement.dataset.theme).toBeUndefined()
    })
  })

  describe('界面语言', () => {
    it.each([
      ['en', 'GitHub Chinese', 'Enable', 'Status', 'Translated', ['General', 'Language'], 'Settings', 'GitHub repository'],
      ['zh-TW', 'GitHub 中文化', '啟用', '狀態', '已翻譯', ['一般', '語言'], '設定', 'GitHub']
    ] as const)('%s', async (uiLanguage, title, enable, status, state, sections, settingsButton, repository) => {
      await settingsItem.setValue({ ...ZH_SETTINGS, uiLanguage })
      await openTab(REPO_URL)
      mockContent(contentWith())
      const wrapper = await render()
      expect(wrapper.get('h1').text()).toBe(title)
      const toggle = wrapper.get('[role="switch"]')
      expect(wrapper.get(`label[for="${toggle.attributes('id')}"]`).text()).toBe(enable)
      expect(
        wrapper
          .get('section')
          .findAll('span')
          .some(item => item.text() === status)
      ).toBe(true)
      expect(stateText(wrapper)).toBe(state)
      expect(headings(wrapper)).toEqual(sections)
      expect(hasButton(wrapper, settingsButton)).toBe(true)
      expect(wrapper.get('[data-test="repository"]').attributes('aria-label')).toBe(repository)
      expect(document.documentElement.lang).toBe(uiLanguage)
    })
  })
})
