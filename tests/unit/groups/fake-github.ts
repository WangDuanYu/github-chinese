/**
 * 内存里的 GitHub Contents API（mock fetch）：GET / PUT /repos/{o}/{r}/contents/{path}、GET /repos/{o}/{r}、
 * DELETE 同一地址（须带 sha）、GET /repos/{o}/{r}/branches/{b}、GET /user。行为按 GitHub 文档：sha 过期 409、存在时不带 sha 422、
 * ETag + If-None-Match 304、私有仓库匿名 404、无写权限 403、无令牌写入 401
 */
import { decodeBase64, encodeBase64 } from '../../../src/core/groups/repo-api'

export interface FakeRepo {
  private: boolean
  /** 有写权限的令牌 */
  writers: Set<string>
  readers: Set<string>
  branches: Set<string>
  defaultBranch: string
}

export interface FakeCall {
  readonly method: string
  readonly path: string
  readonly headers: Record<string, string>
  readonly body?: Record<string, unknown>
}

type Failure = 'network' | number

export class FakeGitHub {
  readonly repos = new Map<string, FakeRepo>()
  /** `${owner}/${repo}@${branch}:${path}`（小写的仓库名）→ 内容 */
  readonly files = new Map<string, { text: string; sha: string }>()
  readonly logins = new Map<string, string>()
  readonly calls: FakeCall[] = []
  readonly commits: { message: string; text: string }[] = []
  /** 依次让后续请求失败（network：抛错；数字：该 HTTP 状态） */
  readonly failures: Failure[] = []
  /** PUT 处理前执行一次（模拟另一设备在拉取与写入之间修改） */
  beforePut: (() => void) | null = null
  private nextSha = 1

  addRepo(fullName: string, options: Partial<FakeRepo> = {}): FakeRepo {
    const repo: FakeRepo = {
      private: false,
      writers: new Set(),
      readers: new Set(),
      branches: new Set(['main']),
      defaultBranch: 'main',
      ...options
    }
    this.repos.set(fullName.toLowerCase(), repo)
    return repo
  }

  fileKey(fullName: string, path = 'groups.json', branch = 'main'): string {
    return `${fullName.toLowerCase()}@${branch}:${path}`
  }

  /** 直接改远端文件（在 GitHub 网页上手改、另一设备写入） */
  setFile(fullName: string, text: string, path = 'groups.json', branch = 'main'): string {
    const sha = `sha${this.nextSha++}`
    this.files.set(this.fileKey(fullName, path, branch), { text, sha })
    return sha
  }

  getFile(fullName: string, path = 'groups.json', branch = 'main'): { text: string; sha: string } | undefined {
    return this.files.get(this.fileKey(fullName, path, branch))
  }

  /** 远端文件解析成的 JSON */
  json(fullName: string): Record<string, unknown> {
    return JSON.parse(this.getFile(fullName)?.text ?? 'null') as Record<string, unknown>
  }

  puts(): FakeCall[] {
    return this.calls.filter(c => c.method === 'PUT')
  }

