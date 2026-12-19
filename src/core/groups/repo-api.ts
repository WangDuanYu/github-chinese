/**
 * 配置仓库的 GitHub Contents API 读写（只在后台调用，令牌不交给页面）：
 * - GET /repos/{o}/{r}/contents/{path}?ref={branch} 取文件内容与 sha（带 If-None-Match，未变化时 304 不计限额）；
 * - PUT 同一地址带 sha 写入（乐观并发：sha 过期时 GitHub 返回 409 / 422）；
 * - 公开仓库可不带令牌读取（只读）；写入必须有令牌。
 * 错误都换成中文说明（RepoSyncError.kind 供重试策略区分）
 */
import type { RepoFetch } from './repos'
import { API_BASE } from './repos'

export type RepoSyncErrorKind =
  /** 没有令牌：只能读取，改动留在本机 */
  | 'no_token'
  /** 没有填写仓库，且没有令牌无法确定登录名 */
  | 'no_repo'
  | 'unauthorized'
  | 'forbidden'
  | 'repo_not_found'
  | 'branch_not_found'
  /** 远端文件不是有效的分组 JSON（手改出错等）：不覆盖 */
  | 'invalid_remote'
  /** 本地为空而远端非空：拒绝写入 */
  | 'empty_guard'
  /** 本地数据没通过校验：不写入 */
  | 'validation'
  /** 多次重试后仍有 sha 冲突 */
  | 'conflict'
  | 'rate_limited'
  | 'network'
  | 'server'
  | 'other'

export interface RepoSyncErrorInfo {
  readonly kind: RepoSyncErrorKind
  readonly message: string
  readonly status?: number
}

/** 可自动重试（指数退避）的错误 */
export const RETRYABLE: ReadonlySet<RepoSyncErrorKind> = new Set(['network', 'server', 'rate_limited', 'conflict'])

export class RepoSyncError extends Error {
  readonly kind: RepoSyncErrorKind
  readonly status: number
  constructor(kind: RepoSyncErrorKind, message: string, status = 0) {
    super(message)
    this.name = 'RepoSyncError'
    this.kind = kind
    this.status = status
  }
  get info(): RepoSyncErrorInfo {
    return { kind: this.kind, message: this.message, status: this.status }
  }
}

export interface RepoTarget {
  readonly owner: string
  readonly repo: string
  readonly path: string
  readonly branch: string
}

export const targetName = (t: RepoTarget): string => `${t.owner}/${t.repo}`
/** 同一位置的键（判断上次同步的基准是否还适用） */
export const targetKey = (t: RepoTarget): string => `${t.owner}/${t.repo}@${t.branch}:${t.path}`.toLowerCase()

export type FileRead =
  | { readonly kind: 'file'; readonly text: string; readonly sha: string; readonly etag: string | null }
  | { readonly kind: 'not_modified' }
  /** 仓库存在而文件（或空仓库的分支）不存在 */
  | { readonly kind: 'absent' }

export interface RepoInfo {
  readonly private: boolean
  /** 令牌对仓库有写权限；匿名或未知时为 false */
  readonly canWrite: boolean
  readonly defaultBranch: string | null
  readonly empty: boolean
}

export interface ContentsApi {
  whoami(): Promise<string>
  repoInfo(target: RepoTarget): Promise<RepoInfo>
  readFile(target: RepoTarget, etag?: string | null): Promise<FileRead>
  /** 写入文件；sha 为 null 时新建。返回新的 blob sha */
  writeFile(target: RepoTarget, text: string, sha: string | null, message: string): Promise<string>
  /** 删除文件（须带当前 sha）；文件已不存在时返回 false */
  deleteFile(target: RepoTarget, sha: string, message: string): Promise<boolean>
}

/** UTF-8 文本 ↔ base64（Contents API 的 content 字段） */
export function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary)
}

export function decodeBase64(data: string): string {
  const binary = atob(data.replace(/\s+/g, ''))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

const encodePath = (path: string): string => path.split('/').map(encodeURIComponent).join('/')

async function bodyMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: unknown }
    return typeof body.message === 'string' ? body.message : ''
  } catch {
    return ''
  }
}

