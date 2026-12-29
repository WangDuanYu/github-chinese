/**
 * 存储库分组：数据模型与全部变更规则（纯函数，不碰 chrome.* 与 DOM，均有单元测试）。
 * 移植自 hash7ff/github-repository-groups（MIT）的 src/core/groupState.ts，提示文字改为中文。
 *
 * - 每个所有者（用户或组织）一份分组；分组按 GitHub 存储库的数字 ID 归属，改名、转移不影响。
 *   新版仓库页（/repos）上读不到数字 ID 的存储库（他人或组织的）按小写全名「owner/name」归属（见 tree.ts 的 repoKeys）。
 * - 最多嵌套 MAX_DEPTH 层；名称只需在同级中唯一（不区分大小写）。
 * - 所有变更都表示为按序执行的操作（GroupOp），全部成功才生效。
 */

export const GROUP_NAME_MAX = 50
export const GROUPS_MAX = 100
/** 最多嵌套层数：顶层分组为第 1 层 */
export const MAX_DEPTH = 3
/** 「未分组」区域的显示名；也是保留名，不能用作分组名 */
export const UNGROUPED_NAME = '未分组'
/** 保留名（不区分大小写）：中文显示名，与原扩展的英文名（便于互相导入） */
const RESERVED_NAMES: readonly string[] = [UNGROUPED_NAME, 'ungrouped']
/** 一次变更最多的操作数、一次归入最多的存储库数 */
export const OPS_MAX = 50
export const REPO_IDS_MAX = 5000
/** 一份分组最多的归属条数（导入文件、撤销时传回的状态） */
export const ASSIGN_MAX = 20_000

/** parent 为所在的上级分组 ID；顶层分组没有 */
export interface GroupDef {
  id: string
  name: string
  parent?: string
}

/** 一个所有者的分组。assign：存储库 ID（十进制字符串）或小写全名（owner/name）→ 分组 ID */
export interface OwnerGroups {
  groups: GroupDef[]
  assign: Record<string, string>
}

export const emptyOwnerGroups = (): OwnerGroups => ({ groups: [], assign: {} })

// ---- 嵌套 ----

/** parent 下的直接子分组（null 为顶层）。名称只需在这些分组中唯一 */
export const childrenOf = (groups: readonly GroupDef[], parent: string | null): GroupDef[] =>
  groups.filter(g => (g.parent ?? null) === parent)

/**
 * 分组及其各级上级，最外层在前。遇到环或不存在的上级即停止，读取存储中的数据也安全；没有该分组时为空
 */
export function pathTo(groups: readonly GroupDef[], id: string): GroupDef[] {
  const path: GroupDef[] = []
  const seen = new Set<string>()
  let g = groups.find(x => x.id === id)
  while (g && !seen.has(g.id)) {
    seen.add(g.id)
    path.unshift(g)
    const parent: string | undefined = g.parent
    g = parent === undefined ? undefined : groups.find(x => x.id === parent)
  }
  return path
}

/** 顶层分组为 1 */
export const depthOf = (groups: readonly GroupDef[], id: string): number => pathTo(groups, id).length

/** 以 id 为根的子树层数：没有子分组时为 1 */
export function heightOf(groups: readonly GroupDef[], id: string, seen: Set<string> = new Set()): number {
  if (seen.has(id)) return 0
  seen.add(id)
  return 1 + Math.max(0, ...childrenOf(groups, id).map(c => heightOf(groups, c.id, seen)))
}

/** id 是 ancestor 本身或在其中某层 */
export const isWithin = (groups: readonly GroupDef[], id: string, ancestor: string): boolean =>
  pathTo(groups, id).some(g => g.id === ancestor)

/**
 * 规范化从存储、文件读回的分组：去掉不存在的上级；成环或超过 MAX_DEPTH 层的分组改为顶层；
 * 由此在同级出现重名时追加「(2)」。结果总满足 applyOps 的规则；上级排在下级之前
 */
