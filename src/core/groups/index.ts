/**
 * 存储库分组（内容脚本部分）的入口：在支持的页面挂载分组视图，跟随 Turbo / React 软导航。
 * 由 entrypoints/content.ts 接入：createRepoGroups(document, { active, onModeChange })，
 * 设置变化、软导航时 refresh()，失效时 stop()；blocksAutoLoad() 为真时内容脚本暂停该页的自动加载
 */
import { browser } from 'wxt/browser'
import {
  DEFAULT_GROUPS_CONFIG,
  DEFAULT_GROUPS_PREFS,
  getGroupsConfig,
  getGroupsPrefs,
  setGroupsPrefs,
  watchGroupsConfig,
  type GroupsConfig,
  type GroupsPrefs
} from './config'
import { getGroupStore } from './extension'
import { isReposResponse, type GroupsRequest, type ReposResponse } from './messages'
import { pickAdapter, signedInLogin, type PageAdapter, type PageContext } from './pages'
import type { PageKind } from './repos'
import type { GroupStore } from './store'
import { removeStrayLayers } from './ui/layer'
import { GroupedView, ROOT_ID, type GroupedViewDeps } from './view'

export interface RepoGroupsOptions {
  /** 扩展总开关：关闭时不挂载 */
  readonly active: () => boolean
  /** 分组视图是否取代列表发生变化（挂载、卸载、切换分组 / 原始）：内容脚本据此刷新自动加载 */
  readonly onModeChange?: () => void
  /** 以下供测试替换 */
  readonly store?: GroupStore
  readonly fetchRepos?: GroupedViewDeps['fetchRepos']
  readonly loadConfig?: () => Promise<GroupsConfig>
  readonly loadPrefs?: () => Promise<GroupsPrefs>
  readonly savePrefs?: (prefs: GroupsPrefs) => Promise<unknown>
  readonly openSettings?: GroupedViewDeps['openSettings']
  readonly watchConfig?: (callback: (config: GroupsConfig) => void) => () => void
  readonly href?: () => string
}

export interface RepoGroups {
  /** 设置变化、软导航后按当前页面重新判断 */
  refresh(): void
  /** 当前页面由分组视图取代 GitHub 列表（分组模式）：自动加载应暂停 */
  blocksAutoLoad(): boolean
  /** 卸载分组视图，恢复 GitHub 列表，去掉监听 */
  stop(): void
  /** 测试用：当前的分组视图 */
  readonly view: GroupedView | null
  /** 测试用：读完设置、偏好 */
  readonly ready: Promise<void>
}

async function requestRepos(owner: string, kind: PageKind, force: boolean): Promise<ReposResponse> {
  const message: GroupsRequest = { type: 'ghp:groups-repos', owner, kind, force }
  const response: unknown = await browser.runtime.sendMessage(message)
  if (isReposResponse(response)) return response
  return { ok: false, error: { kind: 'other', status: 0, message: '后台没有应答，请刷新页面后重试。' } }
}

function openGroupsSettings(target?: 'sort'): void {
  const message: GroupsRequest = { type: 'ghp:groups-options', target }
  browser.runtime.sendMessage(message).catch(() => undefined)
}

/**
 * 当前页面是否该显示分组视图：自己的主页；他人主页要开启「他人主页」；组织页要开启「组织」；
 * 新版仓库页（/repos）只要登录（分组存在登录帐户名下）
 */
export function pageAllowed(ctx: PageContext, config: GroupsConfig, login: string | null): boolean {
  if (!config.enabled) return false
  if (ctx.kind === 'org') return config.orgs
  if (ctx.kind === 'dashboard') return login !== null && login.toLowerCase() === ctx.owner.toLowerCase()
  return config.others || (login !== null && login.toLowerCase() === ctx.owner.toLowerCase())
}

