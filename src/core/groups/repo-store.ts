/**
 * GroupStore 的配置仓库后端（RepoStore）：全部分组存为配置仓库里的一个 JSON 文件（格式同导出文件）。
 *
 * 页面（内容脚本、设置页）一侧只读写 storage.local 里的本地工作副本（离线缓存，也是待写队列），
 * 写入后通知后台；网络请求全部由后台的同步引擎（repo-sync.ts）发出：防抖合并提交、sha 乐观并发与三方合并、
 * 指数退避重试、空数据保护。远端的变化（其他设备、在 GitHub 上手改）由引擎合并进本地副本，经 storage.onChanged 通知页面。
 *
 * storage.local 的布局：
 * - ghp.grp.repo.local.<所有者>：本地工作副本（每个所有者一项，不同标签页改不同帐户互不覆盖）；
 * - ghp.grp.repo.base：上次成功同步的远端版本（三方合并的基准）、sha、ETag、目标仓库；
 * - ghp.grp.repo.status：同步状态（设置页显示）；
 * - ghp.grp.repo.backups：冲突时被远端取代的本地版本
 */
import { rebuildOwner, type OwnerGroups } from './model'
import type { OwnersMap } from './repo-merge'
import type { RepoSyncErrorInfo } from './repo-api'
import { createGroupStore, GroupStoreError, type GroupBackend, type GroupStore, type GroupStoreListener } from './store'
import type { StorageAreaLike, StorageChange, StorageChangeEvent } from './sync-store'

export const REPO_KEY_PREFIX = 'ghp.grp.repo.'
export const LOCAL_PREFIX = `${REPO_KEY_PREFIX}local.`
export const BASE_KEY = `${REPO_KEY_PREFIX}base`
export const STATUS_KEY = `${REPO_KEY_PREFIX}status`
export const BACKUPS_KEY = `${REPO_KEY_PREFIX}backups`

export const localKey = (owner: string): string => `${LOCAL_PREFIX}${owner.toLowerCase()}`

/** 上次成功同步的远端版本 */
export interface RepoBase {
  readonly v: 1
  /** targetKey：换了仓库、分支或路径后旧基准不再适用 */
  readonly target: string
  readonly owners: OwnersMap
  /** 远端文件的 blob sha；文件不存在时为 null */
  readonly sha: string | null
  readonly etag: string | null
}

export interface RepoSyncStatus {
  /** 目标仓库（owner/name），未确定时为 null */
  readonly repo: string | null
  readonly lastSyncAt: number | null
  /** 与远端不同、待写入的帐户数 */
  readonly pending: number
  readonly error: RepoSyncErrorInfo | null
  readonly attempts: number
  readonly nextRetryAt: number | null
  /** 需要用户知道的事（合并冲突、远端文件被删后重建等） */
  readonly notice: string | null
  readonly noticeAt: number | null
  /** 没有令牌：只能读取 */
  readonly readOnly: boolean
}

export const EMPTY_STATUS: RepoSyncStatus = {
  repo: null,
  lastSyncAt: null,
  pending: 0,
  error: null,
  attempts: 0,
  nextRetryAt: null,
  notice: null,
  noticeAt: null,
  readOnly: false
}

export interface RepoBackup {
  readonly at: number
  readonly owner: string
  readonly state: OwnerGroups
  readonly reason: string
}

/** 从存储读回（不可信）的状态 */
export function readStatusValue(value: unknown): RepoSyncStatus {
  if (typeof value !== 'object' || value === null) return EMPTY_STATUS
  return { ...EMPTY_STATUS, ...(value as Partial<RepoSyncStatus>) }
}

export function readBackupsValue(value: unknown): RepoBackup[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (b): b is RepoBackup =>
      typeof b === 'object' && b !== null && typeof (b as RepoBackup).owner === 'string' && typeof (b as RepoBackup).at === 'number'
  )
}

/** 本地工作副本里的全部所有者（无效的项忽略） */
export function localOwnersIn(items: Record<string, unknown>): OwnersMap {
  const out: OwnersMap = {}
  for (const [key, value] of Object.entries(items)) {
    if (!key.startsWith(LOCAL_PREFIX)) continue
    const rebuilt = rebuildOwner(value)
    if (rebuilt.ok && (rebuilt.state.groups.length > 0 || Object.keys(rebuilt.state.assign).length > 0)) {
      out[key.slice(LOCAL_PREFIX.length)] = rebuilt.state
    }
  }
  return out
}

