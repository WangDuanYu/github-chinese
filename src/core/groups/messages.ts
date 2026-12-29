/**
 * 分组功能的内容脚本 → 后台消息。类型以 ghp:groups- 开头，与原有消息（gcn:）分开：
 * 原有的后台监听不认识这些类型，直接忽略（见 shared/messages 的 isBackgroundMessage）
 */
import type { PageKind, RepoError, RepoList } from './repos'

export type GroupsRequest =
  /** 读取存储库列表；force 时不用缓存 */
  | { readonly type: 'ghp:groups-repos'; readonly owner: string; readonly kind: PageKind; readonly force?: boolean }
  /** 打开设置页的分组标签 */
  | { readonly type: 'ghp:groups-options'; readonly target?: 'sort' }

export type GroupsResponse<T> = { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: RepoError }

export type ReposResponse = GroupsResponse<RepoList>

const OWNER = /^[A-Za-z0-9_.-]{1,100}$/

export function isGroupsRequest(value: unknown): value is GroupsRequest {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  if (v.type === 'ghp:groups-options') return v.target === undefined || v.target === 'sort'
  return (
    v.type === 'ghp:groups-repos' &&
    typeof v.owner === 'string' &&
    OWNER.test(v.owner) &&
    (v.kind === 'user' || v.kind === 'org') &&
    (v.force === undefined || typeof v.force === 'boolean')
  )
}

export function isReposResponse(value: unknown): value is ReposResponse {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  if (v.ok === true) {
    const d = v.data as Record<string, unknown> | undefined
    return typeof d === 'object' && d !== null && Array.isArray(d.repos) && typeof d.fetchedAt === 'number'
  }
  return v.ok === false && typeof v.error === 'object' && v.error !== null
}

// ---- 阶段 2：配置仓库同步（页面 → 后台的同步引擎） ----

export type RepoAction = 'kick' | 'pull' | 'sync' | 'status' | 'clear' | 'probe' | 'adopt' | 'token-read' | 'token-write' | 'token-delete'

/** 内容脚本只能发这几种（通知改动、顺便拉取、读状态）；其余只接受扩展自己的页面（设置页） */
export const PAGE_REPO_ACTIONS: ReadonlySet<RepoAction> = new Set(['kick', 'pull', 'status'])

export interface RepoSettingsPayload {
  readonly repo: string
  readonly path: string
  readonly branch: string
}

export type RepoRequest =
  | { readonly type: 'ghp:groups-repo'; readonly action: 'kick' | 'pull' | 'sync' | 'status' | 'clear' }
  | { readonly type: 'ghp:groups-repo'; readonly action: 'probe'; readonly settings: RepoSettingsPayload }
  | {
      readonly type: 'ghp:groups-repo'
      readonly action: 'adopt'
      readonly settings: RepoSettingsPayload
      /** 导出格式的文件（后台按导入规则校验） */
      readonly data: unknown
      readonly mode: 'merge' | 'overwrite'
    }
  /** 加密令牌文件（token.enc.json）：只接受设置页；口令不经过消息，设置页自己加密、解密 */
  | { readonly type: 'ghp:groups-repo'; readonly action: 'token-read' | 'token-delete'; readonly settings: RepoSettingsPayload }
  | {
      readonly type: 'ghp:groups-repo'
      readonly action: 'token-write'
      readonly settings: RepoSettingsPayload
      /** 加密后的文件内容（后台再校验一次格式） */
      readonly text: string
    }

const isSettings = (v: unknown): v is RepoSettingsPayload => {
  if (typeof v !== 'object' || v === null) return false
  const s = v as Record<string, unknown>
  return typeof s.repo === 'string' && typeof s.path === 'string' && typeof s.branch === 'string'
}

export function isRepoRequest(value: unknown): value is RepoRequest {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  if (v.type !== 'ghp:groups-repo') return false
  switch (v.action) {
    case 'kick':
    case 'pull':
    case 'sync':
    case 'status':
    case 'clear':
      return true
    case 'probe':
    case 'token-read':
    case 'token-delete':
      return isSettings(v.settings)
    case 'token-write':
      return isSettings(v.settings) && typeof v.text === 'string' && v.text.length <= 16384
    case 'adopt':
      return isSettings(v.settings) && (v.mode === 'merge' || v.mode === 'overwrite') && typeof v.data === 'object' && v.data !== null
    default:
      return false
  }
}