  readonly fetch = async (url: string, init: RequestInit): Promise<Response> => {
    const u = new URL(url)
    const headers = { ...(init.headers as Record<string, string>) }
    const body = typeof init.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : undefined
    const method = init.method ?? 'GET'
    this.calls.push({ method, path: u.pathname + u.search, headers, ...(body ? { body } : {}) })
    const failure = this.failures.shift()
    if (failure === 'network') throw new TypeError('Failed to fetch')
    if (typeof failure === 'number') return json(failure, { message: 'Injected failure' })

    const token = (headers.Authorization ?? '').replace(/^Bearer /, '')
    const parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent)
    // 无效令牌：任何请求都是 401（公开仓库也一样）
    if (token && !this.logins.has(token)) return json(401, { message: 'Bad credentials' })
    if (parts[0] === 'user' && parts.length === 1) {
      const login = this.logins.get(token)
      return login ? json(200, { login }) : json(401, { message: 'Bad credentials' })
    }
    if (parts[0] !== 'repos' || parts.length < 3) return json(404, { message: 'Not Found' })
    const full = `${parts[1]}/${parts[2]}`.toLowerCase()
    const repo = this.repos.get(full)
    const canRead = repo && (!repo.private || repo.readers.has(token) || repo.writers.has(token))
    if (!repo || !canRead) return json(404, { message: 'Not Found' })
    if (parts.length === 3) {
      const anyFile = [...this.files.keys()].some(k => k.startsWith(`${full}@`))
      return json(200, {
        private: repo.private,
        default_branch: repo.defaultBranch,
        size: anyFile ? 10 : 0,
        ...(token ? { permissions: { pull: true, push: repo.writers.has(token), admin: false } } : {})
      })
    }
    if (parts[3] === 'branches') {
      return repo.branches.has(parts.slice(4).join('/')) ? json(200, { name: parts[4] }) : json(404, { message: 'Branch not found' })
    }
    if (parts[3] !== 'contents') return json(404, { message: 'Not Found' })
    const path = parts.slice(4).join('/')
    if (method === 'GET') {
      const branch = u.searchParams.get('ref') ?? repo.defaultBranch
      if (!repo.branches.has(branch)) return json(404, { message: `No commit found for the ref ${branch}` })
      const file = this.files.get(`${full}@${branch}:${path}`)
      if (!file) return json(404, { message: 'Not Found' })
      const etag = `"${file.sha}"`
      if (headers['If-None-Match'] === etag) return new Response(null, { status: 304, headers: { etag } })
      return json(200, { type: 'file', encoding: 'base64', sha: file.sha, content: encodeBase64(file.text), path }, { etag })
    }
    if (method === 'PUT') {
      if (!token) return json(401, { message: 'Requires authentication' })
      if (!repo.writers.has(token)) return json(403, { message: 'Resource not accessible by personal access token' })
      this.beforePut?.()
      this.beforePut = null
      const branch = typeof body?.branch === 'string' ? body.branch : repo.defaultBranch
      const anyFile = [...this.files.keys()].some(k => k.startsWith(`${full}@`))
      if (!repo.branches.has(branch) && anyFile) return json(422, { message: `Branch ${branch} not found` })
      repo.branches.add(branch)
      const key = `${full}@${branch}:${path}`
      const current = this.files.get(key)
      if (current && body?.sha === undefined) return json(422, { message: 'Invalid request.\n\n"sha" wasn\'t supplied.' })
      if (current && body?.sha !== current.sha) return json(409, { message: `${path} does not match ${String(body?.sha)}` })
      if (!current && body?.sha !== undefined) return json(409, { message: 'sha does not match' })
      const text = decodeBase64(String(body?.content ?? ''))
      const sha = `sha${this.nextSha++}`
      this.files.set(key, { text, sha })
      this.commits.push({ message: String(body?.message), text })
      return json(current ? 200 : 201, { content: { sha, path }, commit: { sha: `c${sha}` } })
    }
    if (method === 'DELETE') {
      if (!token) return json(401, { message: 'Requires authentication' })
      if (!repo.writers.has(token)) return json(403, { message: 'Resource not accessible by personal access token' })
      const branch = typeof body?.branch === 'string' ? body.branch : repo.defaultBranch
      const key = `${full}@${branch}:${path}`
      const current = this.files.get(key)
      if (!current) return json(404, { message: 'Not Found' })
      if (body?.sha === undefined) return json(422, { message: 'Invalid request.\n\n"sha" wasn\'t supplied.' })
      if (body.sha !== current.sha) return json(409, { message: `${path} does not match ${String(body.sha)}` })
      this.files.delete(key)
      this.commits.push({ message: String(body.message), text: '' })
      return json(200, { content: null, commit: { sha: `cdel${this.nextSha++}` } })
    }
    return json(405, { message: 'Method not allowed' })
  }
}

function json(status: number, value: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json', ...headers } })
}

/** 手动推进的定时器 */
export class ManualClock {
  now = 1_700_000_000_000
  private timers: { id: number; at: number; fn: () => void }[] = []
  private nextId = 1

  readonly setTimer = (fn: () => void, ms: number): unknown => {
    const id = this.nextId++
    this.timers.push({ id, at: this.now + ms, fn })
    return id
  }

  readonly clearTimer = (handle: unknown): void => {
    this.timers = this.timers.filter(t => t.id !== handle)
  }

  /** 丢掉全部定时器（后台被关闭） */
  reset(): void {
    this.timers = []
  }

  pending(): number {
    return this.timers.length
  }

  /** 推进时间，按序执行到期的定时器 */
  advance(ms: number): void {
    const until = this.now + ms
    for (;;) {
      const due = this.timers.filter(t => t.at <= until).sort((a, b) => a.at - b.at)[0]
      if (!due) break
      this.timers = this.timers.filter(t => t.id !== due.id)
      this.now = Math.max(this.now, due.at)
      due.fn()
    }
    this.now = until
  }
}