export async function readLocalOwners(local: StorageAreaLike): Promise<OwnersMap> {
  return localOwnersIn(await local.get(null))
}

/** 把本地工作副本整体换成 owners（多余的所有者删除） */
export async function replaceLocalOwners(local: StorageAreaLike, owners: OwnersMap): Promise<void> {
  const items = await local.get(null)
  const stale = Object.keys(items).filter(key => key.startsWith(LOCAL_PREFIX) && !(key.slice(LOCAL_PREFIX.length) in owners))
  const set: Record<string, unknown> = {}
  for (const [owner, state] of Object.entries(owners)) set[localKey(owner)] = state
  if (Object.keys(set).length > 0) await local.set(set)
  if (stale.length > 0) await local.remove(stale)
}

/** 页面一侧通知后台同步引擎（扩展里经消息，测试里直接调用引擎） */
export interface RepoSyncClient {
  /** 本地有改动：防抖后写入 */
  kick(): void
  /** 整体读取时顺便拉取远端（引擎自行限频） */
  pull(): void
  /** 删除全部（允许写入空数据） */
  clearAll(): Promise<number>
  /** 当前同步状态的提示（冲突等），页面据此提示用户；可省略 */
  watchNotice?(listener: (text: string) => void): () => void
}

export interface RepoStoreDeps {
  readonly local: StorageAreaLike
  readonly onChanged?: StorageChangeEvent
  readonly localAreaName?: string
  readonly client: RepoSyncClient
  readonly newId?: () => string
}

/** 配置仓库后端的读写原语（页面一侧） */
export function createRepoBackend(deps: RepoStoreDeps): GroupBackend {
  const { local, client } = deps
  const areaName = deps.localAreaName ?? 'local'

  async function readLocal(owner: string): Promise<OwnerGroups | null> {
    const key = localKey(owner)
    const value = (await local.get(key))[key]
    if (value === undefined) return null
    const rebuilt = rebuildOwner(value)
    return rebuilt.ok ? rebuilt.state : null
  }

  return {
    kind: 'config-repo',
    capabilities: { nesting: true, emptyGroups: true, transfer: true, remote: true },
    // 读改写（apply）只读本地副本；打开页面等整体读取（load）时另拉取远端，见 createRepoGroupStore
    async read(owner) {
      return (await readLocal(owner)) ?? { groups: [], assign: {} }
    },
    async peek(owner) {
      try {
        return await readLocal(owner)
      } catch {
        return null
      }
    },
    async write(owner, state) {
      try {
        if (state.groups.length === 0 && Object.keys(state.assign).length === 0) await local.remove(localKey(owner))
        else await local.set({ [localKey(owner)]: state })
      } catch (error) {
        throw new GroupStoreError('storage', `无法保存到本机缓存：${error instanceof Error ? error.message : String(error)}`)
      }
      client.kick()
    },
    readAll: () => readLocalOwners(local),
    clearAll: () => client.clearAll(),
    async usage() {
      const owners = await readLocalOwners(local)
      const states = Object.values(owners)
      return {
        owners: states.length,
        groups: states.reduce((n, s) => n + s.groups.length, 0),
        repositories: states.reduce((n, s) => n + Object.keys(s.assign).length, 0),
        bytes: new TextEncoder().encode(JSON.stringify(owners)).length
      }
    },
    subscribe(listener: GroupStoreListener) {
      const event = deps.onChanged
      if (!event) return () => undefined
      const callback = (changes: Record<string, StorageChange>, area: string): void => {
        if (area !== areaName) return
        const owners = Object.keys(changes)
          .filter(key => key.startsWith(LOCAL_PREFIX))
          .map(key => key.slice(LOCAL_PREFIX.length))
        if (owners.length > 0) listener([...new Set(owners)].sort())
      }
      event.addListener(callback)
      return () => event.removeListener(callback)
    }
  }
}

/** 配置仓库后端的 GroupStore */
export function createRepoGroupStore(deps: RepoStoreDeps): GroupStore {
  const inner = createGroupStore(createRepoBackend(deps), deps.newId ? { newId: deps.newId } : {})
  // 整体读取（打开分组页面、设置页）时顺便拉取远端：在 GitHub 上手改、其他设备的改动由此取回（引擎限频，结果经 subscribe 通知）
  const store: GroupStore = {
    ...inner,
    load(owner) {
      deps.client.pull()
      return inner.load(owner)
    }
  }
  const watch = deps.client.watchNotice
  return watch ? { ...store, watchNotice: listener => watch.call(deps.client, listener) } : store
}
