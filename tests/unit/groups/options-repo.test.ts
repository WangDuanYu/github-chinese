import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import { fakeBrowser } from 'wxt/testing/fake-browser'
import { clearToasts } from '../../../src/components/toast'
import { handleRepoRequest } from '../../../src/core/groups/background'
import { getGroupsStorage, setGroupsStorage } from '../../../src/core/groups/config'
import type { RepoResponse } from '../../../src/core/groups/extension'
import type { RepoRequest } from '../../../src/core/groups/messages'
import { EXPORT_FORMAT } from '../../../src/core/groups/model'
import { createRepoGroupStore } from '../../../src/core/groups/repo-store'
import { createRepoSyncEngine } from '../../../src/core/groups/repo-sync'
import { createSyncGroupStore, type StorageAreaLike, type StorageChangeEvent } from '../../../src/core/groups/sync-store'
import { seedChineseUi, settle } from '../ui/helpers'
import { importSfc, required } from '../ui/sfc'
import { FakeGitHub } from './fake-github'
import { memoryStorage, sequentialIds } from './memory-storage'

const GroupsSection = await importSfc(() => import('../../../src/components/groups/GroupsSection.vue'))

enableAutoUnmount(afterEach)

const TOKEN = `github_pat_${'w'.repeat(82)}`
const REPO = 'octo/github-groups-config'

function harness() {
  const gh = new FakeGitHub()
  gh.addRepo(REPO, { writers: new Set([TOKEN]) })
  gh.logins.set(TOKEN, 'octo')
  const local = fakeBrowser.storage.local as unknown as StorageAreaLike
  const onChanged = fakeBrowser.storage.onChanged as unknown as StorageChangeEvent
  const engine = createRepoSyncEngine({ local, fetch: gh.fetch, token: async () => TOKEN, settings: getGroupsStorage })
  const mem = memoryStorage()
  const syncStore = createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
  const repoStore = createRepoGroupStore({
    local,
    onChanged,
    client: { kick: () => engine.kick(), pull: () => void engine.pull(), clearAll: () => engine.clearAll() },
    newId: sequentialIds()
  })
  const sendRepo = <T>(request: RepoRequest): Promise<RepoResponse<T>> => handleRepoRequest(engine, request) as Promise<RepoResponse<T>>
  return { gh, engine, syncStore, repoStore, sendRepo }
}

async function render(h: ReturnType<typeof harness>): Promise<VueWrapper> {
  const wrapper = mount(required(GroupsSection), {
    attachTo: document.body,
    props: { groupStore: h.syncStore, syncStore: h.syncStore, repoStore: h.repoStore, sendRepo: h.sendRepo }
  })
  await settle()
  return wrapper
}

async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) {
    await new Promise(resolve => setTimeout(resolve, 0))
    await settle()
  }
}

async function chooseBackend(wrapper: VueWrapper, index: number): Promise<void> {
  // data-test 在原生控件（下拉按钮）上；分组标签里只有这一个下拉框
  await wrapper.get('[data-test="groups-backend"]').trigger('click')
  await wrapper.findAll('[data-test="groups-storage"] [role="option"]')[index]!.trigger('click')
  await settle()
}

