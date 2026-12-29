/**
 * 配置仓库后端的三方合并（纯函数）：以上次成功同步的远端版本（base）为基准，合并本地（local）与远端（remote）的改动。
 *
 * - 按所有者、再按条目合并：分组按 ID（名称、上级两项分别合并），归属按存储库 ID；
 * - 一边没改的条目取另一边；两边改成一样的照收；两边改得不同（含一边删除、另一边修改）即为冲突；
 * - 合并结果还须满足模型规则（rebuildOwner 重建后不变：上级存在、归属的分组存在、同级不重名、不超过 3 层），否则也算冲突；
 * - 有冲突的所有者整体以远端为准，调用方保留本地版本作备份并提示用户。
 */
import { emptyOwnerGroups, rebuildOwner, sameGroups, type GroupDef, type OwnerGroups } from './model'

export type OwnersMap = Record<string, OwnerGroups>

export interface MergeResult {
  /** 合并后的全部所有者（不含空的） */
  readonly owners: OwnersMap
  /** 有冲突、以远端为准的所有者（小写，已排序） */
  readonly conflicts: string[]
}

const isEmpty = (s: OwnerGroups | undefined): boolean => !s || (s.groups.length === 0 && Object.keys(s.assign).length === 0)

/** 两组所有者是否相同（空的所有者视同不存在） */
export function sameOwners(a: OwnersMap, b: OwnersMap): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const key of keys) {
    const x = a[key] ?? emptyOwnerGroups()
    const y = b[key] ?? emptyOwnerGroups()
    if (!sameGroups(x, y)) return false
  }
  return true
}

/** 与 base 不同的所有者（待写入的数量） */
export function changedOwners(base: OwnersMap, local: OwnersMap): string[] {
  const keys = new Set([...Object.keys(base), ...Object.keys(local)])
  return [...keys].filter(key => !sameGroups(base[key] ?? emptyOwnerGroups(), local[key] ?? emptyOwnerGroups())).sort()
}

/** 去掉空的所有者 */
export function compactOwners(owners: OwnersMap): OwnersMap {
  const out: OwnersMap = {}
  for (const key of Object.keys(owners).sort()) {
    const state = owners[key]
    if (state && !isEmpty(state)) out[key] = state
  }
  return out
}

// 同级顺序保存在原有 groups 数组里。不同上级可独立调整，同一级两端改成不同顺序时交给冲突备份处理。
function mergeOrder(groups: GroupDef[], base: OwnerGroups, local: OwnerGroups, remote: OwnerGroups): boolean {
  for (const parent of new Set(groups.map(g => g.parent))) {
    const siblings = groups.filter(g => g.parent === parent)
    if (siblings.length < 2) continue
    const byId = new Map(siblings.map(g => [g.id, g]))
    const order = (s: OwnerGroups) => s.groups.filter(g => g.parent === parent && byId.has(g.id)).map(g => g.id)
    const b = order(base)
    const l = order(local)
    const r = order(remote)
    const common = new Set(b.filter(id => l.includes(id) && r.includes(id)))
    const shared = (ids: string[]) => ids.filter(id => common.has(id)).join(',')
    const before = shared(b)
    const left = shared(l)
    const right = shared(r)
    if (left !== before && right !== before && left !== right) return false
    // 以本次改了共有顺序的一侧为基准（都没改取远端），另一侧新加的分组按它前面最近的共有分组插回原位置
    const localChanged = left !== before
    const basis = localChanged ? l : r
    const other = localChanged ? r : l
    const ids = [...basis]
    // 倒序插入：同一锚点下有多个新分组时，前后次序不倒
    for (const id of [...other].reverse()) {
      if (common.has(id) || ids.includes(id)) continue
      const anchor = other.slice(0, other.indexOf(id)).reverse().find(x => common.has(x))
      ids.splice(anchor === undefined ? 0 : ids.indexOf(anchor) + 1, 0, id)
    }
    const sorted = ids.map(id => byId.get(id)!)
    let index = 0
    for (const [i, group] of groups.entries()) if (group.parent === parent) groups[i] = sorted[index++]!
  }
  return true
}

const CONFLICT = Symbol('conflict')
type Merged<T> = T | undefined | typeof CONFLICT

