/**
 * GroupStore 的 chrome.storage.sync 后端：分组随浏览器账号同步（关闭同步时只存在本机）。
 * 按 sync-layout.ts 分块写入，遵守每项 8 KB 的配额；每个所有者另在 storage.local 存一份缓存：
 * 先显示用，同步区读取失败（如被策略禁用）时也能用。
 * 存储区以参数传入（StorageAreaLike），单元测试用内存实现，扩展里用 browser.storage
 */
import { rebuildOwner, type OwnerGroups } from './model'
import { createGroupStore, GroupStoreError, type GroupBackend, type GroupStore, type GroupStoreListener } from './store'
import {
  decodeOwner,
  encodeOwner,
  groupKeysIn,
  KEY_PREFIX,
  metaChunks,
  metaKey,
  ownerOfKey,
  ownersIn,
  staleChunkKeys,
  SYNC_TOTAL_BYTES,
  treeKey
} from './sync-layout'

/** chrome.storage 的一个存储区（只用到这几项；都返回 Promise，同 MV3 与 webextension-polyfill） */
export interface StorageAreaLike {
  get(keys: string | string[] | null): Promise<Record<string, unknown>>
  set(items: Record<string, unknown>): Promise<void>
  remove(keys: string | string[]): Promise<void>
  getBytesInUse?(keys: string | string[] | null): Promise<number>
}

export interface StorageChange {
  readonly oldValue?: unknown
  readonly newValue?: unknown
}

/** chrome.storage.onChanged */
export interface StorageChangeEvent {
  addListener(callback: (changes: Record<string, StorageChange>, areaName: string) => void): void
  removeListener(callback: (changes: Record<string, StorageChange>, areaName: string) => void): void
}

export interface SyncStoreDeps {
  readonly sync: StorageAreaLike
  readonly local: StorageAreaLike
  readonly onChanged?: StorageChangeEvent
  /** 同步区名（onChanged 的 areaName） */
  readonly syncAreaName?: string
  readonly newId?: () => string
}

/** 本地缓存的键 */
export const cacheKey = (owner: string): string => `${KEY_PREFIX}cache.${owner.toLowerCase()}`

/** 把 Chrome 的配额、频率错误换成用户能处理的说明 */
export function toStoreError(error: unknown): GroupStoreError {
  if (error instanceof GroupStoreError) return error
  const message = error instanceof Error ? error.message : String(error)
  if (/MAX_WRITE_OPERATIONS/i.test(message)) return new GroupStoreError('rate_limited', '短时间内修改过多，请一分钟后再试。')
  if (/QUOTA/i.test(message)) {
    return new GroupStoreError('quota', '同步存储空间已满。请先在设置页导出分组，再删除不再需要的分组。')
  }
  return new GroupStoreError('storage', message)
}

/** chrome.storage.sync 后端的读写原语 */
export function createSyncBackend(deps: SyncStoreDeps): GroupBackend {
  const { sync, local } = deps
  const areaName = deps.syncAreaName ?? 'sync'

  async function readCache(owner: string): Promise<OwnerGroups | null> {
    try {
      const key = cacheKey(owner)
      const value = (await local.get(key))[key]
      if (value === undefined) return null
      const rebuilt = rebuildOwner(value)
      return rebuilt.ok ? rebuilt.state : null
    } catch {
      return null
    }
  }

  async function writeCache(owner: string, state: OwnerGroups): Promise<void> {
    try {
      await local.set({ [cacheKey(owner)]: state })
    } catch {
      // 缓存写不进不影响同步区的数据
    }
  }

  return {
    kind: 'chrome-sync',
    capabilities: { nesting: true, emptyGroups: true, transfer: true, remote: false },
    async read(owner) {
      let snapshot: Record<string, unknown>
      try {
        snapshot = await sync.get(null)
      } catch {
        return (await readCache(owner)) ?? { groups: [], assign: {} }
      }
      const state = decodeOwner(owner, snapshot)
      await writeCache(owner, state)
      return state
    },
    peek: readCache,
    async write(owner, state) {
      try {
        const snapshot = await sync.get(null)
        const before = metaChunks(owner, snapshot)
        const hadTree = treeKey(owner) in snapshot
        if (state.groups.length === 0 && Object.keys(state.assign).length === 0) {
          const keys = [metaKey(owner), ...staleChunkKeys(owner, before, 0), ...(hadTree ? [treeKey(owner)] : [])].filter(
            key => key in snapshot
          )
          if (keys.length > 0) await sync.remove(keys)
        } else {
          const encoded = encodeOwner(owner, state)
          if (!encoded.ok) throw new GroupStoreError('quota', encoded.error)
          // 元数据与分块、嵌套一次写入；Chrome 限制每分钟写入次数，只删确实存在的旧键
          await sync.set(encoded.items)
          const stale = [
            ...staleChunkKeys(owner, before, encoded.chunks),
            ...(hadTree && !(treeKey(owner) in encoded.items) ? [treeKey(owner)] : [])
          ]
          if (stale.length > 0) await sync.remove(stale)
        }
      } catch (error) {
        throw toStoreError(error)
      }
      await writeCache(owner, state)
    },
    async readAll() {
      const items = await sync.get(null)
      return Object.fromEntries(ownersIn(items).map(owner => [owner, decodeOwner(owner, items)]))
    },
    async clearAll() {
      const items = await sync.get(null)
      const owners = ownersIn(items)
      const keys = groupKeysIn(items)
      if (keys.length > 0) await sync.remove(keys)
      const cached = Object.keys(await local.get(null)).filter(key => key.startsWith(`${KEY_PREFIX}cache.`))
      if (cached.length > 0) await local.remove(cached)
      return owners.length
    },
    async usage() {
      const items = await sync.get(null)
      const owners = ownersIn(items)
      const states = owners.map(owner => decodeOwner(owner, items))
      const keys = groupKeysIn(items)
      const bytes = sync.getBytesInUse && keys.length > 0 ? await sync.getBytesInUse(keys) : 0
      return {
        owners: owners.length,
        groups: states.reduce((n, s) => n + s.groups.length, 0),
        repositories: states.reduce((n, s) => n + Object.keys(s.assign).length, 0),
        bytes,
        quotaBytes: SYNC_TOTAL_BYTES
      }
    },
    subscribe(listener: GroupStoreListener) {
      const event = deps.onChanged
      if (!event) return () => undefined
      const callback = (changes: Record<string, StorageChange>, area: string): void => {
        if (area !== areaName) return
        const owners = new Set<string>()
        for (const key of Object.keys(changes)) {
          const owner = ownerOfKey(key)
          if (owner !== undefined) owners.add(owner)
        }
        if (owners.size > 0) listener([...owners].sort())
      }
      event.addListener(callback)
      return () => event.removeListener(callback)
    }
  }
}

/** chrome.storage.sync 后端的 GroupStore */
export function createSyncGroupStore(deps: SyncStoreDeps): GroupStore {
  return createGroupStore(createSyncBackend(deps), deps.newId ? { newId: deps.newId } : {})
}
