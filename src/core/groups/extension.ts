/**
 * 在扩展里创建 GroupStore（设置页、内容脚本共用）：按设置（sync:groupsStorage）在两个后端之间切换——
 * - chrome-sync：chrome.storage.sync，storage.local 作缓存；
 * - config-repo：配置仓库，storage.local 作本地副本与待写队列，网络请求由后台的同步引擎发出（经 ghp:groups-repo 消息）
 */
import { browser } from 'wxt/browser'
import { getGroupsStorage, watchGroupsStorage } from './config'
import type { RepoRequest } from './messages'
import type { RepoSyncErrorInfo } from './repo-api'
import { createRepoGroupStore, readStatusValue, STATUS_KEY, type RepoSyncClient } from './repo-store'
import type { GroupStore } from './store'
import { createSwitchingStore } from './switch-store'
import { createSyncGroupStore, type StorageAreaLike, type StorageChange, type StorageChangeEvent } from './sync-store'

export type RepoResponse<T> = { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: RepoSyncErrorInfo }

/** 发给后台同步引擎；后台没有应答时为错误 */
export async function sendRepoRequest<T>(request: RepoRequest): Promise<RepoResponse<T>> {
  try {
    const response = (await browser.runtime.sendMessage(request)) as RepoResponse<T> | undefined
    if (response && typeof response === 'object' && 'ok' in response) return response
  } catch {
    // 后台未就绪
  }
  return { ok: false, error: { kind: 'other', message: '扩展后台没有应答，请稍后重试或重新加载扩展。' } }
}

const events = (): StorageChangeEvent => browser.storage.onChanged as unknown as StorageChangeEvent

/** 页面一侧的同步客户端：经消息通知后台；冲突提示从 storage.local 的同步状态读 */
export const repoClient: RepoSyncClient = {
  kick: () => void sendRepoRequest({ type: 'ghp:groups-repo', action: 'kick' }),
  pull: () => void sendRepoRequest({ type: 'ghp:groups-repo', action: 'pull' }),
  async clearAll() {
    const result = await sendRepoRequest<number>({ type: 'ghp:groups-repo', action: 'clear' })
    if (!result.ok) throw new Error(result.error.message)
    return result.data
  },
  watchNotice(listener) {
    const callback = (changes: Record<string, StorageChange>, area: string): void => {
      const change = changes[STATUS_KEY]
      if (area !== 'local' || !change) return
      const next = readStatusValue(change.newValue)
      const prev = readStatusValue(change.oldValue)
      if (next.notice && next.noticeAt !== prev.noticeAt) listener(next.notice)
    }
    events().addListener(callback)
    return () => events().removeListener(callback)
  }
}

let syncStore: GroupStore | undefined
let repoStore: GroupStore | undefined
let shared: GroupStore | undefined

export function getSyncGroupStore(): GroupStore {
  syncStore ??= createSyncGroupStore({
    sync: browser.storage.sync as unknown as StorageAreaLike,
    local: browser.storage.local as unknown as StorageAreaLike,
    onChanged: events()
  })
  return syncStore
}

export function getRepoGroupStore(): GroupStore {
  repoStore ??= createRepoGroupStore({
    local: browser.storage.local as unknown as StorageAreaLike,
    onChanged: events(),
    client: repoClient
  })
  return repoStore
}

/** 当前设置选中的后端 */
export function getGroupStore(): GroupStore {
  shared ??= createSwitchingStore({
    stores: { 'chrome-sync': getSyncGroupStore(), 'config-repo': getRepoGroupStore() },
    current: async () => (await getGroupsStorage()).backend,
    watch: callback => watchGroupsStorage(config => callback(config.backend))
  })
  return shared
}