function merge3<T>(
  base: T | undefined,
  local: T | undefined,
  remote: T | undefined,
  eq: (a: T | undefined, b: T | undefined) => boolean
): Merged<T> {
  if (eq(local, base)) return remote
  if (eq(remote, base)) return local
  if (eq(local, remote)) return local
  return CONFLICT
}

const eqPrim = <T>(a: T | undefined, b: T | undefined): boolean => a === b

interface Def {
  readonly name: string
  readonly parent: string | null
}

const eqDef = (a: Def | undefined, b: Def | undefined): boolean =>
  a === undefined || b === undefined ? a === b : a.name === b.name && a.parent === b.parent

const defsOf = (s: OwnerGroups): Map<string, Def> => new Map(s.groups.map(g => [g.id, { name: g.name, parent: g.parent ?? null }]))

function mergeDef(base: Def | undefined, local: Def | undefined, remote: Def | undefined): Merged<Def> {
  // 三边都在而各改了不同的字段（如一边改名、一边移动）：分字段合并
  if (base && local && remote) {
    const name = merge3(base.name, local.name, remote.name, eqPrim)
    const parent = merge3<string | null>(base.parent, local.parent, remote.parent, eqPrim)
    if (name === CONFLICT || parent === CONFLICT || name === undefined || parent === undefined) return CONFLICT
    return { name, parent }
  }
  return merge3(base, local, remote, eqDef)
}

/** 一个所有者的三方合并；冲突时为 null */
export function mergeOwner(base: OwnerGroups, local: OwnerGroups, remote: OwnerGroups): OwnerGroups | null {
  if (sameGroups(local, base)) return remote
  if (sameGroups(remote, base)) return local
  if (sameGroups(local, remote)) return local

  const b = defsOf(base)
  const l = defsOf(local)
  const r = defsOf(remote)
  // 先合并分组定义，再按每个上级分别合并顺序。
  const ids = [...new Set([...remote.groups.map(g => g.id), ...local.groups.map(g => g.id), ...base.groups.map(g => g.id)])]
  const groups: GroupDef[] = []
  for (const id of ids) {
    const merged = mergeDef(b.get(id), l.get(id), r.get(id))
    if (merged === CONFLICT) return null
    if (merged === undefined) continue
    groups.push(merged.parent === null ? { id, name: merged.name } : { id, name: merged.name, parent: merged.parent })
  }

  if (!mergeOrder(groups, base, local, remote)) return null
  const assign: Record<string, string> = {}
  const repos = new Set([...Object.keys(base.assign), ...Object.keys(local.assign), ...Object.keys(remote.assign)])
  for (const repo of [...repos].sort((x, y) => Number(x) - Number(y))) {
    const merged = merge3(base.assign[repo], local.assign[repo], remote.assign[repo], eqPrim)
    if (merged === CONFLICT) return null
    if (merged !== undefined) assign[repo] = merged
  }

  const candidate: OwnerGroups = { groups, assign }
  // 合并结果须原样满足模型规则：重建后有任何变化（丢了归属、改了名、改了层级）都算冲突，不悄悄丢数据
  const rebuilt = rebuildOwner(candidate)
  if (!rebuilt.ok || !sameGroups(rebuilt.state, candidate)) return null
  return rebuilt.state
}

/** 全部所有者的三方合并。base 为 null（从未同步过）时按空处理 */
export function mergeOwners(base: OwnersMap | null, local: OwnersMap, remote: OwnersMap): MergeResult {
  const owners: OwnersMap = {}
  const conflicts: string[] = []
  const keys = new Set([...Object.keys(base ?? {}), ...Object.keys(local), ...Object.keys(remote)])
  for (const key of [...keys].sort()) {
    const b = base?.[key] ?? emptyOwnerGroups()
    const l = local[key] ?? emptyOwnerGroups()
    const r = remote[key] ?? emptyOwnerGroups()
    const merged = mergeOwner(b, l, r)
    if (merged === null) {
      conflicts.push(key)
      if (!isEmpty(r)) owners[key] = r
    } else if (!isEmpty(merged)) {
      owners[key] = merged
    }
  }
  return { owners, conflicts }
}
