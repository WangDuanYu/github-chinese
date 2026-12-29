/**
 * 分组功能的后台部分：应答内容脚本读取存储库列表；配置仓库后端的同步引擎（令牌只在后台读取、使用）。
 * 由 entrypoints/background.ts 调用一次 registerGroupsBackground() 接入；监听只处理 ghp:groups- 消息
 */
import { browser, type Browser } from 'wxt/browser'
import {
  getGroupsStorage,
  githubLoginItem,
  groupsSortFocusItem,
  groupsTokenItem,
  mergeGroupsStorage,
  normalizeRepoBranch,
  normalizeRepoName,
  normalizeRepoPath,
  readGroupsToken
} from './config'
import {
  isGroupsRequest,
  isRepoRequest,
  PAGE_REPO_ACTIONS,
  type GroupsRequest,
  type RepoRequest,
  type RepoSettingsPayload,
  type ReposResponse
} from './messages'
import { groupsAppAuthItem } from './app-auth'
import { parseImport } from './model'
import { createRepoSyncEngine, type EngineResult, type RepoSyncEngine } from './repo-sync'
import type { StorageAreaLike } from './sync-store'
import { createRepoApi, RepoFetchError, type PageKind, type RepoError, type RepoFetch, type RepoList } from './repos'
import type { RepoSummary } from './tree'

/** 列表缓存的有效期：期间再打开页面直接用缓存（页面会在后台再取一次比对） */
export const REPO_CACHE_TTL_MS = 5 * 60 * 1000

interface CachedList {
  readonly repos: RepoSummary[]
  readonly fetchedAt: number
  readonly login: string | null
}

export interface RepoCacheStore {
  get(key: string): Promise<CachedList | undefined>
  set(key: string, value: CachedList): Promise<void>
}

export interface ReposServiceDeps {
  readonly token: () => Promise<string>
  readonly fetch: RepoFetch
  readonly now: () => number
  readonly cache: RepoCacheStore
}

export interface ReposService {
  list(owner: string, kind: PageKind, force: boolean): Promise<ReposResponse>
}

/** 令牌的短标识（缓存键用，换令牌后不用旧缓存）：不可逆，不含令牌本身 */
async function tokenTag(token: string): Promise<string> {
  if (!token) return 'anon'
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return [...new Uint8Array(digest).slice(0, 6)].map(b => b.toString(16).padStart(2, '0')).join('')
}

function toRepoError(error: unknown): RepoError {
  if (error instanceof RepoFetchError) return error.info
  return { kind: 'other', status: 0, message: error instanceof Error ? error.message : String(error) }
}

export function createReposService(deps: ReposServiceDeps): ReposService {
  return {
    async list(owner, kind, force) {
      try {
        const token = await deps.token()
        const tag = await tokenTag(token)
        const key = `${tag}.${kind}.${owner.toLowerCase()}`
        const cached = await deps.cache.get(key)
        if (!force && cached && deps.now() - cached.fetchedAt < REPO_CACHE_TTL_MS) {
          const data: RepoList = {
            owner,
            repos: cached.repos,
            fetchedAt: cached.fetchedAt,
            fromCache: true,
            authenticated: token !== '',
            login: cached.login
          }
          return { ok: true, data }
        }
        const api = createRepoApi({ token, fetch: deps.fetch })
        const loginKey = `${tag}.login`
        let login: string | null = null
        if (token) {
          login = (await deps.cache.get(loginKey))?.login ?? null
          if (login === null) {
            login = await api.whoami()
            await deps.cache.set(loginKey, { repos: [], fetchedAt: deps.now(), login })
          }
        }
        const repos = await api.listRepos(owner, kind, login)
        const fetchedAt = deps.now()
        await deps.cache.set(key, { repos, fetchedAt, login })
        return { ok: true, data: { owner, repos, fetchedAt, fromCache: false, authenticated: token !== '', login } }
      } catch (error) {
        return { ok: false, error: toRepoError(error) }
      }
    }
  }
}

/** 会话存储（浏览器关闭即清空）；不支持时退回内存 */
function sessionCache(): RepoCacheStore {
  const memory = new Map<string, CachedList>()
  const area = (browser.storage as { session?: Browser.storage.StorageArea } | undefined)?.session
  const prefix = 'ghp.grp.repos.'
  return {
    async get(key) {
      if (!area) return memory.get(key)
      try {
        const value = (await area.get(prefix + key))[prefix + key] as CachedList | undefined
        return value && Array.isArray(value.repos) && typeof value.fetchedAt === 'number' ? value : undefined
      } catch {
        return memory.get(key)
      }
    },
    async set(key, value) {
      memory.set(key, value)
      if (!area) return
      try {
        await area.set({ [prefix + key]: value })
      } catch {
        // 会话存储写满时只用内存
      }
    }
  }
}

/** 消息来自本扩展在 github.com 标签页里的内容脚本 */
function fromGitHubTab(sender: Browser.runtime.MessageSender): boolean {
  if (sender.id !== browser.runtime.id || sender.tab === undefined) return false
  try {
    return new URL(sender.url ?? '').hostname === 'github.com'
  } catch {
    return false
  }
}

/** 来自本扩展自己的页面（设置页） */
function fromExtensionPage(sender: Browser.runtime.MessageSender): boolean {
  return sender.id === browser.runtime.id && typeof sender.url === 'string' && sender.url.startsWith(browser.runtime.getURL('/'))
}

const RETRY_ALARM = 'ghp-groups-repo-retry'