export function normalizeGroups(raw: readonly GroupDef[]): GroupDef[] {
  const byId = new Map(raw.map(g => [g.id, g]))
  const out: GroupDef[] = []
  const placed = new Map<string, number>()
  const pending = raw.map(g => (g.parent !== undefined && byId.has(g.parent) && g.parent !== g.id ? { ...g } : { id: g.id, name: g.name }))
  const place = (g: GroupDef, depth: number): void => {
    placed.set(g.id, depth)
    out.push({ ...g, name: uniqueName(g.name, childrenOf(out, g.parent ?? null)) })
  }
  for (let depth = 1; depth <= MAX_DEPTH; depth++) {
    for (const g of pending) {
      if (placed.has(g.id)) continue
      const parentDepth = g.parent === undefined ? 0 : placed.get(g.parent)
      if (parentDepth === depth - 1) place(g, depth)
    }
  }
  for (const g of pending) if (!placed.has(g.id)) place({ id: g.id, name: g.name }, 1)
  return out
}

/** 分组不能移到 parent（null 为顶层）的原因；可以移动时为 null */
export type MoveProblem = 'current' | 'self' | 'inside' | 'too-deep' | 'name-taken'

export function moveGroupProblem(groups: readonly GroupDef[], id: string, parent: string | null): MoveProblem | null {
  const group = groups.find(g => g.id === id)
  if (!group) return null
  if ((group.parent ?? null) === parent) return 'current'
  if (parent !== null && parent === id) return 'self'
  if (parent !== null && isWithin(groups, parent, id)) return 'inside'
  if (parent !== null && depthOf(groups, parent) + heightOf(groups, id) > MAX_DEPTH) return 'too-deep'
  const clash = checkGroupName(group.name, childrenOf(groups, parent), id)
  return clash.ok && clash.existing ? 'name-taken' : null
}

/** name，或 name (2)、name (3)…：第一个同级中没人用的（不区分大小写） */
export function uniqueName(name: string, siblings: readonly GroupDef[]): string {
  const taken = new Set(siblings.map(g => g.name.toLowerCase()))
  if (!taken.has(name.toLowerCase())) return name
  for (let n = 2; ; n++) {
    const suffix = ` (${n})`
    const candidate =
      [...name]
        .slice(0, GROUP_NAME_MAX - suffix.length)
        .join('')
        .trimEnd() + suffix
    if (!taken.has(candidate.toLowerCase())) return candidate
  }
}

/**
 * 变更操作，按序执行。存储库按 ID 指定。parent 为 null（或缺省）表示顶层。
 * merge：id 中的一切（存储库与子分组）并入 into，然后删除 id
 */
export type GroupOp =
  | { op: 'create'; id: string; name: string; parent?: string | null }
  | { op: 'rename'; id: string; name: string }
  | { op: 'move'; id: string; parent: string | null }
  | { op: 'reorder'; id: string; target: string; side: 'before' | 'after' }
  | { op: 'merge'; id: string; into: string }
  | { op: 'delete'; id: string }
  /** repoIds：数字存储库 ID，或小写全名「owner/name」（新版仓库页上没有数字 ID 的存储库） */
  | { op: 'assign'; repoIds: RepoKey[]; groupId: string | null }

/** 存储库在 assign 中的标识：数字 ID 或小写全名 */
export type RepoKey = number | string

const GROUP_ID = /^[a-z0-9]{8,16}$/
export const isGroupId = (v: unknown): v is string => typeof v === 'string' && GROUP_ID.test(v)
export const isRepoId = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0
/** 小写全名「owner/name」：GitHub 的帐户名与存储库名只含字母、数字、-、_、. */
const FULL_NAME_KEY = /^[a-z0-9_.-]{1,100}\/[a-z0-9_.-]{1,100}$/
export const isFullNameKey = (v: unknown): v is string =>
  typeof v === 'string' && FULL_NAME_KEY.test(v) && !v.endsWith('/.') && !v.endsWith('/..')
/** 数字存储库 ID 或小写全名 */
export const isRepoKey = (v: unknown): v is RepoKey => isRepoId(v) || isFullNameKey(v)
/** assign 中的键（字符串）是否有效：十进制数字 ID 或小写全名 */
export const isAssignKey = (key: string): boolean => (/^\d+$/.test(key) && isRepoId(Number(key))) || isFullNameKey(key)

/** 随机的短分组 ID。random 须返回均匀分布的 32 位无符号整数 */
export function newGroupId(random: () => number = () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0): string {
  return (random().toString(36) + random().toString(36)).padEnd(12, '0').slice(0, 12)
}

/** 控制字符（C0 与 DEL） */
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g

/** 去掉首尾空白与控制字符，合并中间的连续空白 */
export function cleanName(raw: string): string {
  return raw.replace(CONTROL_CHARS, '').replace(/\s+/g, ' ').trim()
}

