import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { fakeBrowser } from 'wxt/testing/fake-browser'
import * as download from '../../../src/components/download'
import { clearToasts } from '../../../src/components/toast'
import { getGroupsConfig, groupsTokenItem, readGroupsToken } from '../../../src/core/groups/config'
import { EXPORT_FORMAT } from '../../../src/core/groups/model'
import { createSyncGroupStore } from '../../../src/core/groups/sync-store'
import { BACKUP_FORMAT, isEmptyBackup, parseBackup, scopeBackup } from '../../../src/shared/backup'
import { githubTokenItem } from '../../../src/shared/github-api'
import { seedChineseUi, settle, shownToasts } from '../ui/helpers'
import { importSfc, required } from '../ui/sfc'
import { memoryStorage, sequentialIds } from './memory-storage'

const GroupsSection = await importSfc(() => import('../../../src/components/groups/GroupsSection.vue'))

enableAutoUnmount(afterEach)

const TOKEN = `github_pat_${'x'.repeat(82)}`

function memStore() {
  const mem = memoryStorage()
  return createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
}

async function render(groupStore = memStore()): Promise<{ wrapper: VueWrapper; groupStore: ReturnType<typeof memStore> }> {
  const wrapper = mount(required(GroupsSection), { attachTo: document.body, props: { groupStore } })
  await settle()
  return { wrapper, groupStore }
}

function fileOf(value: unknown): File {
  return new File([JSON.stringify(value)], 'groups.json', { type: 'application/json' })
}

async function chooseFile(wrapper: VueWrapper, file: File): Promise<void> {
  const input = wrapper.get<HTMLInputElement>('input[type="file"]')
  Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
  await input.trigger('change')
  await settle()
  await new Promise(resolve => setTimeout(resolve, 0))
  await settle()
}

describe.skipIf(!GroupsSection)('设置页的「分组」标签', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
  })

  afterEach(() => {
    clearToasts()
    vi.restoreAllMocks()
  })

  it('分组排序默认跟随 GitHub，切换后重新打开仍生效', async () => {
    const { wrapper } = await render()
    const trigger = wrapper.get('[data-test="groups-sort"]')
    expect(trigger.get('.ui-select-label:not(.ui-select-sizer)').text()).toBe('跟随 GitHub')
    await trigger.trigger('click')
    await wrapper.get('[aria-labelledby="groups-sort-title"][role="listbox"]').findAll('[role="option"]')[3]!.trigger('click')
    await settle()
    expect((await getGroupsConfig()).groupSort).toBe('custom')
    wrapper.unmount()
    const reopened = await render()
    expect(reopened.wrapper.get('[data-test="groups-sort"] .ui-select-label:not(.ui-select-sizer)').text()).toBe('自定义')
  })

  it('开关：总开关、组织页、他人主页，保存在同步存储', async () => {
    const { wrapper } = await render()
    const labels = wrapper.findAll('.ui-switch-label').map(item => item.text())
    expect(labels).toEqual(['存储库分组', '在组织的存储库页启用', '在他人主页的存储库页启用'])
    await wrapper.get('[data-test="groups-others"] [role="switch"]').trigger('click')
    await settle()
    expect(await getGroupsConfig()).toEqual({ enabled: true, orgs: true, others: true, groupSort: 'github' })
    await wrapper.get('[data-test="groups-enabled"] [role="switch"]').trigger('click')
    await settle()
    expect((await getGroupsConfig()).enabled).toBe(false)
    expect(wrapper.get('[data-test="groups-orgs"] [role="switch"]').attributes('disabled')).toBeDefined()
  })

  it('令牌：只存 storage.local；格式不对不保存；没有时退回下载次数的令牌', async () => {
    const { wrapper } = await render()
    const input = wrapper.get<HTMLInputElement>('[data-test="groups-token"] input, input[data-test="groups-token"]')
    expect(wrapper.get('[data-test="groups-token-status"]').text()).toContain('未填写')
    await input.setValue('not-a-token')
    await input.trigger('change')
    await settle()
    expect(wrapper.get('[data-test="groups-token-status"]').text()).toBe('令牌格式不对')
    expect(await groupsTokenItem.getValue()).toBe('')

    await githubTokenItem.setValue(`ghp_${'y'.repeat(36)}`)
    expect(await readGroupsToken()).toBe(`ghp_${'y'.repeat(36)}`)

    await input.setValue(` ${TOKEN} `)
    await input.trigger('change')
    await settle()
    expect(await groupsTokenItem.getValue()).toBe(TOKEN)
    expect(await fakeBrowser.storage.sync.get(null)).not.toHaveProperty('groupsToken')
    expect(await readGroupsToken()).toBe(TOKEN)
    expect(wrapper.get('[data-test="groups-token-status"]').text()).toBe('已保存，只存在本机')
  })

  it('导出：Repository Groups 兼容格式', async () => {
    const save = vi.spyOn(download, 'downloadText').mockImplementation(() => undefined)
    const groupStore = memStore()
    await groupStore.createGroup('octo', '前端')
    const { wrapper } = await render(groupStore)
    expect(wrapper.get('[data-test="groups-usage"]').text()).toBe('1 个帐户 · 1 个分组 · 0 个已分组的存储库')
    const exportButton = wrapper.findAll('.transfer-tools button').find(b => b.text() === '导出分组')!
    await exportButton.trigger('click')
    await settle()
    expect(save).toHaveBeenCalledOnce()
    const [name, text] = save.mock.calls[0]!
    expect(name).toMatch(/^github-plus-groups-\d{4}-\d{2}-\d{2}\.json$/)
    expect(JSON.parse(text)).toMatchObject({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ name: '前端' }] } } })
  })

  it('导入：分组文件或含分组的全部备份；格式不对时提示', async () => {
    const { wrapper, groupStore } = await render()
    const file = {
      format: EXPORT_FORMAT,
      version: 2,
      owners: { Octo: { groups: [{ id: 'aaaaaaaa', name: 'A' }], assign: { '5': 'aaaaaaaa' } } }
    }
    await chooseFile(wrapper, fileOf(file))
    expect(shownToasts()).toContainEqual({ tone: 'success', key: 'groupsImported', params: { owners: 1, groups: 1 } })
    expect((await groupStore.load('octo')).assign).toEqual({ '5': 'aaaaaaaa' })

    await chooseFile(
      wrapper,
      fileOf({ format: BACKUP_FORMAT, version: 1, groups: { ...file, owners: { other: { groups: [{ id: 'bbbbbbbb', name: 'B' }] } } } })
    )
    expect((await groupStore.load('other')).groups.map(g => g.name)).toEqual(['B'])

    clearToasts()
    await chooseFile(wrapper, fileOf({ nope: true }))
    expect(shownToasts()).toContainEqual({ tone: 'danger', key: 'invalidFormat' })
  })

  it('删除全部分组：确认后删除', async () => {
    const groupStore = memStore()
    await groupStore.createGroup('octo', 'A')
    const { wrapper } = await render(groupStore)
    await wrapper.get('[data-test="groups-clear"]').trigger('click')
    await settle()
    await wrapper.get('[data-test="confirm-ok"]').trigger('click')
    await settle()
    expect(await groupStore.listOwners()).toEqual([])
  })
})

