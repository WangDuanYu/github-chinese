/**
 * 分组树：把存储库列表按分组排好（纯函数）。移植自 hash7ff/github-repository-groups（MIT）的 src/core/grouping.ts
 */
import { childrenOf, isFullNameKey, MAX_DEPTH, type GroupOp, type OwnerGroups, type RepoKey } from './model'

/** 渲染用的存储库摘要（只取需要的字段） */
export interface RepoSummary {
  /**
   * GitHub 的数字存储库 ID：改名、转移不变，分组按它归属。
   * 新版仓库页（/repos）上从页面读到、不知道数字 ID 的存储库为负数（只在本页内唯一），分组按全名归属
   */
  id: number
  name: string
  fullName: string
  owner: string
  private: boolean
  description: string | null
  language: string | null
  pushedAt: string | null
  updatedAt: string
  htmlUrl: string
  archived: boolean
  fork: boolean
  mirror: boolean
  template: boolean
  stargazers: number
  forks: number
  /** 新版仓库页上的行号（从 0 起）：分组内按页面顺序（GitHub 的相关性等排序）排列 */
  pageOrder?: number
}

/** 显示用的分组：自己的存储库与子分组。depth 顶层为 1 */
export interface RepoGroup {
  id: string
  name: string
  depth: number
  repos: RepoSummary[]
  children: RepoGroup[]
}

export interface Grouped {
  groups: RepoGroup[]
  ungrouped: RepoSummary[]
}

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })
export const byName = (a: { name: string }, b: { name: string }): number => collator.compare(a.name, b.name)

/** 全名在 assign 中的键：小写「owner/name」；全名不合规时为 null */
export function fullNameKey(fullName: string): string | null {
  const key = fullName.toLowerCase()
  return isFullNameKey(key) ? key : null
}

/**
 * 存储库在 assign 中的键：primary 是写入用的键（有数字 ID 时为 ID，否则为全名），
 * alias 是有数字 ID 时的全名键（在仓库页上没读到 ID 时写下的），写入 primary 时一并清掉
 */
export function repoKeys(repo: Pick<RepoSummary, 'id' | 'fullName'>): { primary: RepoKey | null; alias: string | null } {
  const name = fullNameKey(repo.fullName)
  if (repo.id > 0) return { primary: repo.id, alias: name }
  return { primary: name, alias: null }
}

/** 存储库归属的分组 ID（未核对分组是否存在）：先按数字 ID，再按全名 */
function assignedTo(repo: Pick<RepoSummary, 'id' | 'fullName'>, state: OwnerGroups, valid: (id: string) => boolean): string | null {
  if (repo.id > 0) {
    const byId = state.assign[String(repo.id)]
    if (byId !== undefined && valid(byId)) return byId
  }
  const name = fullNameKey(repo.fullName)
  const byName = name === null ? undefined : state.assign[name]
  return byName !== undefined && valid(byName) ? byName : null
}

/**
 * 把存储库归入 groupId（null 为移出分组）的操作：写入主键，清掉别名键（同一存储库只留一条归属）
 */
export function assignOps(repos: readonly Pick<RepoSummary, 'id' | 'fullName'>[], groupId: string | null, state: OwnerGroups): GroupOp[] {
  const put: RepoKey[] = []
  const drop: RepoKey[] = []
  for (const repo of repos) {
    const { primary, alias } = repoKeys(repo)
    if (primary === null) continue
    put.push(primary)
    if (alias !== null && state.assign[alias] !== undefined) drop.push(alias)
  }
  if (put.length === 0) return []
  if (groupId === null) return [{ op: 'assign', repoIds: [...put, ...drop], groupId: null }]
  const ops: GroupOp[] = [{ op: 'assign', repoIds: put, groupId }]
  if (drop.length > 0) ops.push({ op: 'assign', repoIds: drop, groupId: null })
  return ops
}

/** 每个存储库放进它归属的分组，没有归属的放进未分组。所有定义的分组都列出，空的也列出 */
export function groupRepos(repos: readonly RepoSummary[], state: OwnerGroups): Grouped {
  const lists = new Map<string, RepoSummary[]>(state.groups.map(g => [g.id, []]))
  const ungrouped: RepoSummary[] = []
  for (const repo of repos) {
    const groupId = assignedTo(repo, state, id => lists.has(id))
    const list = groupId === null ? undefined : lists.get(groupId)
    if (list) list.push(repo)
    else ungrouped.push(repo)
  }
  const build = (parent: string | null, depth: number): RepoGroup[] =>
    depth > MAX_DEPTH
      ? []
      : childrenOf(state.groups, parent).map(g => ({
          id: g.id,
          name: g.name,
          depth,
          repos: (lists.get(g.id) ?? []).sort(byName),
          children: build(g.id, depth + 1)
        }))
  ungrouped.sort(byName)
  return { groups: build(null, 1), ungrouped }
}

/** 分组及其各级子分组中的全部存储库 */
export function reposIn(group: RepoGroup): RepoSummary[] {
  return [...group.repos, ...group.children.flatMap(reposIn)]
}

/** 按显示顺序展开：每个分组后紧跟其子分组（列出全部分组的菜单用） */
export function flattenGroups(groups: readonly RepoGroup[]): RepoGroup[] {
  return groups.flatMap(g => [g, ...flattenGroups(g.children)])
}

/** 在各层中查找分组 */
export function findGroup(groups: readonly RepoGroup[], id: string): RepoGroup | null {
  for (const g of groups) {
    if (g.id === id) return g
    const inner = findGroup(g.children, id)
    if (inner) return inner
  }
  return null
}

/** 存储库所在的分组；不在分组中时为 null */
export function groupOf(repo: Pick<RepoSummary, 'id' | 'fullName'>, state: OwnerGroups): string | null {
  return assignedTo(repo, state, id => state.groups.some(g => g.id === id))
}