export type NameCheck = { ok: true; name: string; existing: GroupDef | null } | { ok: false; error: string }

/**
 * 校验分组名（siblings 为同级分组，见 childrenOf）。与同级重名（不区分大小写）时不报错而给出 existing，
 * 调用方可据此提供「合并」（重命名时）。selfId 为正在重命名的分组
 */
export function checkGroupName(raw: string, siblings: readonly GroupDef[], selfId: string | null = null): NameCheck {
  const name = cleanName(raw)
  if (name === '') return { ok: false, error: '请输入分组名称。' }
  if ([...name].length > GROUP_NAME_MAX) return { ok: false, error: `分组名称最多 ${GROUP_NAME_MAX} 个字符。` }
  if (RESERVED_NAMES.includes(name.toLowerCase())) return { ok: false, error: `「${name}」是保留名称。` }
  const existing = siblings.find(g => g.id !== selfId && g.name.toLowerCase() === name.toLowerCase()) ?? null
  return { ok: true, name, existing }
}

export type ApplyResult = { ok: true; state: OwnerGroups } | { ok: false; error: string }

/** 按序执行操作。全部成功才生效：遇到第一个无效操作即返回错误，状态不变 */
export function applyOps(state: OwnerGroups, ops: readonly GroupOp[]): ApplyResult {
  const groups: GroupDef[] = state.groups.map(g => ({ ...g }))
  const assign: Record<string, string> = { ...state.assign }
  const gone = { ok: false as const, error: '该分组已不存在。请刷新页面后重试。' }
  const tooDeep = { ok: false as const, error: `分组最多嵌套 ${MAX_DEPTH} 层。` }
  const taken = (name: string): ApplyResult => ({ ok: false, error: `该位置已有名为「${name}」的分组。` })
  const exists = (id: string): boolean => groups.some(g => g.id === id)

  for (const op of ops) {
    switch (op.op) {
      case 'create': {
        if (!isGroupId(op.id) || exists(op.id)) return { ok: false, error: '无效的分组 ID。' }
        if (groups.length >= GROUPS_MAX) return { ok: false, error: `最多只能有 ${GROUPS_MAX} 个分组。` }
        const parent = op.parent ?? null
        if (parent !== null && !exists(parent)) return gone
        if (parent !== null && depthOf(groups, parent) >= MAX_DEPTH) return tooDeep
        const check = checkGroupName(op.name, childrenOf(groups, parent))
        if (!check.ok) return { ok: false, error: check.error }
        if (check.existing) return taken(check.existing.name)
        groups.push(parent === null ? { id: op.id, name: check.name } : { id: op.id, name: check.name, parent })
        break
      }
      case 'rename': {
        const group = groups.find(g => g.id === op.id)
        if (!group) return gone
        const check = checkGroupName(op.name, childrenOf(groups, group.parent ?? null), op.id)
        if (!check.ok) return { ok: false, error: check.error }
        if (check.existing) return taken(check.existing.name)
        group.name = check.name
        break
      }
      case 'move': {
        const group = groups.find(g => g.id === op.id)
        if (!group) return gone
        if (op.parent !== null && !exists(op.parent)) return gone
        const problem = moveGroupProblem(groups, group.id, op.parent)
        if (problem === 'self' || problem === 'inside') return { ok: false, error: '不能把分组移到它自己或它的子分组中。' }
        if (problem === 'too-deep') return tooDeep
        if (problem === 'name-taken') return taken(group.name)
        if (op.parent === null) delete group.parent
        else group.parent = op.parent
        break
      }
      case 'reorder': {
        const group = groups.find(g => g.id === op.id)
        const target = groups.find(g => g.id === op.target)
        if (!group || !target) return gone
        if (group === target || group.parent !== target.parent) return { ok: false, error: '只能调整同级分组的顺序。' }
        groups.splice(groups.indexOf(group), 1)
        groups.splice(groups.indexOf(target) + (op.side === 'after' ? 1 : 0), 0, group)
        break
      }
      case 'merge': {
        if (!exists(op.id) || !exists(op.into)) return gone
        if (isWithin(groups, op.into, op.id)) return { ok: false, error: '不能把分组合并到它自己或它的子分组中。' }
        const children = childrenOf(groups, op.id)
        if (children.some(c => depthOf(groups, op.into) + heightOf(groups, c.id) > MAX_DEPTH)) return tooDeep
        for (const child of children) {
          child.name = uniqueName(
            child.name,
            childrenOf(groups, op.into).filter(g => g.id !== child.id)
          )
          child.parent = op.into
        }
        for (const [repo, gid] of Object.entries(assign)) if (gid === op.id) assign[repo] = op.into
        groups.splice(
          groups.findIndex(g => g.id === op.id),
          1
        )
        break
      }
      case 'delete': {
        const index = groups.findIndex(g => g.id === op.id)
        if (index < 0) return gone
        const [removed] = groups.splice(index, 1)
        const up = removed?.parent ?? null
        // 不丢任何内容：子分组与存储库上移一层（顶层分组里的存储库变为未分组）；重名的子分组追加「(2)」
        for (const child of childrenOf(groups, op.id)) {
          child.name = uniqueName(
            child.name,
            childrenOf(groups, up).filter(g => g.id !== child.id)
          )
          if (up === null) delete child.parent
          else child.parent = up
        }
        for (const [repo, gid] of Object.entries(assign)) {
          if (gid !== op.id) continue
          if (up === null) delete assign[repo]
          else assign[repo] = up
        }
        break
      }
      case 'assign': {
        if (op.groupId !== null && !groups.some(g => g.id === op.groupId)) return gone
        for (const id of op.repoIds) {
          if (!isRepoKey(id)) return { ok: false, error: '无效的存储库 ID。' }
          if (op.groupId === null) delete assign[String(id)]
          else assign[String(id)] = op.groupId
        }
        break
      }
    }
  }
  return { ok: true, state: { groups, assign } }
}