describe('全部备份包含分组', () => {
  it('解析：分组经校验后保留；只在全部的范围内；只有分组也不算空', () => {
    const text = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      groups: {
        format: EXPORT_FORMAT,
        version: 2,
        owners: { Octo: { groups: [{ id: 'aaaaaaaa', name: 'A' }], assign: { '1': 'aaaaaaaa', '2': 'missing0' } } }
      }
    })
    const data = parseBackup(text)!
    expect(data.groups?.owners).toEqual({ octo: { groups: [{ id: 'aaaaaaaa', name: 'A' }], assign: { '1': 'aaaaaaaa' } } })
    expect(isEmptyBackup(data)).toBe(false)
    expect(scopeBackup(data, 'all').groups).toBeDefined()
    expect(scopeBackup(data, 'purify').groups).toBeUndefined()
  })

  it('无效的分组部分丢弃', () => {
    const data = parseBackup(JSON.stringify({ format: BACKUP_FORMAT, version: 1, groups: { format: 'x' } }))!
    expect(data.groups).toBeUndefined()
    expect(isEmptyBackup(data)).toBe(true)
  })
})

describe('全部备份的导出、导入（useBackup）', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
  })

  afterEach(() => {
    clearToasts()
    vi.restoreAllMocks()
  })

  it('有分组时写入全部备份；导入全部备份时恢复分组', async () => {
    const { useBackup } = await import('../../../src/entrypoints/options/useBackup')
    const { getGroupStore } = await import('../../../src/core/groups/extension')
    const { withScope } = await import('../ui/helpers')
    const save = vi.spyOn(download, 'downloadText').mockImplementation(() => undefined)
    const backup = withScope(() => useBackup())

    await backup.result.exportScope('all')
    expect(JSON.parse(save.mock.calls[0]![1])).not.toHaveProperty('groups')

    const { id } = await getGroupStore().createGroup('octo', '前端')
    await getGroupStore().moveRepos('octo', [42], id)
    await backup.result.exportScope('all')
    const text = save.mock.calls[1]![1]
    expect(JSON.parse(text).groups.owners.octo.assign).toEqual({ '42': id })
    // 部分范围不含分组
    await backup.result.exportScope('purify')
    expect(JSON.parse(save.mock.calls[2]![1])).not.toHaveProperty('groups')

    await getGroupStore().clearAll()
    expect(await backup.result.importScope(new Blob([text]), 'all')).toBe(true)
    expect((await getGroupStore().load('octo')).assign).toEqual({ '42': id })
    backup.stop()
  })
})
