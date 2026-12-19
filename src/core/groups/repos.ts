/**
 * 读取存储库列表：GitHub REST API，只发 GET（/user、/user/repos、/users/{u}/repos、/orgs/{o}/repos），不写 GitHub。
 * 在后台执行（见 background.ts），令牌不交给内容脚本。没有令牌时匿名请求，只能读到公开存储库（每 IP 每小时 60 次）。
 * 读取逻辑参考 hash7ff/github-repository-groups（MIT）的 src/background/github-api.ts
 */
import type { RepoSummary } from './tree'

export const API_BASE = 'https://api.github.com'
/** 最多翻页数（每页 100 个）：防止异常的 Link 头无限翻页 */
export const MAX_PAGES = 30

export type PageKind = 'user' | 'org'

export type RepoErrorKind = 'unauthorized' | 'forbidden' | 'not_found' | 'rate_limited' | 'network' | 'other'

export interface RepoError {
  readonly kind: RepoErrorKind
  readonly status: number
  readonly message: string
}

export class RepoFetchError extends Error {
  readonly info: RepoError
  constructor(info: RepoError) {
    super(info.message)
    this.name = 'RepoFetchError'
    this.info = info
  }
}

export type RepoFetch = (url: string, init: RequestInit) => Promise<Response>

export interface RepoList {
  readonly owner: string
  readonly repos: RepoSummary[]
  readonly fetchedAt: number
  readonly fromCache: boolean
  /** 读取时带了令牌（没有时只含公开存储库） */
  readonly authenticated: boolean
  /** 令牌所属的帐户；没有令牌或未知时为 null */
  readonly login: string | null
}

export function parseLinkNext(link: string | null): string | null {
  if (!link) return null
  const m = /<([^>]+)>;\s*rel="next"/.exec(link)
  return m?.[1] ?? null
}

const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)

/** API 返回的存储库 → 摘要；缺字段时为 null */
export function toRepoSummary(raw: unknown): RepoSummary | null {
  if (typeof raw !== 'object' || raw === null) return null
  const r = raw as Record<string, unknown>
  const owner = (r.owner as Record<string, unknown> | undefined)?.login
  const name = str(r.name)
  const fullName = str(r.full_name)
  const htmlUrl = str(r.html_url)
  const id = r.id
  if (!name || !fullName || !htmlUrl || typeof owner !== 'string' || typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
    return null
  }
  return {
    id,
    name,
    fullName,
    owner,
    private: r.private === true,
    description: str(r.description),
    language: str(r.language),
    pushedAt: str(r.pushed_at),
    updatedAt: str(r.updated_at) ?? '',
    htmlUrl,
    archived: r.archived === true,
    fork: r.fork === true,
    mirror: typeof r.mirror_url === 'string' && r.mirror_url.length > 0,
    template: r.is_template === true,
    stargazers: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
    forks: typeof r.forks_count === 'number' ? r.forks_count : 0
  }
}

async function toError(res: Response): Promise<RepoFetchError> {
  let message = `GitHub API 错误（HTTP ${res.status}）`
  try {
    const body = (await res.json()) as { message?: unknown }
    if (typeof body.message === 'string' && body.message) message = `${message}：${body.message}`
  } catch {
    // 不是 JSON
  }
  const status = res.status
  if (status === 401) return new RepoFetchError({ kind: 'unauthorized', status, message: `令牌无效或已过期。${message}` })
  if (status === 429 || (status === 403 && (res.headers.get('retry-after') !== null || res.headers.get('x-ratelimit-remaining') === '0'))) {
    return new RepoFetchError({ kind: 'rate_limited', status, message: `已达到 GitHub API 限额，请稍后再试或在设置中填写令牌。${message}` })
  }
  if (status === 403) return new RepoFetchError({ kind: 'forbidden', status, message })
  if (status === 404) return new RepoFetchError({ kind: 'not_found', status, message })
  return new RepoFetchError({ kind: 'other', status, message })
}

export interface RepoApi {
  /** 令牌所属的帐户 */
  whoami(): Promise<string>
  /** 一个所有者的全部存储库（各页） */
  listRepos(owner: string, kind: PageKind, login: string | null): Promise<RepoSummary[]>
}

export function createRepoApi(deps: { readonly token: string; readonly fetch: RepoFetch; readonly baseUrl?: string }): RepoApi {
  const base = deps.baseUrl ?? API_BASE

  async function get(pathOrUrl: string): Promise<{ json: unknown; headers: Headers }> {
    const url = pathOrUrl.startsWith('https://') ? pathOrUrl : base + pathOrUrl
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    if (deps.token) headers.Authorization = `Bearer ${deps.token}`
    let res: Response
    try {
      res = await deps.fetch(url, { method: 'GET', headers, cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer' })
    } catch (error) {
      throw new RepoFetchError({
        kind: 'network',
        status: 0,
        message: `网络错误：${error instanceof Error ? error.message : String(error)}`
      })
    }
    if (!res.ok) throw await toError(res)
    return { json: await res.json(), headers: res.headers }
  }

  async function paginate(first: string): Promise<RepoSummary[]> {
    const repos: RepoSummary[] = []
    let url: string | null = first
    for (let page = 0; url !== null && page < MAX_PAGES; page++) {
      const { json, headers } = await get(url)
      if (!Array.isArray(json)) throw new RepoFetchError({ kind: 'other', status: 200, message: '存储库列表的应答格式不对。' })
      for (const raw of json) {
        const r = toRepoSummary(raw)
        if (r) repos.push(r)
      }
      url = parseLinkNext(headers.get('link'))
    }
    return repos
  }

  return {
    async whoami() {
      const { json } = await get('/user')
      const login = (json as { login?: unknown } | null)?.login
      if (typeof login !== 'string') throw new RepoFetchError({ kind: 'other', status: 200, message: '/user 的应答格式不对。' })
      return login
    },
    listRepos(owner, kind, login) {
      const o = encodeURIComponent(owner)
      if (kind === 'org') return paginate(`/orgs/${o}/repos?per_page=100&type=all&sort=full_name&direction=asc`)
      // 自己的主页：带令牌时包括私有存储库
      if (login !== null && login.toLowerCase() === owner.toLowerCase()) {
        return paginate('/user/repos?affiliation=owner&per_page=100&sort=full_name&direction=asc')
      }
      return paginate(`/users/${o}/repos?type=owner&per_page=100&sort=full_name&direction=asc`)
    }
  }
}

/** 规范化输入的令牌：去掉首尾空白；写法不符时为 undefined（同 shared/github-api 的令牌写法） */
const TOKEN_RE = /^(?:github_pat_\w{22,251}|gh[opsur]_[A-Za-z\d]{30,251}|[\da-f]{40})$/
export function normalizeGroupsToken(value: string): string | undefined {
  const token = value.trim()
  return TOKEN_RE.test(token) ? token : undefined
}