export function createRepoGroups(doc: Document, options: RepoGroupsOptions): RepoGroups {
  const href = options.href ?? (() => location.href)
  let config: GroupsConfig = DEFAULT_GROUPS_CONFIG
  let prefs: GroupsPrefs = DEFAULT_GROUPS_PREFS
  let loaded = false
  let stopped = false
  let activeView: GroupedView | null = null
  let store: GroupStore | undefined = options.store

  const deps = (): GroupedViewDeps => ({
    store: (store ??= getGroupStore()),
    fetchRepos: options.fetchRepos ?? requestRepos,
    groupSort: () => config.groupSort,
    prefs: () => prefs,
    setPrefs: patch => {
      prefs = { ...prefs, ...patch }
      void (options.savePrefs ?? (next => setGroupsPrefs(next)))(prefs).catch(() => undefined)
    },
    openSettings: options.openSettings ?? openGroupsSettings,
    onModeChange: () => options.onModeChange?.()
  })

  /** 当前页面的适配器与上下文；不该显示时为 null */
  const target = (): { adapter: PageAdapter; ctx: PageContext } | null => {
    if (!loaded || stopped || !options.active()) return null
    const picked = pickAdapter(href(), doc)
    if (!picked || !pageAllowed(picked.ctx, config, signedInLogin(doc))) return null
    return picked
  }

  const disposeView = (): void => {
    if (!activeView) return
    const view = activeView
    activeView = null
    view.dispose()
  }

  function mount(): void {
    const picked = target()
    const anchor = picked?.adapter.anchor(doc) ?? null
    if (picked && !anchor && picked.adapter.keepWhenMissing && activeView?.isListOf(picked.ctx, picked.adapter)) {
      // React 正在重绘列表（搜索中、没有结果）：先摘下分组视图，列表回来时再挂上
      ensureObserver(picked.adapter)
      activeView.detach()
      return
    }
    if (!picked || !anchor) {
      // 不是支持的页面，或 GitHub 的 DOM 变了：不动原来的界面
      if (activeView) {
        disposeView()
        options.onModeChange?.()
      }
      return
    }
    ensureObserver(picked.adapter)
    removeStrayLayers()
    const url = href()
    if (activeView !== null && activeView.isListOf(picked.ctx, picked.adapter)) {
      // Turbo 快照恢复的页面带着本视图根节点的副本：只留活的
      for (const stray of doc.querySelectorAll(`#${ROOT_ID}`)) if (stray !== activeView.root) stray.remove()
      if (activeView.url !== url) activeView.followUrl(url)
      activeView.attach(anchor)
      // 列表从页面读取时（/repos）：React 重绘了列表就按页面重读
      activeView.syncFromPage()
      return
    }
    disposeView()
    for (const stray of doc.querySelectorAll(`#${ROOT_ID}`)) stray.remove()
    const view = new GroupedView(picked.ctx, picked.adapter, anchor, deps(), url)
    activeView = view
    void view.init()
    options.onModeChange?.()
  }

  let scheduled: ReturnType<typeof setTimeout> | undefined
  const scheduleMount = (): void => {
    if (stopped) return
    if (scheduled !== undefined) clearTimeout(scheduled)
    scheduled = setTimeout(() => {
      scheduled = undefined
      mount()
    }, 100)
  }

  // 个人主页用 Turbo，组织页用 React 软导航：各种信号都重新判断，mount 可重复调用
  const EVENTS = ['DOMContentLoaded', 'turbo:load', 'turbo:frame-load', 'turbo:render', 'soft-nav:end']
  for (const name of EVENTS) doc.addEventListener(name, scheduleMount)
  const win = doc.defaultView
  win?.addEventListener('popstate', scheduleMount)

  // 只观察当前页面会重新渲染的容器；其他页面只观察 body 的直接子节点
  const MutationObserverImpl = win?.MutationObserver ?? globalThis.MutationObserver
  const observer = new MutationObserverImpl(mutations => {
    // 自己的节点变化（渲染分组）不触发
    const ours = mutations.every(m => m.target instanceof Element && m.target.closest(`#${ROOT_ID}`) !== null)
    if (!ours) scheduleMount()
  })
  let observed: Element | null = null
  let observedSubtree = false
  function ensureObserver(adapter?: PageAdapter): void {
    if (stopped) return
    const scoped = adapter?.observeTarget(doc) ?? null
    const node = scoped ?? doc.body ?? doc.documentElement
    // /repos 的 main 可能晚于脚本出现：那时观察整个 body 的子树
    const subtree = scoped !== null || adapter?.keepWhenMissing === true
    if (node === observed && subtree === observedSubtree) return
    observer.disconnect()
    observer.observe(node, { childList: true, subtree })
    observed = node
    observedSubtree = subtree
  }

  const unwatchConfig = (options.watchConfig ?? watchGroupsConfig)(next => {
    const sortChanged = next.groupSort !== config.groupSort
    config = next
    if (sortChanged) activeView?.refreshGroupSort()
    scheduleMount()
    options.onModeChange?.()
  })
  let unsubscribeStore: (() => void) | undefined
  let unwatchNotice: (() => void) | undefined

  const ready = Promise.all([
    (options.loadConfig ?? getGroupsConfig)().catch(() => DEFAULT_GROUPS_CONFIG),
    (options.loadPrefs ?? getGroupsPrefs)().catch(() => DEFAULT_GROUPS_PREFS)
  ]).then(([c, p]) => {
    config = c
    prefs = p
    loaded = true
    if (stopped) return
    // 其他标签页、其他设备改了分组：当前视图在后台换上
    try {
      unsubscribeStore = (store ??= getGroupStore()).subscribe(owners => {
        const view = activeView
        if (view && owners.includes(view.ctx.owner.toLowerCase())) view.refreshQuietly()
      })
      // 配置仓库合并冲突等：在当前视图上提示
      unwatchNotice = store.watchNotice?.(text => activeView?.notify(text))
    } catch {
      // 测试环境没有扩展存储
    }
    ensureObserver(pickAdapter(href(), doc)?.adapter)
    mount()
    options.onModeChange?.()
  })

  return {
    refresh: () => {
      if (!stopped) scheduleMount()
    },
    blocksAutoLoad(): boolean {
      if (stopped || !loaded || prefs.viewMode !== 'grouped') return false
      return target() !== null
    },
    stop() {
      if (stopped) return
      stopped = true
      if (scheduled !== undefined) clearTimeout(scheduled)
      for (const name of EVENTS) doc.removeEventListener(name, scheduleMount)
      win?.removeEventListener('popstate', scheduleMount)
      observer.disconnect()
      try {
        unwatchConfig()
        unsubscribeStore?.()
        unwatchNotice?.()
      } catch {
        // 上下文已失效
      }
      disposeView()
    },
    get view() {
      return activeView
    },
    ready
  }
}

export type { GroupStore } from './store'
