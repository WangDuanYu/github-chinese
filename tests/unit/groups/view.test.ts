import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_GROUPS_CONFIG, type GroupsConfig, type GroupsPrefs } from '../../../src/core/groups/config'
import { createRepoGroups, pageAllowed, type RepoGroups } from '../../../src/core/groups/index'
import type { ReposResponse } from '../../../src/core/groups/messages'
import { createSyncGroupStore } from '../../../src/core/groups/sync-store'
import { ROOT_ID } from '../../../src/core/groups/view'
import { memoryStorage, sequentialIds } from './memory-storage'
import { repo } from './fixtures'

const REPOS = [repo(1, 'web'), repo(2, 'api'), repo(3, 'docs')]

function page(login = 'octo'): HTMLElement {
  document.head.innerHTML = `<meta name="user-login" content="${login}">`
  document.body.innerHTML = `<main><turbo-frame id="user-profile-frame"><div id="user-repositories-list"><ul><li>web</li></ul><div class="paginate-container">next</div></div></turbo-frame></main>`
  return document.getElementById('user-repositories-list')!
}

let current: RepoGroups | undefined
afterEach(() => {
  current?.stop()
  current = undefined
  document.body.innerHTML = ''
})

async function setup(options: { href?: string; config?: Partial<GroupsConfig>; prefs?: Partial<GroupsPrefs>; login?: string } = {}) {
  const list = page(options.login)
  const mem = memoryStorage()
  const store = createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
  const fetchRepos = vi.fn(async (owner: string): Promise<ReposResponse> => ({
    ok: true,
    data: { owner, repos: REPOS, fetchedAt: Date.now(), fromCache: false, authenticated: true, login: 'octo' }
  }))
  const savePrefs = vi.fn(async () => undefined)
  const onModeChange = vi.fn()
  const openSettings = vi.fn()
  let updateConfig!: (config: GroupsConfig) => void
  const groups = createRepoGroups(document, {
    active: () => true,
    onModeChange,
    store,
    fetchRepos,
    loadConfig: async () => ({ ...DEFAULT_GROUPS_CONFIG, ...options.config }),
    loadPrefs: async () => ({ viewMode: 'grouped', collapsed: {}, ...options.prefs }),
    savePrefs,
    watchConfig: callback => {
      updateConfig = callback
      return () => undefined
    },
    openSettings,
    href: () => options.href ?? 'https://github.com/octo?tab=repositories'
  })
  current = groups
  await groups.ready
  return { groups, store, list, fetchRepos, savePrefs, onModeChange, mem, updateConfig, openSettings }
}

const root = (): HTMLElement | null => document.getElementById(ROOT_ID)
const groupNames = (): string[] => [...document.querySelectorAll('.gtf-group-name')].map(el => el.textContent ?? '')

