import { enableAutoUnmount, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { fakeBrowser } from 'wxt/testing/fake-browser'
import { clearToasts } from '../../../src/components/toast'
import '../../../src/entrypoints/options/options.css'
import { BILINGUAL_SCOPES } from '../../../src/shared/bilingual'
import { getSettings, settingsItem, updateSettings, type Settings } from '../../../src/shared/settings'
import { mockVersion, openOptionsTab, optionsPanel, seedChineseUi, settle, ZH_SETTINGS } from './helpers'
import { importSfc, required } from './sfc'

const App = await importSfc(() => import('../../../src/entrypoints/options/App.vue'))

enableAutoUnmount(afterEach)

async function render(settings: Partial<Settings> = {}): Promise<VueWrapper> {
  await settingsItem.setValue({ ...ZH_SETTINGS, language: 'zh-CN', ...settings })
  const wrapper = mount(required(App), { attachTo: document.body })
  await settle()
  await openOptionsTab(wrapper, '中英对照')
  return wrapper
}

function panel(wrapper: VueWrapper): DOMWrapper<Element> {
  return optionsPanel(wrapper, '中英对照')
}

function toggle(wrapper: VueWrapper, name = 'bilingual'): Omit<DOMWrapper<HTMLButtonElement>, 'exists'> {
  return panel(wrapper).get<HTMLButtonElement>('[data-test="' + name + '"] [role="switch"]')
}

function styleSelect(wrapper: VueWrapper): Omit<DOMWrapper<HTMLButtonElement>, 'exists'> {
  return panel(wrapper).get<HTMLButtonElement>('[data-test="bilingual-style"]')
}

function styleOptions(wrapper: VueWrapper): DOMWrapper<Element>[] {
  const id = styleSelect(wrapper).attributes('aria-controls') ?? ''
  return wrapper.get('#' + CSS.escape(id)).findAll('[role="option"]')
}

async function chooseStyle(wrapper: VueWrapper, label: string): Promise<void> {
  await styleSelect(wrapper).trigger('click')
  const option = styleOptions(wrapper).find(item => item.text() === label)
  if (!option) throw new Error('未找到样式：' + label)
  await option.trigger('click')
  await settle()
}

describe.skipIf(!App)('设置页：中英对照', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
    mockVersion('1.2.3')
  })

  afterEach(() => {
    clearToasts()
    vi.restoreAllMocks()
  })

  it('默认关闭，原文在前，全部范围选中；未开启时样式和范围不可用', async () => {
    const wrapper = await render()
    expect(toggle(wrapper).attributes('aria-checked')).toBe('false')
    expect(toggle(wrapper).element.disabled).toBe(false)
    expect(styleSelect(wrapper).element.disabled).toBe(true)
    expect(styleOptions(wrapper).map(option => option.text())).toEqual(['原文在前', '括号对照', '悬停原文'])
    expect(
      panel(wrapper)
        .findAll('h2')
        .map(heading => heading.text())
    ).toEqual(['对照样式', '范围'])
    expect(styleSelect(wrapper).attributes('aria-labelledby')).toBe('bilingual-style-title')
    expect(styleSelect(wrapper).attributes('aria-describedby')).toBe('bilingual-safety')
    for (const scope of BILINGUAL_SCOPES) {
      const control = toggle(wrapper, 'bilingual-scope-' + scope)
      expect(control.attributes('aria-checked'), scope).toBe('true')
      expect(control.element.disabled, scope).toBe(true)
    }
    expect(panel(wrapper).get('[data-test="bilingual-preview"]').text()).toBe('Pull requests 拉取请求')
    expect(panel(wrapper).text()).toContain('属性文字、浏览器标签页标题和时间保持现有单语显示。')
  })

  it('开关即时保存并启用样式和范围；切换样式保存并更新预览', async () => {
    const wrapper = await render()
    await toggle(wrapper).trigger('click')
    await settle()
    expect((await getSettings()).bilingual).toBe(true)
    expect(styleSelect(wrapper).element.disabled).toBe(false)
    expect(toggle(wrapper, 'bilingual-scope-pulls').element.disabled).toBe(false)
    await chooseStyle(wrapper, '括号对照')
    expect((await getSettings()).bilingualStyle).toBe('brackets')
    expect(panel(wrapper).get('[data-test="bilingual-preview"]').text()).toBe('拉取请求（Pull requests）')
    await chooseStyle(wrapper, '悬停原文')
    expect((await getSettings()).bilingualStyle).toBe('hover')
    const help = panel(wrapper).get('[data-test="help-tip"]')
    expect(help.attributes('aria-label')).toBe('查看英文原文')
    await help.trigger('click')
    await settle()
    expect(document.querySelector('[data-test="help-tip-text"]')?.textContent?.trim()).toBe('Pull requests')
  })

  it('连续修改范围保留所有选择，允许全部关闭', async () => {
    const wrapper = await render({ bilingual: true })
    for (const scope of BILINGUAL_SCOPES) await toggle(wrapper, 'bilingual-scope-' + scope).trigger('click')
    await settle()
    expect((await getSettings()).bilingualScopes).toEqual([])
    await toggle(wrapper, 'bilingual-scope-pulls').trigger('click')
    await toggle(wrapper, 'bilingual-scope-issues').trigger('click')
    await settle()
    expect((await getSettings()).bilingualScopes).toEqual(['issues', 'pulls'])
  })

  it('汉化关闭时开关、样式和范围不可用，恢复汉化后保留原配置', async () => {
    const wrapper = await render({ translation: false, bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['pulls'] })
    expect(toggle(wrapper).element.disabled).toBe(true)
    expect(toggle(wrapper).attributes('aria-checked')).toBe('true')
    expect(styleSelect(wrapper).element.disabled).toBe(true)
    expect(toggle(wrapper, 'bilingual-scope-pulls').element.disabled).toBe(true)
    await updateSettings({ translation: true })
    await settle()
    expect(toggle(wrapper).element.disabled).toBe(false)
    expect(styleSelect(wrapper).element.disabled).toBe(false)
    expect(await getSettings()).toMatchObject({ bilingual: true, bilingualStyle: 'brackets', bilingualScopes: ['pulls'] })
  })

  it('预览按页面翻译语言切换简繁，不随扩展界面语言误用英文', async () => {
    const wrapper = await render({ bilingual: true })
    await updateSettings({ language: 'zh-TW' })
    await settle()
    expect(panel(wrapper).get('[data-test="bilingual-preview"]').text()).toBe('Pull requests 拉取請求')
    await updateSettings({ uiLanguage: 'en' })
    await settle()
    const scope = optionsPanel(wrapper, 'Bilingual')
    expect(scope.get('[data-test="bilingual-preview"]').text()).toBe('Pull requests 拉取請求')
    expect(scope.get('h2').text()).toBe('Display style')
  })

  it('保存失败时保留已保存的开关状态并显示提示', async () => {
    const wrapper = await render()
    vi.spyOn(fakeBrowser.storage.sync, 'set').mockRejectedValue(new Error('配额'))
    await toggle(wrapper).trigger('click')
    await settle()
    expect(toggle(wrapper).attributes('aria-checked')).toBe('false')
    expect(wrapper.get('[aria-live="polite"]').text()).toBe('保存失败')
    expect((await getSettings()).bilingual).toBe(false)
  })
})