/** 校验来自页面等不可信来源的操作；格式不符时为 null */
export function parseOps(raw: unknown): GroupOp[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > OPS_MAX) return null
  const out: GroupOp[] = []
  const isParent = (v: unknown): v is string | null => v === null || isGroupId(v)
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) return null
    const r = item as Record<string, unknown>
    const { op, id, name, parent } = r
    if (op === 'create' || op === 'rename') {
      if (!isGroupId(id) || typeof name !== 'string' || name.length > GROUP_NAME_MAX * 4) return null
      if (op === 'rename') out.push({ op, id, name })
      else if (parent === undefined) out.push({ op, id, name })
      else if (isParent(parent)) out.push({ op, id, name, parent })
      else return null
    } else if (op === 'move') {
      if (!isGroupId(id) || !isParent(parent)) return null
      out.push({ op, id, parent })
    } else if (op === 'reorder') {
      if (!isGroupId(id) || !isGroupId(r.target) || (r.side !== 'before' && r.side !== 'after')) return null
      out.push({ op, id, target: r.target, side: r.side })
    } else if (op === 'merge') {
      if (!isGroupId(id) || !isGroupId(r.into)) return null
      out.push({ op, id, into: r.into })
    } else if (op === 'delete') {
      if (!isGroupId(id)) return null
      out.push({ op, id })
    } else if (op === 'assign') {
      const { repoIds, groupId } = r
      if (!Array.isArray(repoIds) || repoIds.length > REPO_IDS_MAX || !repoIds.every(isRepoKey)) return null
      if (!(groupId === null || isGroupId(groupId))) return null
      out.push({ op, repoIds: [...repoIds], groupId })
    } else {
      return null
    }
  }
  return out
}

// ---- 导出、导入：普通 JSON 文件，格式与原扩展 Repository Groups 相同（可互相导入） ----

export const EXPORT_FORMAT = 'github-repository-groups'

/** 版本 2 增加了嵌套（parent）；版本 1 的文件仍可导入 */
export interface ExportFile {
  format: typeof EXPORT_FORMAT
  version: 2
  exportedAt: string
  owners: Record<string, OwnerGroups>
}

const OWNER = /^[A-Za-z0-9_.-]{1,100}$/
export const isOwnerName = (v: unknown): v is string => typeof v === 'string' && OWNER.test(v)

export function buildExport(owners: Record<string, OwnerGroups>, now: Date): ExportFile {
  return { format: EXPORT_FORMAT, version: 2, exportedAt: now.toISOString(), owners }
}

export type ImportResult = { ok: true; owners: Record<string, OwnerGroups> } | { ok: false; error: string }

