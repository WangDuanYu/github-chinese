import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_GROUPS_CONFIG, type GroupsConfig, type GroupsPrefs } from '../../../src/core/groups/config'
import { createRepoGroups, pageAllowed, type RepoGroups } from '../../../src/core/groups/index'
import type { ReposResponse } from '../../../src/core/groups/messages'
import { HIDDEN_MARK } from '../../../src/core/groups/pages'
import { createSyncGroupStore } from '../../../src/core/groups/sync-store'
import { ROOT_ID } from '../../../src/core/groups/view'
import { renderDashboard, rerenderResults, SCREENSHOT_ROWS } from './dashboard-dom'
import { repo } from './fixtures'
import { memoryStorage, sequentialIds } from './memory-storage'

/** 登录帐户自己的存储库（API；匿名时只有公开的） */
const OWN = [
  repo(202, 'api-gateway', { fullName: 'octocat/api-gateway', owner: 'octocat' }),
  repo(207, 'DeskBox', { fullName: 'octocat/DeskBox', owner: 'octocat', fork: true })
]

let current: RepoGroups | undefined
afterEach(() => {
  current?.stop()
  current = undefined
  document.head.innerHTML = ''
  document.body.innerHTML = ''
})

async function setup(
  options: { href?: string; config?: Partial<GroupsConfig>; prefs?: Partial<GroupsPrefs>; login?: string | null; fail?: boolean } = {}
) {
  renderDashboard(SCREENSHOT_ROWS, options.login === undefined ? 'octocat' : options.login)
  const mem = memoryStorage()
  const store = createSyncGroupStore({ sync: mem.sync, local: mem.local, onChanged: mem.events, newId: sequentialIds() })
  const fetchRepos = vi.fn(async (owner: string): Promise<ReposResponse> =>
    options.fail
      ? { ok: false, error: { kind: 'rate_limited', status: 403, message: '限额' } }
      : { ok: true, data: { owner, repos: OWN, fetchedAt: Date.now(), fromCache: false, authenticated: false, login: null } }
  )
  let href = options.href ?? 'https://github.com/repos'
  const onModeChange = vi.fn()
  const groups = createRepoGroups(document, {
    active: () => true,
    onModeChange,
    store,
    fetchRepos,
    loadConfig: async () => ({ ...DEFAULT_GROUPS_CONFIG, ...options.config }),
    loadPrefs: async () => ({ viewMode: 'grouped', collapsed: {}, ...options.prefs }),
    savePrefs: async () => undefined,
    watchConfig: () => () => undefined,
    openSettings: vi.fn(),
    href: () => href
  })
  current = groups
  await groups.ready
  return { groups, store, fetchRepos, mem, onModeChange, navigate: (to: string) => (href = to) }
}

const root = (): HTMLElement | null => document.getElementById(ROOT_ID)
const results = (): HTMLElement => document.querySelector<HTMLElement>('[data-fx="results"]')!
const names = (selector = '.gtf-repo-name'): string[] =>
  [...document.querySelectorAll(`#${ROOT_ID} ${selector}`)].map(el => el.textContent ?? '')
const ready = async (groups: RepoGroups): Promise<void> => {
  await vi.waitFor(() => expect(groups.view?.phaseKind).toBe('ready'))
}

