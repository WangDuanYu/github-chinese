/**
 * 支持的页面：个人主页的存储库标签页（/<用户>?tab=repositories）、组织的存储库页（/orgs/<组织>/repositories）、
 * 新版仓库页（/repos，存储库仪表板；DOM 识别见 dashboard.ts）。
 * 只有这里（与 dashboard.ts）知道 GitHub 的 DOM 与导航方式。移植自 hash7ff/github-repository-groups（MIT）的 src/content/pages/*
 */
import { findDashboardList, readDashboardRepos, type DashboardRepo } from './dashboard'
import type { PageKind } from './repos'

/** dashboard：新版仓库页 /repos，列表混合多个所有者，分组存在当前登录帐户名下 */
export type ViewKind = PageKind | 'dashboard'

export interface PageContext {
  /** 分组存在哪个帐户名下（/repos 上为当前登录的帐户） */
  readonly owner: string
  readonly kind: ViewKind
}

export interface PageAdapter {
  readonly kind: ViewKind
  /** 地址对应的所有者；不是本适配器处理的页面时为 null。doc 用于读取登录帐户（/repos） */
  detect(href: string, doc?: Document): PageContext | null
  /**
   * 分组视图插在其前面、分组视图显示时隐藏的元素；页面还没渲染出来时为 null。
   * React 页面每次渲染都会换掉它：每次重新取，不要保留
   */
  anchor(doc: Document): HTMLElement | null
  /** 恢复 GitHub 原来的列表 */
  restore(doc: Document): void
  /** 要观察变化的子树；null 时只观察 body 的直接子节点 */
  observeTarget(doc: Document): Element | null
  /**
   * 列表从页面读取（/repos：GitHub 已按搜索、侧栏筛好）：有它时分组视图不经 API 取列表、不再按地址筛选；
   * 读不出时为 null
   */
  readRepos?(doc: Document): DashboardRepo[] | null
  /** React 重绘时列表会暂时消失（搜索中、没有结果）：期间保留分组视图（先摘下），列表回来再挂上 */
  readonly keepWhenMissing?: boolean
}

const USER_ANCHOR_ID = 'user-repositories-list'

export function detectUserRepositoriesPage(href: string): PageContext | null {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }
  if (url.hostname !== 'github.com') return null
  const segments = url.pathname.split('/').filter(Boolean)
  if (segments.length !== 1 || url.searchParams.get('tab') !== 'repositories') return null
  const owner = segments[0]
  if (!owner || owner.startsWith('@') || !/^[A-Za-z0-9-]{1,39}$/.test(owner)) return null
  return { owner, kind: 'user' }
}

export function detectOrgRepositoriesPage(href: string): PageContext | null {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return null
  }
  if (url.hostname !== 'github.com') return null
  const segments = url.pathname.split('/').filter(Boolean)
  if (segments.length !== 3 || segments[0] !== 'orgs' || segments[2] !== 'repositories') return null
  const owner = segments[1]
  return owner && /^[A-Za-z0-9-]{1,39}$/.test(owner) ? { owner, kind: 'org' } : null
}

export const userProfileAdapter: PageAdapter = {
  kind: 'user',
  detect: detectUserRepositoriesPage,
  anchor: doc => doc.getElementById(USER_ANCHOR_ID),
  restore(doc) {
    const el = doc.getElementById(USER_ANCHOR_ID)
    if (el) el.hidden = false
  },
  observeTarget: doc => doc.querySelector('turbo-frame#user-profile-frame')
}

/**
 * 组织页（React）：列表外框 div[data-listview-repos-list] 带存储库数与密度切换；挂在外框上，
 * 分组视图在 GitHub 的边框之外，隐藏时边框一起隐藏。找不到时依次退到列表容器、屏幕阅读器标题所在的块
 */
function orgListContainer(doc: Document): HTMLElement | null {
  const box = doc.querySelector<HTMLElement>('[data-listview-repos-list]')
  if (box) return box
  const byId = doc.querySelector<HTMLElement>('[id$="-list-view-container"]')
  if (byId) return byId
  for (const h of doc.querySelectorAll('h2')) {
    // 汉化后标题可能已是中文
    const text = h.textContent?.trim()
    if (text === 'Repositories list' || text === '存储库列表' || text === '儲存庫清單') {
      const parent = h.closest<HTMLElement>('div')
      if (parent) return parent
    }
  }
  return null
}

export const orgReposAdapter: PageAdapter = {
  kind: 'org',
  detect: detectOrgRepositoriesPage,
  anchor: orgListContainer,
  restore(doc) {
    const el = orgListContainer(doc)
    if (el) el.hidden = false
  },
  observeTarget: doc => doc.querySelector('main')
}

/** 分组视图隐藏 GitHub 列表时给它加的标记 */
export const HIDDEN_MARK = 'data-ghp-groups-hidden'

/** 新版仓库页：/repos、/repos?q=…、/repos/views/…（只认 github.com 的一级路径 repos） */
export function isDashboardUrl(href: string): boolean {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return false
  }
  if (url.hostname !== 'github.com') return false
  const segments = url.pathname.split('/').filter(Boolean)
  return segments[0] === 'repos' && segments.length <= 4
}

export function detectDashboardPage(href: string, doc?: Document): PageContext | null {
  if (!isDashboardUrl(href) || !doc) return null
  // 分组存在当前登录帐户名下；没登录时（页面会跳到登录页）不处理
  const login = signedInLogin(doc)
  return login !== null && /^[A-Za-z0-9-]{1,39}$/.test(login) ? { owner: login, kind: 'dashboard' } : null
}

export const dashboardAdapter: PageAdapter = {
  kind: 'dashboard',
  detect: detectDashboardPage,
  anchor: doc => findDashboardList(doc)?.box ?? null,
  restore(doc) {
    // 只恢复分组视图隐藏的元素（带 HIDDEN_MARK）：离开本页后不碰别的页面上 GitHub 自己隐藏的东西
    for (const el of doc.querySelectorAll<HTMLElement>(`[${HIDDEN_MARK}]`)) {
      el.hidden = false
      el.removeAttribute(HIDDEN_MARK)
    }
  },
  observeTarget: doc => doc.querySelector('main') ?? doc.querySelector('[role="main"]'),
  readRepos: readDashboardRepos,
  keepWhenMissing: true
}

export const ADAPTERS: readonly PageAdapter[] = [userProfileAdapter, orgReposAdapter, dashboardAdapter]

export function pickAdapter(href: string, doc?: Document): { adapter: PageAdapter; ctx: PageContext } | null {
  for (const adapter of ADAPTERS) {
    const ctx = adapter.detect(href, doc)
    if (ctx) return { adapter, ctx }
  }
  return null
}

/** 当前登录 GitHub 的帐户（页面的 meta[name=user-login]）；未登录时为 null */
export function signedInLogin(doc: Document): string | null {
  const login = doc.querySelector<HTMLMetaElement>('meta[name="user-login"]')?.content?.trim()
  return login ? login : null
}