/**
 * 从不可信数据（文件、撤销时传回的状态）经 applyOps 重建一个所有者的分组，规则与界面操作完全相同。
 * 归属到未知分组的条目丢弃
 */
export function rebuildOwner(value: unknown): ApplyResult {
  const v = (value ?? {}) as Record<string, unknown>
  const groups = Array.isArray(v.groups) ? v.groups : []
  const assign = typeof v.assign === 'object' && v.assign !== null ? (v.assign as Record<string, unknown>) : {}
  if (groups.length > GROUPS_MAX) return { ok: false, error: `最多只能有 ${GROUPS_MAX} 个分组。` }
  if (Object.keys(assign).length > ASSIGN_MAX) return { ok: false, error: '分组中的存储库过多。' }
  const defs: GroupDef[] = []
  for (const g of groups) {
    const r = (g ?? {}) as Record<string, unknown>
    const id = r.id
    const name = r.name
    const parent = r.parent ?? undefined
    if (!isGroupId(id) || typeof name !== 'string' || !(parent === undefined || isGroupId(parent)))
      return { ok: false, error: '无效的分组。' }
    if (defs.some(d => d.id === id)) return { ok: false, error: '无效的分组 ID。' }
    defs.push(parent === undefined ? { id, name } : { id, name, parent })
  }
  const ops: GroupOp[] = normalizeGroups(defs).map(g => ({ op: 'create', id: g.id, name: g.name, parent: g.parent ?? null }))
  const ids = new Set(defs.map(g => g.id))
  const byGroup = new Map<string, RepoKey[]>()
  for (const [rawKey, gid] of Object.entries(assign)) {
    // 全名键统一小写（手改的文件可能带大写）
    const repo = /^\d+$/.test(rawKey) ? rawKey : rawKey.toLowerCase()
    if (!isAssignKey(repo) || typeof gid !== 'string' || !ids.has(gid)) continue
    const repoId: RepoKey = /^\d+$/.test(repo) ? Number(repo) : repo
    const list = byGroup.get(gid)
    if (list) list.push(repoId)
    else byGroup.set(gid, [repoId])
  }
  for (const [groupId, repoIds] of byGroup) {
    for (let i = 0; i < repoIds.length; i += REPO_IDS_MAX) ops.push({ op: 'assign', repoIds: repoIds.slice(i, i + REPO_IDS_MAX), groupId })
  }
  return applyOps(emptyOwnerGroups(), ops)
}

/** 只比较同一上级下的相对顺序，忽略重建时不同层级的交错变化。 */
export function sameGroups(a: OwnerGroups, b: OwnerGroups): boolean {
  const key = (s: OwnerGroups): string =>
    JSON.stringify([
      [...s.groups].sort((x, y) => (x.parent ?? '').localeCompare(y.parent ?? '')).map(g => [g.id, g.name, g.parent ?? null]),
      Object.entries(s.assign).sort(([x], [y]) => x.localeCompare(y))
    ])
  return key(a) === key(b)
}

/** 解析导入文件：每个所有者都经 rebuildOwner 重建。所有者名统一小写 */
export function parseImport(raw: unknown): ImportResult {
  if (typeof raw !== 'object' || raw === null) return { ok: false, error: '不是分组文件。' }
  const file = raw as Record<string, unknown>
  if (file.format !== EXPORT_FORMAT) return { ok: false, error: '不是本扩展（或 Repository Groups）导出的分组文件。' }
  if (file.version !== 1 && file.version !== 2) return { ok: false, error: '该文件由更新版本的扩展导出，无法导入。' }
  const owners = file.owners
  if (typeof owners !== 'object' || owners === null) return { ok: false, error: '文件中没有分组。' }
  const out: Record<string, OwnerGroups> = {}
  for (const [owner, value] of Object.entries(owners as Record<string, unknown>)) {
    if (!isOwnerName(owner)) return { ok: false, error: `无效的帐户名：${owner}` }
    const applied = rebuildOwner(value)
    if (!applied.ok) return { ok: false, error: `${owner}：${applied.error}` }
    out[owner.toLowerCase()] = applied.state
  }
  return { ok: true, owners: out }
}

/** 一份分组的统计：分组数、已分组的存储库数 */
export function countOwner(state: OwnerGroups): { groups: number; repositories: number } {
  return { groups: state.groups.length, repositories: Object.keys(state.assign).length }
}