describe.skipIf(!GroupsSection)('设置页「分组」：存储方式与配置仓库', () => {
  beforeEach(async () => {
    fakeBrowser.reset()
    await seedChineseUi()
  })
  afterEach(() => clearToasts())

  it('选择配置仓库：显示仓库、路径、分支与公开提示；写法不对时提示', async () => {
    const h = harness()
    const wrapper = await render(h)
    expect(wrapper.find('[data-test="groups-repo"]').exists()).toBe(false)
    await chooseBackend(wrapper, 1)
    expect(wrapper.find('[data-test="groups-repo"]').exists()).toBe(true)
    expect(wrapper.get('[data-test="groups-repo-public"]').text()).toContain('所有人可见')
    expect(wrapper.get('input[data-test="groups-repo-path"]').element).toBeTruthy()
    expect(wrapper.get('[data-test="groups-switch"]').text()).toBe('切换到配置仓库')
    await wrapper.get('input[data-test="groups-repo-branch"]').setValue('bad..name')
    await settle()
    expect(wrapper.find('[data-test="groups-repo-invalid"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('私有配置')
  })

  it('测试连接：显示可见性、文件情况与写入权限', async () => {
    const h = harness()
    h.gh.setFile(
      REPO,
      JSON.stringify({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ id: 'g0000001', name: 'A' }], assign: {} } } })
    )
    const wrapper = await render(h)
    await chooseBackend(wrapper, 1)
    await wrapper.get('[data-test="groups-repo-test"]').trigger('click')
    await flush()
    const text = wrapper.get('[data-test="groups-repo-test-result"]').text()
    expect(text).toContain(REPO)
    expect(text).toContain('公开仓库')
    expect(text).toContain('已有 1 个帐户、1 个分组')
    expect(text).toContain('令牌可写入')
  })

  it('切换到配置仓库：远端已有数据时询问，合并后切换并显示同步状态', async () => {
    const h = harness()
    await h.syncStore.createGroup('me', '本机')
    h.gh.setFile(
      REPO,
      JSON.stringify({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ id: 'remote01', name: 'R' }], assign: {} } } })
    )
    const wrapper = await render(h)
    await chooseBackend(wrapper, 1)
    await wrapper.get('[data-test="groups-switch"]').trigger('click')
    await flush()
    expect(wrapper.get('[data-test="groups-migrate-ask"]').text()).toContain('配置仓库中已有 1 个帐户的分组')
    await wrapper.get('[data-test="groups-migrate-merge"]').trigger('click')
    await flush()
    expect((await getGroupsStorage()).backend).toBe('config-repo')
    const owners = (h.gh.json(REPO).owners ?? {}) as Record<string, unknown>
    expect(Object.keys(owners).sort()).toEqual(['me', 'octo'])
    expect(wrapper.find('[data-test="groups-sync-status"]').exists()).toBe(true)
    expect(wrapper.get('[data-test="groups-sync-pending"]').text()).toBe('待写入：0 个帐户')
    expect(wrapper.get('[data-test="groups-sync-last"]').text()).toContain('上次同步')
  })

  it('取消迁移：不切换、不写远端', async () => {
    const h = harness()
    await h.syncStore.createGroup('me', '本机')
    h.gh.setFile(
      REPO,
      JSON.stringify({ format: EXPORT_FORMAT, version: 2, owners: { octo: { groups: [{ id: 'remote01', name: 'R' }], assign: {} } } })
    )
    const wrapper = await render(h)
    await chooseBackend(wrapper, 1)
    await wrapper.get('[data-test="groups-switch"]').trigger('click')
    await flush()
    await wrapper.get('[data-test="groups-migrate-cancel"]').trigger('click')
    await flush()
    expect((await getGroupsStorage()).backend).toBe('chrome-sync')
    expect(h.gh.puts()).toHaveLength(0)
  })

  it('切回浏览器同步：把配置仓库的数据写入同步存储', async () => {
    const h = harness()
    await setGroupsStorage({ backend: 'config-repo', repo: REPO, path: 'groups.json', branch: 'main' })
    await h.repoStore.createGroup('octo', '仓库里的')
    const wrapper = await render(h)
    expect(wrapper.find('[data-test="groups-sync-now"]').exists()).toBe(true)
    await chooseBackend(wrapper, 0)
    expect(wrapper.get('[data-test="groups-switch"]').text()).toBe('切换到浏览器同步')
    await wrapper.get('[data-test="groups-switch"]').trigger('click')
    await flush()
    expect((await getGroupsStorage()).backend).toBe('chrome-sync')
    expect((await h.syncStore.load('octo')).groups.map(g => g.name)).toEqual(['仓库里的'])
  })

  it('立即同步：错误显示在同步状态里', async () => {
    const h = harness()
    await setGroupsStorage({ backend: 'config-repo', repo: 'octo/missing', path: 'groups.json', branch: 'main' })
    const wrapper = await render(h)
    await wrapper.get('[data-test="groups-sync-now"]').trigger('click')
    await flush()
    expect(wrapper.get('[data-test="groups-sync-error"]').text()).toContain('找不到配置仓库 octo/missing')
  })
})