function cleanSettings(raw: RepoSettingsPayload): RepoSettingsPayload | null {
  const repo = normalizeRepoName(raw.repo)
  const path = normalizeRepoPath(raw.path)
  const branch = normalizeRepoBranch(raw.branch)
  if (repo === undefined || path === undefined || branch === undefined) return null
  const merged = mergeGroupsStorage({ repo, path, branch })
  return { repo: merged.repo, path: merged.path, branch: merged.branch }
}

const invalidSettings = { ok: false as const, error: { kind: 'other' as const, message: '仓库、文件路径或分支的写法不对。' } }

/** 处理配置仓库的消息（已校验来源） */
export async function handleRepoRequest(engine: RepoSyncEngine, request: RepoRequest): Promise<EngineResult<unknown>> {
  switch (request.action) {
    case 'kick':
      engine.kick()
      return { ok: true, data: null }
    case 'pull':
      void engine.pull()
      return { ok: true, data: null }
    case 'status':
      return { ok: true, data: await engine.status() }
    case 'sync':
      return { ok: true, data: await engine.syncNow() }
    case 'clear':
      return { ok: true, data: await engine.clearAll() }
    case 'probe': {
      const settings = cleanSettings(request.settings)
      if (!settings) return invalidSettings
      const result = await engine.probe(settings)
      // 设置页只需要统计，不回传整份数据
      return result.ok ? { ok: true, data: { ...result.data, data: undefined } } : result
    }
    case 'adopt': {
      const settings = cleanSettings(request.settings)
      if (!settings) return invalidSettings
      const parsed = parseImport(request.data)
      if (!parsed.ok) return { ok: false, error: { kind: 'validation', message: parsed.error } }
      return engine.adopt(settings, parsed.owners, request.mode)
    }
    case 'token-read':
    case 'token-delete': {
      const settings = cleanSettings(request.settings)
      if (!settings) return invalidSettings
      return request.action === 'token-read' ? engine.readTokenFile(settings) : engine.deleteTokenFile(settings)
    }
    case 'token-write': {
      const settings = cleanSettings(request.settings)
      if (!settings) return invalidSettings
      return engine.writeTokenFile(settings, request.text)
    }
  }
}

/** 打不开设置页的新标签页时兜底：排序入口用一次性标志，让设置页挂载后自己跳到分组排序 */
async function openOptionsFallback(target?: 'sort'): Promise<void> {
  if (target === 'sort') await groupsSortFocusItem.setValue(true).catch(() => undefined)
  await browser.runtime.openOptionsPage()
}

/** 从仓库工具栏打开设置页（导出便于测试回退） */
export function openGroupsOptionsPage(target?: 'sort'): void {
  const path = target === 'sort' ? '/options.html#groups-sort' : '/options.html#groups'
  void browser.tabs.create({ url: browser.runtime.getURL(path) }).catch(() => openOptionsFallback(target))
}

let registered = false

/** 在后台注册分组功能的消息监听（须在后台脚本顶层同步调用） */
export function registerGroupsBackground(): void {
  if (registered) return
  registered = true
  const service = createReposService({
    token: readGroupsToken,
    fetch: (url, init) => fetch(url, init),
    now: () => Date.now(),
    cache: sessionCache()
  })
  // 配置仓库的同步引擎：网络请求、令牌都只在后台
  const alarms = (browser as { alarms?: typeof browser.alarms }).alarms
  const engine = createRepoSyncEngine({
    local: browser.storage.local as unknown as StorageAreaLike,
    fetch: (url, init) => fetch(url, init),
    token: readGroupsToken,
    settings: getGroupsStorage,
    seenLogin: () => githubLoginItem.getValue(),
    alarm: alarms
      ? {
          set: when => void alarms.create(RETRY_ALARM, { when }),
          clear: () => void alarms.clear(RETRY_ALARM)
        }
      : undefined
  })
  alarms?.onAlarm.addListener(alarm => {
    if (alarm.name === RETRY_ALARM) void engine.onAlarm()
  })
  // 后台每次启动（含浏览器重启）都检查待写队列
  void engine.resume().catch(() => undefined)
  browser.runtime.onStartup?.addListener(() => void engine.resume().catch(() => undefined))
  // 填了（换了）令牌：待写的改动马上试一次
  groupsTokenItem.watch(() => engine.kick())
  // 用 GitHub 登录 / 退出：同上
  groupsAppAuthItem.watch(() => engine.kick())
  // 在 github.com 上识别到（换了）登录名：仓库栏留空时目标随之确定
  githubLoginItem.watch(() => engine.kick())

  browser.runtime.onMessage.addListener((message: unknown, sender: Browser.runtime.MessageSender, sendResponse) => {
    if (!isRepoRequest(message)) return undefined
    const allowed = fromExtensionPage(sender) || (fromGitHubTab(sender) && PAGE_REPO_ACTIONS.has(message.action))
    if (!allowed) return undefined
    handleRepoRequest(engine, message).then(sendResponse, (error: unknown) =>
      sendResponse({ ok: false, error: { kind: 'other', message: error instanceof Error ? error.message : String(error) } })
    )
    return true
  })

  browser.runtime.onMessage.addListener((message: unknown, sender: Browser.runtime.MessageSender, sendResponse) => {
    if (!isGroupsRequest(message) || !fromGitHubTab(sender)) return undefined
    const request: GroupsRequest = message
    if (request.type === 'ghp:groups-options') {
      openGroupsOptionsPage(request.target)
      sendResponse({ ok: true })
      return undefined
    }
    service
      .list(request.owner, request.kind, request.force === true)
      .then(sendResponse, (error: unknown) => sendResponse({ ok: false, error: toRepoError(error) }))
    return true
  })
}
