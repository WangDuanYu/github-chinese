/**
 * GitHub 自己的筛选控件（查找、类型、语言、排序）把状态写在地址里：从地址读取，分组视图照样筛选、排序，
 * 不碰 GitHub 的 DOM。移植自 hash7ff/github-repository-groups（MIT）的 src/core/filters.ts
 */
import type { GroupSort } from './config'
import { byName, reposIn, type Grouped, type RepoGroup, type RepoSummary } from './tree'

export type RepoType = '' | 'public' | 'private' | 'source' | 'fork' | 'archived' | 'mirror' | 'template' | 'sponsorable'
/** page：保持页面上的顺序（新版仓库页 /repos：GitHub 已按相关性等排好），不来自地址 */
export type RepoSort = '' | 'name' | 'updated' | 'stargazers' | 'page'

export interface GitHubFilter {
  q: string
  language: string
  type: RepoType
  sort: RepoSort
}

export const EMPTY_FILTER: GitHubFilter = { q: '', language: '', type: '', sort: '' }

const TYPES = new Set<string>(['public', 'private', 'source', 'fork', 'archived', 'mirror', 'template', 'sponsorable'])
const SORTS = new Set<string>(['name', 'updated', 'stargazers'])

/** 组织页把筛选写在 q 里（type:source 其余文字）：把限定词拆出来按条件处理，不当成文字匹配 */
export function splitQuery(q: string): { text: string; type: RepoType | null; language: string | null } {
  const words: string[] = []
  let type: RepoType | null = null
  let language: string | null = null
  for (const word of q.split(/\s+/).filter(Boolean)) {
    const m = /^([a-z_]+):(.+)$/i.exec(word)
    if (!m) {
      words.push(word)
      continue
    }
    const key = (m[1] ?? '').toLowerCase()
    const value = (m[2] ?? '').toLowerCase().replace(/^"|"$/g, '')
    if (key === 'language') language = value
    else if ((key === 'type' || key === 'is') && TYPES.has(value)) type = value as RepoType
    // 其他限定词丢弃：当成文字匹配会把全部隐藏
  }
  return { text: words.join(' '), type, language }
}

export function parseFilterFromUrl(href: string): GitHubFilter {
  const p = new URL(href).searchParams
  const type = (p.get('type') ?? '').toLowerCase()
  const sort = (p.get('sort') ?? '').toLowerCase()
  const inQuery = splitQuery(p.get('q') ?? '')
  return {
    q: inQuery.text,
    language: p.get('language') || inQuery.language || '',
    type: TYPES.has(type) ? (type as RepoType) : (inQuery.type ?? ''),
    sort: SORTS.has(sort) ? (sort as RepoSort) : ''
  }
}

/** 去掉一个筛选参数后的地址：筛选标签链接回未筛选的页面 */
export function urlWithout(href: string, key: keyof GitHubFilter): string {
  const url = new URL(href)
  url.searchParams.delete(key)
  return url.toString()
}

export function matchesQuery(repo: RepoSummary, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (q === '') return true
  return repo.name.toLowerCase().includes(q) || (repo.description ?? '').toLowerCase().includes(q)
}

function matchesType(repo: RepoSummary, type: RepoType): boolean {
  switch (type) {
    case '':
      return true
    case 'public':
      return !repo.private
    case 'private':
      return repo.private
    case 'source':
      return !repo.fork
    case 'fork':
      return repo.fork
    case 'archived':
      return repo.archived
    case 'mirror':
      return repo.mirror
    case 'template':
      return repo.template
    case 'sponsorable':
      return true // 列表 API 不提供，忽略而不猜测
  }
}

export function matchesFilter(repo: RepoSummary, filter: GitHubFilter): boolean {
  if (!matchesQuery(repo, filter.q)) return false
  if (filter.language !== '' && (repo.language ?? '').toLowerCase() !== filter.language.toLowerCase()) return false
  return matchesType(repo, filter.type)
}

const timeOf = (r: RepoSummary): number => Date.parse(r.pushedAt ?? r.updatedAt) || 0
/** 在页面上的位置；越靠前值越大（与「最近更新在前」同向比较） */
const pageRank = (r: RepoSummary): number => -(r.pageOrder ?? Number.MAX_SAFE_INTEGER)

/** 分组内存储库的顺序：默认最近更新在前（同 GitHub），按 GitHub 的排序为名称、星标时随之 */
export function sortRepos(repos: readonly RepoSummary[], sort: RepoSort): RepoSummary[] {
  const list = [...repos]
  if (sort === 'name') return list.sort(byName)
  if (sort === 'stargazers') return list.sort((a, b) => b.stargazers - a.stargazers || byName(a, b))
  if (sort === 'page') return list.sort((a, b) => pageRank(b) - pageRank(a) || byName(a, b))
  return list.sort((a, b) => timeOf(b) - timeOf(a) || byName(a, b))
}

/**
 * 各层分组的顺序：默认含最近更新的存储库的分组在前；名称按分组名；星标按分组中星标最多的存储库。
 * 只算显示出来的存储库，没有的分组排在最后（按名称）
 */
export function sortGroups(groups: readonly RepoGroup[], sort: RepoSort | 'custom'): RepoGroup[] {
  if (sort === 'custom') return [...groups]
  if (sort === 'name') return [...groups].sort(byName)
  const value = sort === 'stargazers' ? (r: RepoSummary): number => r.stargazers : sort === 'page' ? pageRank : timeOf
  const keys = new Map(groups.map(g => [g, reposIn(g).reduce((max, r) => Math.max(max, value(r)), -Infinity)]))
  const keyOf = (g: RepoGroup): number => keys.get(g) ?? -Infinity
  return [...groups].sort((a, b) => {
    const ea = keyOf(a) === -Infinity
    const eb = keyOf(b) === -Infinity
    if (ea || eb) return Number(ea) - Number(eb) || byName(a, b)
    return keyOf(b) - keyOf(a) || byName(a, b)
  })
}

export function isFiltering(filter: GitHubFilter): boolean {
  return filter.q.trim() !== '' || filter.language !== '' || filter.type !== ''
}

/** 在各层按文字、类型、语言筛选，再排序。筛选时去掉什么都不剩的分组，匹配项与其上级分组一起显示 */
export function applyFilter(grouped: Grouped, filter: GitHubFilter, groupSort: GroupSort = 'github'): Grouped {
  const keep = (repos: readonly RepoSummary[]): RepoSummary[] =>
    sortRepos(
      repos.filter(r => matchesFilter(r, filter)),
      filter.sort
    )
  const level = (groups: readonly RepoGroup[]): RepoGroup[] =>
    sortGroups(
      groups
        .map(g => ({ ...g, repos: keep(g.repos), children: level(g.children) }))
        .filter(g => !isFiltering(filter) || reposIn(g).length > 0),
      groupSort === 'github' ? filter.sort : groupSort
    )
  return { groups: level(grouped.groups), ungrouped: keep(grouped.ungrouped) }
}