function isRateLimited(res: Response): boolean {
  return (
    res.status === 429 ||
    (res.status === 403 && (res.headers.get('retry-after') !== null || res.headers.get('x-ratelimit-remaining') === '0'))
  )
}

export function createContentsApi(deps: { readonly token: string; readonly fetch: RepoFetch; readonly baseUrl?: string }): ContentsApi {
  const base = deps.baseUrl ?? API_BASE

  async function request(method: string, path: string, init: { body?: unknown; headers?: Record<string, string> } = {}): Promise<Response> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...init.headers
    }
    if (deps.token) headers.Authorization = `Bearer ${deps.token}`
    if (init.body !== undefined) headers['Content-Type'] = 'application/json'
    try {
      return await deps.fetch(base + path, {
        method,
        headers,
        // 自己处理 If-None-Match：不让浏览器缓存插手
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {})
      })
    } catch (error) {
      throw new RepoSyncError('network', `网络错误，无法连接 GitHub：${error instanceof Error ? error.message : String(error)}`)
    }
  }

  /** 通用的错误转换（404 由调用方按场景解释） */
  async function fail(res: Response, target?: RepoTarget): Promise<never> {
    const detail = await bodyMessage(res)
    const suffix = detail ? `（HTTP ${res.status}：${detail}）` : `（HTTP ${res.status}）`
    const where = target ? `配置仓库 ${targetName(target)}` : 'GitHub'
    if (res.status === 401) throw new RepoSyncError('unauthorized', `令牌无效或已过期，请在设置页更换令牌${suffix}。`, 401)
    if (isRateLimited(res)) throw new RepoSyncError('rate_limited', `已达到 GitHub API 限额，稍后自动重试${suffix}。`, res.status)
    if (res.status === 403) {
      throw new RepoSyncError(
        'forbidden',
        `令牌没有${where}的写入权限：精细令牌须选中该仓库，并授予「Contents：Read and write」${suffix}。`,
        403
      )
    }
    if (res.status === 404) {
      throw new RepoSyncError('repo_not_found', `找不到${where}（仓库不存在，或令牌无权访问）${suffix}。`, 404)
    }
    if (res.status >= 500) throw new RepoSyncError('server', `GitHub 服务暂时不可用，稍后自动重试${suffix}。`, res.status)
    throw new RepoSyncError('other', `${where}请求失败${suffix}。`, res.status)
  }

  const repoPath = (t: RepoTarget): string => `/repos/${encodeURIComponent(t.owner)}/${encodeURIComponent(t.repo)}`
  const contentsPath = (t: RepoTarget): string => `${repoPath(t)}/contents/${encodePath(t.path)}`

  async function repoInfo(target: RepoTarget): Promise<RepoInfo> {
    const res = await request('GET', repoPath(target))
    if (!res.ok) return fail(res, target)
    const json = (await res.json()) as Record<string, unknown>
    const permissions = json.permissions as Record<string, unknown> | undefined
    return {
      private: json.private === true,
      canWrite: permissions?.push === true || permissions?.admin === true,
      defaultBranch: typeof json.default_branch === 'string' ? json.default_branch : null,
      empty: json.size === 0
    }
  }

  /** 404 时区分：仓库不存在 / 分支不存在 / 文件不存在（含空仓库） */
  async function explain404(target: RepoTarget): Promise<FileRead> {
    const info = await repoInfo(target)
    if (info.empty) return { kind: 'absent' }
    const res = await request('GET', `${repoPath(target)}/branches/${encodeURIComponent(target.branch)}`)
    if (res.status === 404) {
      throw new RepoSyncError(
        'branch_not_found',
        `配置仓库 ${targetName(target)} 没有分支「${target.branch}」${info.defaultBranch ? `（默认分支是「${info.defaultBranch}」）` : ''}。请在设置页改分支。`,
        404
      )
    }
    if (!res.ok) return fail(res, target)
    return { kind: 'absent' }
  }

  const api: ContentsApi = {
    async whoami() {
      const res = await request('GET', '/user')
      if (!res.ok) return fail(res)
      const login = ((await res.json()) as { login?: unknown }).login
      if (typeof login !== 'string') throw new RepoSyncError('other', '/user 的应答格式不对。')
      return login
    },
    repoInfo,
    async readFile(target, etag) {
      const query = `?ref=${encodeURIComponent(target.branch)}`
      const res = await request('GET', contentsPath(target) + query, etag ? { headers: { 'If-None-Match': etag } } : {})
      if (res.status === 304) return { kind: 'not_modified' }
      if (res.status === 404) return explain404(target)
      if (!res.ok) return fail(res, target)
      const json = (await res.json()) as unknown
      if (Array.isArray(json) || typeof json !== 'object' || json === null || (json as { type?: unknown }).type !== 'file') {
        throw new RepoSyncError('invalid_remote', `配置仓库中的「${target.path}」不是文件（可能是目录）。请在设置页改文件路径。`)
      }
      const file = json as { sha?: unknown; content?: unknown; encoding?: unknown }
      if (typeof file.sha !== 'string') throw new RepoSyncError('other', 'Contents API 的应答格式不对。')
      const newEtag = res.headers.get('etag')
      let text: string
      if (file.encoding === 'base64' && typeof file.content === 'string') {
        try {
          text = decodeBase64(file.content)
        } catch {
          throw new RepoSyncError('invalid_remote', `配置仓库中的「${target.path}」不是 UTF-8 文本，未覆盖。请在 GitHub 上修正。`)
        }
      } else {
        // 超过 1 MB 的文件 content 为空：另取原始内容
        const raw = await request('GET', contentsPath(target) + query, { headers: { Accept: 'application/vnd.github.raw+json' } })
        if (!raw.ok) return fail(raw, target)
        text = await raw.text()
      }
      return { kind: 'file', text, sha: file.sha, etag: newEtag }
    },
    async writeFile(target, text, sha, message) {
      const body: Record<string, unknown> = { message, content: encodeBase64(text), branch: target.branch }
      if (sha) body.sha = sha
      const res = await request('PUT', contentsPath(target), { body })
      if (res.ok) {
        const json = (await res.json()) as { content?: { sha?: unknown } }
        const newSha = json.content?.sha
        if (typeof newSha !== 'string') throw new RepoSyncError('other', 'Contents API 写入的应答格式不对。')
        return newSha
      }
      if (res.status === 409) throw new RepoSyncError('conflict', '远端文件已被修改（sha 冲突）。', 409)
      if (res.status === 422) {
        const detail = await bodyMessage(res)
        if (/sha/i.test(detail)) throw new RepoSyncError('conflict', `远端文件已被修改（sha 冲突：${detail}）。`, 422)
        if (/branch/i.test(detail)) {
          throw new RepoSyncError('branch_not_found', `配置仓库 ${targetName(target)} 没有分支「${target.branch}」（${detail}）。`, 422)
        }
        throw new RepoSyncError('other', `写入配置仓库失败（HTTP 422：${detail}）。`, 422)
      }
      if (res.status === 404) {
        throw new RepoSyncError(
          'repo_not_found',
          `无法写入配置仓库 ${targetName(target)}：仓库不存在，或令牌无权访问（精细令牌须选中该仓库并授予「Contents：Read and write」）。`,
          404
        )
      }
      return fail(res, target)
    },
    async deleteFile(target, sha, message) {
      const res = await request('DELETE', contentsPath(target), { body: { message, sha, branch: target.branch } })
      if (res.ok) return true
      if (res.status === 409) throw new RepoSyncError('conflict', '远端文件已被修改（sha 冲突）。', 409)
      if (res.status === 422) {
        const detail = await bodyMessage(res)
        if (/sha/i.test(detail)) throw new RepoSyncError('conflict', `远端文件已被修改（sha 冲突：${detail}）。`, 422)
        throw new RepoSyncError('other', `删除配置仓库中的文件失败（HTTP 422：${detail}）。`, 422)
      }
      if (res.status === 404) {
        // 文件已不存在，或仓库不存在 / 令牌无权访问：用读取区分
        const read = await api.readFile(target)
        if (read.kind === 'absent') return false
        throw new RepoSyncError(
          'repo_not_found',
          `无法删除配置仓库 ${targetName(target)} 中的文件：令牌无权写入（精细令牌须选中该仓库并授予「Contents：Read and write」）。`,
          404
        )
      }
      return fail(res, target)
    }
  }
  return api
}
