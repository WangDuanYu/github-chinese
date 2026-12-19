/**
 * 一个所有者的分组在 chrome.storage.sync 中的布局（纯函数）。
 * Chrome 限制每项（键 + JSON 值）8192 字节、合计 102400 字节：元数据项存分组列表，存储库归属按需切成多个分块项，
 * 嵌套关系另存一项。移植自 hash7ff/github-repository-groups（MIT）的 src/core/syncLayout.ts，键前缀改为 ghp.grp.*
 */
import { emptyOwnerGroups, isAssignKey, isGroupId, normalizeGroups, type GroupDef, type OwnerGroups } from './model'

export const SYNC_ITEM_BYTES = 8192
export const SYNC_TOTAL_BYTES = 102_400
/** 低于 Chrome 每项上限留出的余量：两边字节数计算略有出入时也不会写入失败 */
const HEADROOM = 256
export const MAX_CHUNKS = 64

/** 本扩展的分组键都以此开头（与设置的 settings 键、其他数据区分） */
export const KEY_PREFIX = 'ghp.grp.'
const META_PREFIX = `${KEY_PREFIX}meta.`
const CHUNK_PREFIX = `${KEY_PREFIX}assign.`
const TREE_PREFIX = `${KEY_PREFIX}tree.`

export const metaKey = (owner: string): string => `${META_PREFIX}${owner.toLowerCase()}`
export const treeKey = (owner: string): string => `${TREE_PREFIX}${owner.toLowerCase()}`
export const chunkKey = (owner: string, index: number): string => `${CHUNK_PREFIX}${owner.toLowerCase()}.${index}`

export interface SyncMeta {
  v: 1
  groups: { id: string; name: string }[]
  chunks: number
}

/** 分组 ID → 上级分组 ID（只记嵌套的分组） */
export interface SyncTree {
  v: 1
  parents: Record<string, string>
}

const encoder = new TextEncoder()
const bytes = (s: string): number => encoder.encode(s).length
export const itemBytes = (key: string, value: unknown): number => bytes(key) + bytes(JSON.stringify(value))

export type Encoded = { ok: true; items: Record<string, unknown>; chunks: number; bytes: number } | { ok: false; error: string }

/** 把一个所有者的分组编码成要写入的项；limit 为每项上限（测试可改小） */
export function encodeOwner(owner: string, state: OwnerGroups, limit: number = SYNC_ITEM_BYTES - HEADROOM): Encoded {
  const chunks: Record<string, string>[] = []
  let current: Record<string, string> = {}
  let used = 0
  const keyCost = bytes(chunkKey(owner, MAX_CHUNKS))
  for (const [repo, group] of Object.entries(state.assign).sort(([a], [b]) => a.localeCompare(b))) {
    const entry = bytes(JSON.stringify(repo)) + bytes(JSON.stringify(group)) + 2
    if (Object.keys(current).length > 0 && keyCost + 2 + used + entry > limit) {
      chunks.push(current)
      current = {}
      used = 0
    }
    current[repo] = group
    used += entry
  }
  if (Object.keys(current).length > 0) chunks.push(current)
  if (chunks.length > MAX_CHUNKS) return { ok: false, error: '已分组的存储库过多，同步存储放不下。' }

  const items: Record<string, unknown> = {}
  chunks.forEach((c, i) => (items[chunkKey(owner, i)] = c))
  const meta: SyncMeta = { v: 1, groups: state.groups.map(g => ({ id: g.id, name: g.name })), chunks: chunks.length }
  if (itemBytes(metaKey(owner), meta) > limit) return { ok: false, error: '分组过多或分组名过长，同步存储放不下。' }
  items[metaKey(owner)] = meta
  const parents: Record<string, string> = {}
  for (const g of state.groups) if (g.parent !== undefined) parents[g.id] = g.parent
  if (Object.keys(parents).length > 0) {
    const tree: SyncTree = { v: 1, parents }
    if (itemBytes(treeKey(owner), tree) > limit) return { ok: false, error: '嵌套的分组过多，同步存储放不下。' }
    items[treeKey(owner)] = tree
  }
  const total = Object.entries(items).reduce((n, [k, v]) => n + itemBytes(k, v), 0)
  return { ok: true, items, chunks: chunks.length, bytes: total }
}

function isTree(v: unknown): v is SyncTree {
  if (typeof v !== 'object' || v === null) return false
  const t = v as Record<string, unknown>
  return t.v === 1 && typeof t.parents === 'object' && t.parents !== null
}

function isMeta(v: unknown): v is SyncMeta {
  if (typeof v !== 'object' || v === null) return false
  const m = v as Record<string, unknown>
  return m.v === 1 && Array.isArray(m.groups) && typeof m.chunks === 'number'
}

/**
 * 从 chrome.storage.sync 的快照读回一个所有者的分组。容忍不完整或过时的数据（另一台设备可能还在同步）：
 * 超出元数据分块数的分块忽略，归属到未知分组的忽略
 */
export function decodeOwner(owner: string, items: Record<string, unknown>): OwnerGroups {
  const meta = items[metaKey(owner)]
  if (!isMeta(meta)) return emptyOwnerGroups()
  const tree = items[treeKey(owner)]
  const parents = isTree(tree) ? tree.parents : {}
  const flat: GroupDef[] = []
  for (const g of meta.groups) {
    const r = (g ?? {}) as Record<string, unknown>
    const { id, name } = r
    if (!isGroupId(id) || typeof name !== 'string' || flat.some(x => x.id === id)) continue
    const parent = parents[id]
    flat.push(isGroupId(parent) ? { id, name, parent } : { id, name })
  }
  const groups = normalizeGroups(flat)
  const known = new Set(groups.map(g => g.id))
  const assign: Record<string, string> = {}
  for (let i = 0; i < Math.min(meta.chunks, MAX_CHUNKS); i++) {
    const chunk = items[chunkKey(owner, i)]
    if (typeof chunk !== 'object' || chunk === null) continue
    for (const [repo, group] of Object.entries(chunk as Record<string, unknown>)) {
      if (isAssignKey(repo) && typeof group === 'string' && known.has(group)) assign[repo] = group
    }
  }
  return { groups, assign }
}

/** 所有者的分块从 before 个减到 after 个时多出的分块键 */
export function staleChunkKeys(owner: string, before: number, after: number): string[] {
  const keys: string[] = []
  for (let i = after; i < Math.min(before, MAX_CHUNKS); i++) keys.push(chunkKey(owner, i))
  return keys
}

/** 快照中属于分组布局的全部键 */
export function groupKeysIn(items: Record<string, unknown>): string[] {
  return Object.keys(items).filter(k => k.startsWith(KEY_PREFIX))
}

/** 快照中有分组的所有者（小写） */
export function ownersIn(items: Record<string, unknown>): string[] {
  return Object.keys(items)
    .filter(k => k.startsWith(META_PREFIX))
    .map(k => k.slice(META_PREFIX.length))
    .sort()
}

export function metaChunks(owner: string, items: Record<string, unknown>): number {
  const meta = items[metaKey(owner)]
  return isMeta(meta) ? meta.chunks : 0
}

/** 键属于哪个所有者（变更通知用）；不是分组键时为 undefined */
export function ownerOfKey(key: string): string | undefined {
  for (const prefix of [META_PREFIX, TREE_PREFIX]) if (key.startsWith(prefix)) return key.slice(prefix.length)
  if (key.startsWith(CHUNK_PREFIX)) {
    const rest = key.slice(CHUNK_PREFIX.length)
    const dot = rest.lastIndexOf('.')
    return dot > 0 ? rest.slice(0, dot) : undefined
  }
  return undefined
}