describe('新版仓库页 /repos 的分组视图', () => {
  it('挂在结果区之前；列表读自页面（全名），不按地址筛选；隐藏 GitHub 列表、搜索框照常；暂停自动加载', async () => {
    const { groups, fetchRepos } = await setup({ href: 'https://github.com/repos?q=contributor%3A%40me' })
    await ready(groups)
    const el = root()!
    expect(el.nextElementSibling).toBe(results())
    expect(el.getAttribute('translate')).toBe('no')
    expect(results().hidden).toBe(true)
    expect(results().hasAttribute(HIDDEN_MARK)).toBe(true)
    expect(document.querySelector<HTMLElement>('[data-fx="search"]')!.hidden).toBe(false)
    expect(names()).toHaveLength(12)
    expect(names()).toContain('other-dev/agent-hub')
    expect(names()).toContain('octocat/DeskBox')
    // 只为取自己存储库的数字 ID 读一次 API（登录帐户、user）
    expect(fetchRepos).toHaveBeenCalledWith('octocat', 'user', false)
    expect(el.querySelector('.gtf-toolbar-status')?.textContent).toContain('12 个存储库')
    expect(el.querySelector('.gtf-toolbar-status')?.textContent).not.toContain('未设置令牌')
    // q=contributor:@me 不当成筛选条件
    expect(el.querySelector<HTMLElement>('.gtf-chips')!.hidden).toBe(true)
    expect(groups.blocksAutoLoad()).toBe(true)
    expect(groups.view?.ctx).toEqual({ owner: 'octocat', kind: 'dashboard' })
  })

  it('分组存在登录帐户名下：自己的存储库按数字 ID，他人的按全名；个人主页共用同一份', async () => {
    const { groups, store } = await setup()
    await ready(groups)
    const { id } = await store.createGroup('octocat', '工具')
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(document.querySelectorAll('.gtf-group-name')).toHaveLength(2))
    const view = groups.view!
    const target = document.querySelector<HTMLElement>(`[data-gtf-drop="${id}"]`)!
    // 拖动他人的存储库
    const other = document.querySelector<HTMLElement>('li[data-repo="other-dev/agent-hub"]')!
    view.startDragForTest({ kind: 'repo', id: Number(other.getAttribute('data-gtf-repo-id')) })
    expect((await view.dropOn(target)).verdict).toBe('ok')
    // 拖动自己的（API 读到了 ID）
    const own = document.querySelector<HTMLElement>('li[data-repo="octocat/DeskBox"]')!
    expect(own.getAttribute('data-gtf-repo-id')).toBe('207')
    view.startDragForTest({ kind: 'repo', id: 207 })
    await view.dropOn(document.querySelector<HTMLElement>(`[data-gtf-drop="${id}"]`)!)
    const state = await store.load('octocat')
    expect(state.assign).toEqual({ 'other-dev/agent-hub': id, '207': id })
    await vi.waitFor(() => expect(names(`section[data-key="${id}"] .gtf-repo-name`)).toEqual(['octocat/DeskBox', 'other-dev/agent-hub']))
    // 撤销
    await view.undo()
    expect((await store.load('octocat')).assign).toEqual({ 'other-dev/agent-hub': id })
  })

  it('API 读不到（限额等）时照样显示，全部按全名；之后在有 ID 的地方移动会清掉全名键', async () => {
    const { groups, store, fetchRepos } = await setup({ fail: true })
    await ready(groups)
    expect(names()).toHaveLength(12)
    const { id } = await store.createGroup('octocat', '工具')
    await store.moveRepos('octocat', ['octocat/deskbox'], id)
    groups.view?.refreshQuietly()
    await vi.waitFor(() => expect(names(`section[data-key="${id}"] .gtf-repo-name`)).toEqual(['octocat/DeskBox']))
    // API 恢复：DeskBox 有了数字 ID，仍按全名找到原来的分组；再移动时写 ID、清全名
    fetchRepos.mockImplementation(async (owner: string) => ({
      ok: true,
      data: { owner, repos: OWN, fetchedAt: Date.now(), fromCache: false, authenticated: true, login: 'octocat' }
    }))
    ;[...root()!.querySelectorAll<HTMLButtonElement>('.gtf-toolbar button')].find(b => b.textContent?.includes('刷新'))!.click()
    await vi.waitFor(() => expect(document.querySelector('li[data-repo="octocat/DeskBox"]')?.getAttribute('data-gtf-repo-id')).toBe('207'))
    expect(names(`section[data-key="${id}"] .gtf-repo-name`)).toEqual(['octocat/DeskBox'])
    const view = groups.view!
    view.startDragForTest({ kind: 'repo', id: 207 })
    await view.dropOn(document.querySelector<HTMLElement>('[data-gtf-drop="__ungrouped"]')!)
    expect((await store.load('octocat')).assign).toEqual({})
  })

  it('React 重绘（搜索、侧栏切换）：按页面重读；列表暂时消失时摘下视图、露出 GitHub 的提示，回来后再挂上', async () => {
    const { groups, navigate } = await setup()
    await ready(groups)
    const view = groups.view
    // 加载中：结果区换成「加载中」
    navigate('https://github.com/repos?q=deskbox')
    results().innerHTML = '<div aria-busy="true">Loading…</div>'
    await vi.waitFor(() => expect(root()).toBeNull())
    expect(results().hidden).toBe(false)
    // 渲染出新结果
    rerenderResults([SCREENSHOT_ROWS[6]!])
    await vi.waitFor(() => expect(names()).toEqual(['octocat/DeskBox']))
    expect(groups.view).toBe(view)
    expect(root()!.nextElementSibling).toBe(results())
    expect(results().hidden).toBe(true)
    // 没有结果：GitHub 的「没有结果」露出来
    rerenderResults([])
    await vi.waitFor(() => expect(root()).toBeNull())
    expect(results().hidden).toBe(false)
    expect(results().textContent).toContain('No repositories matched')
    // 侧栏切回：全部回来
    navigate('https://github.com/repos?q=owner%3A%40me')
    rerenderResults(SCREENSHOT_ROWS)
    await vi.waitFor(() => expect(names()).toHaveLength(12))
    expect(groups.view).toBe(view)
  })

  it('切到「原始」恢复 GitHub 列表；离开 /repos 时卸载并只恢复自己隐藏的元素', async () => {
    const { groups, navigate } = await setup()
    await ready(groups)
    root()!.querySelector<HTMLButtonElement>('[data-mode="original"]')!.click()
    expect(results().hidden).toBe(false)
    expect(groups.blocksAutoLoad()).toBe(false)
    root()!.querySelector<HTMLButtonElement>('[data-mode="grouped"]')!.click()
    expect(results().hidden).toBe(true)
    // 软导航到存储库页
    const githubHidden = document.createElement('div')
    githubHidden.hidden = true
    document.body.append(githubHidden)
    navigate('https://github.com/octocat/DeskBox')
    groups.refresh()
    await vi.waitFor(() => expect(root()).toBeNull())
    expect(groups.view).toBeNull()
    expect(results().hidden).toBe(false)
    expect(githubHidden.hidden).toBe(true)
  })

  it('没登录、关闭分组功能：不挂载，页面保持原样', async () => {
    const signedOut = await setup({ login: null })
    await new Promise(resolve => setTimeout(resolve, 150))
    expect(root()).toBeNull()
    expect(signedOut.groups.view).toBeNull()
    signedOut.groups.stop()
    const off = await setup({ config: { enabled: false } })
    await new Promise(resolve => setTimeout(resolve, 150))
    expect(root()).toBeNull()
    expect(results().hidden).toBe(false)
    expect(off.groups.blocksAutoLoad()).toBe(false)
  })

  it('pageAllowed：/repos 只看登录帐户，不受「组织」「他人主页」开关影响', () => {
    const ctx = { owner: 'octocat', kind: 'dashboard' as const }
    const config = { ...DEFAULT_GROUPS_CONFIG, orgs: false, others: false }
    expect(pageAllowed(ctx, config, 'octocat')).toBe(true)
    expect(pageAllowed(ctx, config, null)).toBe(false)
    expect(pageAllowed(ctx, config, 'someone')).toBe(false)
    expect(pageAllowed(ctx, { ...config, enabled: false }, 'octocat')).toBe(false)
  })
})