describe('分组视图（个人主页的存储库标签页）', () => {
  it('仓库工具栏直接打开分组排序设置', async () => {
    const { openSettings } = await setup()
    const button = [...root()!.querySelectorAll<HTMLButtonElement>('.gtf-toolbar button')].find(b => b.textContent === '分组排序')
    button!.click()
    expect(openSettings).toHaveBeenCalledWith('sort')
  })

  it('挂在 GitHub 列表之前，带不翻译标记；数据就绪后隐藏原列表；暂停自动加载', async () => {
    const { groups, list, store } = await setup()
    const { id } = await store.createGroup('octo', '前端')
    await store.moveRepos('octo', [1], id)
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
    await vi.waitFor(() => expect(groupNames()).toEqual(['前端', '未分组']))
    const el = root()!
    expect(el.nextElementSibling).toBe(list)
    expect(el.getAttribute('translate')).toBe('no')
    expect(el.hasAttribute('data-gcn-ignore')).toBe(true)
    expect(list.hidden).toBe(true)
    expect(groups.blocksAutoLoad()).toBe(true)
    expect(el.querySelector('.gtf-toolbar-status')?.textContent).toContain('3 个存储库')
  })

  it('切到「原始」：恢复 GitHub 列表，保存偏好，恢复自动加载', async () => {
    const { groups, list, savePrefs, onModeChange } = await setup()
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
    onModeChange.mockClear()
    root()!.querySelector<HTMLButtonElement>('[data-mode="original"]')!.click()
    expect(list.hidden).toBe(false)
    expect(savePrefs).toHaveBeenCalledWith(expect.objectContaining({ viewMode: 'original' }))
    expect(onModeChange).toHaveBeenCalled()
    expect(groups.blocksAutoLoad()).toBe(false)
    root()!.querySelector<HTMLButtonElement>('[data-mode="grouped"]')!.click()
    expect(list.hidden).toBe(true)
  })

  it('读取失败：保留 GitHub 列表，显示错误与重试', async () => {
    const { groups, list, fetchRepos } = await setup()
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
    fetchRepos.mockResolvedValueOnce({ ok: false, error: { kind: 'rate_limited', status: 403, message: '已达到限额' } })
    root()!.querySelector<HTMLButtonElement>('.gtf-toolbar button[title="从 GitHub 重新读取存储库"]')!.click()
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('error'))
    expect(list.hidden).toBe(false)
    expect(root()!.querySelector('.gtf-error')?.textContent).toContain('已达到限额')
  })

  it('切换排序立即重绘，不重新取仓库，非自定义模式保持原来的移动行为', async () => {
    const { groups, store, updateConfig, fetchRepos } = await setup()
    const { id: b } = await store.createGroup('octo', 'B')
    const { id: a } = await store.createGroup('octo', 'A')
    const view = groups.view!
    view.refreshQuietly()
    await vi.waitFor(() => expect(groupNames().slice(0, 2)).toEqual(['A', 'B']))
    const calls = fetchRepos.mock.calls.length
    view.startDragForTest({ kind: 'group', id: b })
    expect(view.judge(document.querySelector<HTMLElement>(`[data-gtf-drop="${a}"]`)!).message).toBe('把 B 移到 A')
    updateConfig({ ...DEFAULT_GROUPS_CONFIG, groupSort: 'custom' })
    expect(groupNames().slice(0, 2)).toEqual(['B', 'A'])
    updateConfig({ ...DEFAULT_GROUPS_CONFIG, groupSort: 'name' })
    expect(groupNames().slice(0, 2)).toEqual(['A', 'B'])
    expect(fetchRepos).toHaveBeenCalledTimes(calls)
  })

  it('拖放判断、移动与撤销、重做', async () => {
    const { groups, store } = await setup()
    const { id } = await store.createGroup('octo', '后端')
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(groupNames()).toContain('后端'))
    const view = groups.view!
    const target = document.querySelector<HTMLElement>(`[data-gtf-drop="${id}"]`)!
    view.startDragForTest({ kind: 'repo', id: 2 })
    const verdict = view.judge(target)
    expect(verdict.verdict).toBe('ok')
    expect(verdict.message).toBe('把 api 移到 后端')
    await view.dropOn(target)
    expect((await store.load('octo')).assign).toEqual({ '2': id })
    expect(document.querySelector(`[data-key="${id}"] .gtf-repo-name`)?.textContent).toBe('api')
    // 已在该分组：不再移动
    view.startDragForTest({ kind: 'repo', id: 2 })
    expect(view.judge(document.querySelector<HTMLElement>(`[data-gtf-drop="${id}"]`)!).verdict).toBe('same')
    await view.undo()
    expect((await store.load('octo')).assign).toEqual({})
    await view.undo()
    expect((await store.load('octo')).assign).toEqual({ '2': id })
  })

  it('分组在别处改过（其他标签页、其他设备）：换上新分组，撤销作废', async () => {
    const { groups, store } = await setup()
    const { id } = await store.createGroup('octo', '后端')
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(groupNames()).toContain('后端'))
    const view = groups.view!
    view.startDragForTest({ kind: 'repo', id: 1 })
    await view.dropOn(document.querySelector<HTMLElement>(`[data-gtf-drop="${id}"]`)!)
    const undoButton = [...root()!.querySelectorAll<HTMLButtonElement>('.gtf-toolbar button')].find(b => b.textContent?.includes('撤销'))!
    expect(undoButton.disabled).toBe(false)
    // 别处的修改经 storage.onChanged 通知：视图换上新分组，撤销作废
    await store.createGroup('octo', '别处新建')
    await vi.waitFor(() => expect(groupNames()).toContain('别处新建'))
    expect(undoButton.disabled).toBe(true)
    await view.undo()
    expect((await store.load('octo')).assign).toEqual({ '1': id })
  })

  it('撤销时存储中的分组已不同（未收到通知）：拒绝并提示', async () => {
    const { groups, store, mem } = await setup()
    const { id } = await store.createGroup('octo', '后端')
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(groupNames()).toContain('后端'))
    const view = groups.view!
    view.startDragForTest({ kind: 'repo', id: 1 })
    await view.dropOn(document.querySelector<HTMLElement>(`[data-gtf-drop="${id}"]`)!)
    // 直接改同步区且不派发变化（模拟通知尚未到达）
    const other = createSyncGroupStore({
      sync: {
        ...mem.sync,
        get: k => mem.sync.get(k),
        set: async items => {
          for (const [key, v] of Object.entries(items)) mem.sync.data.set(key, JSON.stringify(v))
        },
        remove: async () => undefined
      },
      local: mem.local
    })
    await other.moveRepos('octo', [3], id)
    await view.undo()
    expect(document.querySelector('.gtf-toast-error')?.textContent).toContain('无法撤销')
    expect((await store.load('octo')).assign).toEqual({ '1': id, '3': id })
  })

  it('自定义模式拖放只调整同级顺序，支持撤销和重做', async () => {
    const { groups, store } = await setup({ config: { groupSort: 'custom' } })
    const { id: a } = await store.createGroup('octo', 'A')
    const { id: b } = await store.createGroup('octo', 'B')
    const view = groups.view!
    view.refreshQuietly()
    await vi.waitFor(() => expect(groupNames().slice(0, 2)).toEqual(['A', 'B']))
    view.startDragForTest({ kind: 'group', id: a })
    await view.dropOn(document.querySelector<HTMLElement>(`[data-gtf-drop="${b}"]`)!)
    expect(groupNames().slice(0, 2)).toEqual(['B', 'A'])
    expect((await store.load('octo')).groups).toEqual([{ id: b, name: 'B' }, { id: a, name: 'A' }])
    await view.undo()
    expect(groupNames().slice(0, 2)).toEqual(['A', 'B'])
    await view.undo()
    expect(groupNames().slice(0, 2)).toEqual(['B', 'A'])
  })

  it('分组不能拖进未分组；不能拖进自己的子分组', async () => {
    const { groups, store } = await setup()
    const { id: a } = await store.createGroup('octo', 'A')
    const { id: b } = await store.createGroup('octo', 'B', a)
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(groupNames()).toContain('B'))
    const view = groups.view!
    view.startDragForTest({ kind: 'group', id: a })
    expect(view.judge(document.querySelector<HTMLElement>('[data-gtf-drop="__ungrouped"]')!).verdict).toBe('bad')
    expect(view.judge(document.querySelector<HTMLElement>(`[data-gtf-drop="${b}"]`)!).message).toBe('不能把分组移到它自己的子分组中。')
  })

  it('新建分组对话框', async () => {
    const { groups, store } = await setup()
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
    const newButton = [...root()!.querySelectorAll<HTMLButtonElement>('.gtf-toolbar button')].find(b =>
      b.textContent?.includes('新建分组')
    )!
    newButton.click()
    const dialog = document.querySelector('dialog.gtf-dialog')!
    expect(dialog.getAttribute('translate')).toBe('no')
    const input = dialog.querySelector<HTMLInputElement>('input')!
    input.value = '未分组'
    input.dispatchEvent(new Event('input'))
    expect(dialog.querySelector<HTMLButtonElement>('.gtf-btn-primary')!.disabled).toBe(true)
    input.value = '工具'
    input.dispatchEvent(new Event('input'))
    dialog.querySelector<HTMLButtonElement>('.gtf-btn-primary')!.click()
    await vi.waitFor(async () => expect((await store.load('octo')).groups.map(g => g.name)).toEqual(['工具']))
    await vi.waitFor(() => expect(groupNames()).toContain('工具'))
  })

  it('GitHub 的筛选（地址里的 q）作用于分组视图', async () => {
    const { groups } = await setup({ href: 'https://github.com/octo?tab=repositories&q=doc' })
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
    expect([...document.querySelectorAll('.gtf-repo-name')].map(a => a.textContent)).toEqual(['docs'])
  })

  it('他人主页默认不挂载；开启后挂载', async () => {
    const off = await setup({ login: 'someone-else' })
    expect(root()).toBeNull()
    expect(off.groups.blocksAutoLoad()).toBe(false)
    off.groups.stop()
    const on = await setup({ login: 'someone-else', config: { others: true } })
    await vi.waitFor(() => expect(on.groups.view?.phaseKind).toBe('ready'))
    expect(root()).not.toBeNull()
  })

  it('stop：去掉分组视图，恢复列表', async () => {
    const { groups, list } = await setup()
    await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
    groups.stop()
    expect(root()).toBeNull()
    expect(list.hidden).toBe(false)
    expect(groups.blocksAutoLoad()).toBe(false)
  })
})

describe('pageAllowed', () => {
  const user = { owner: 'Octo', kind: 'user' as const }
  const org = { owner: 'my-org', kind: 'org' as const }
  it('自己的主页、组织页按设置', () => {
    expect(pageAllowed(user, DEFAULT_GROUPS_CONFIG, 'octo')).toBe(true)
    expect(pageAllowed(user, DEFAULT_GROUPS_CONFIG, null)).toBe(false)
    expect(pageAllowed(user, { ...DEFAULT_GROUPS_CONFIG, others: true }, null)).toBe(true)
    expect(pageAllowed(org, DEFAULT_GROUPS_CONFIG, null)).toBe(true)
    expect(pageAllowed(org, { ...DEFAULT_GROUPS_CONFIG, orgs: false }, null)).toBe(false)
    expect(pageAllowed(user, { ...DEFAULT_GROUPS_CONFIG, enabled: false }, 'octo')).toBe(false)
  })
})
