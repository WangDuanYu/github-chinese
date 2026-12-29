import { describe, expect, it, vi } from 'vitest'
import { fakeBrowser } from 'wxt/testing/fake-browser'
import { createReposService, openGroupsOptionsPage, REPO_CACHE_TTL_MS } from '../../../src/core/groups/background'
import { consumeGroupsSortFocus } from '../../../src/core/groups/config'
import { isGroupsRequest, isReposResponse } from '../../../src/core/groups/messages'
import { detectOrgRepositoriesPage, detectUserRepositoriesPage, pickAdapter } from '../../../src/core/groups/pages'
import { createRepoApi, normalizeGroupsToken, parseLinkNext, toRepoSummary } from '../../../src/core/groups/repos'

function apiRepo(id: number, name: string): Record<string, unknown> {
  return {
    id,
    name,
    full_name: `octo/${name}`,
    owner: { login: 'octo' },
    private: false,
    html_url: `https://github.com/octo/${name}`,
    updated_at: '2026-01-01T00:00:00Z',
    pushed_at: '2026-01-02T00:00:00Z',
    stargazers_count: 3,
    forks_count: 1,
    mirror_url: null
  }
}

function json(body: unknown, init: { status?: number; headers?: Record<string, string> } = {}): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'content-type': 'application/json', ...init.headers }
  })
}

describe('repos：GitHub API（只读）', () => {
  it('toRepoSummary 与 parseLinkNext', () => {
    expect(toRepoSummary(apiRepo(5, 'x'))).toMatchObject({ id: 5, name: 'x', stargazers: 3, forks: 1, mirror: false })
    expect(toRepoSummary({ id: -1 })).toBeNull()
    expect(parseLinkNext('<https://api.github.com/x?page=2>; rel="next", <https://api.github.com/x?page=3>; rel="last"')).toBe(
      'https://api.github.com/x?page=2'
    )
    expect(parseLinkNext(null)).toBeNull()
  })

  it('翻页读取；自己的主页用 /user/repos，他人用 /users/{u}/repos，组织用 /orgs/{o}/repos；只发 GET', async () => {
    const urls: string[] = []
    const fetch = vi.fn(async (url: string, init: RequestInit) => {
      urls.push(url)
      expect(init.method).toBe('GET')
      expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok')
      if (url.includes('page=2')) return json([apiRepo(2, 'b')])
      return json([apiRepo(1, 'a')], { headers: { link: `<${url}&page=2>; rel="next"` } })
    })
    const api = createRepoApi({ token: 'tok', fetch })
    expect((await api.listRepos('Octo', 'user', 'octo')).map(r => r.name)).toEqual(['a', 'b'])
    expect(urls[0]).toContain('/user/repos?affiliation=owner')
    await api.listRepos('someone', 'user', 'octo')
    expect(urls.at(-2)).toContain('/users/someone/repos')
    await api.listRepos('my-org', 'org', 'octo')
    expect(urls.at(-2)).toContain('/orgs/my-org/repos')
  })

  it('没有令牌时不带 Authorization', async () => {
    const fetch = vi.fn(async (_url: string, init: RequestInit) => {
      expect((init.headers as Record<string, string>).Authorization).toBeUndefined()
      return json([])
    })
    await createRepoApi({ token: '', fetch }).listRepos('octo', 'user', null)
    expect(fetch).toHaveBeenCalledOnce()
  })

  it('错误分类：401、限额、404、网络', async () => {
    const api = (res: Response | Error) =>
      createRepoApi({
        token: 't',
        fetch: async () => {
          if (res instanceof Error) throw res
          return res
        }
      })
    await expect(api(json({ message: 'Bad credentials' }, { status: 401 })).whoami()).rejects.toMatchObject({
      info: { kind: 'unauthorized' }
    })
    await expect(api(json({}, { status: 403, headers: { 'x-ratelimit-remaining': '0' } })).whoami()).rejects.toMatchObject({
      info: { kind: 'rate_limited' }
    })
    await expect(api(json({}, { status: 404 })).listRepos('x', 'org', null)).rejects.toMatchObject({ info: { kind: 'not_found' } })
    await expect(api(new TypeError('offline')).whoami()).rejects.toMatchObject({ info: { kind: 'network' } })
  })

  it('令牌写法', () => {
    expect(normalizeGroupsToken(' github_pat_' + 'a'.repeat(30) + ' ')).toBe('github_pat_' + 'a'.repeat(30))
    expect(normalizeGroupsToken('nope')).toBeUndefined()
  })
})

describe('后台的列表服务', () => {
  function setup(token = 'ghp_' + 'x'.repeat(36)) {
    let now = 1_000_000
    const cache = new Map<string, unknown>()
    const fetch = vi.fn(async (url: string) => (url.endsWith('/user') ? json({ login: 'Octo' }) : json([apiRepo(1, 'a')])))
    const service = createReposService({
      token: async () => token,
      fetch,
      now: () => now,
      cache: {
        get: async key => cache.get(key) as never,
        set: async (key, value) => void cache.set(key, value)
      }
    })
    return { service, fetch, cache, advance: (ms: number) => (now += ms) }
  }

  it('有效期内用缓存；force 或过期时重新读取；登录名缓存', async () => {
    const { service, fetch, advance } = setup()
    const first = await service.list('octo', 'user', false)
    expect(first).toMatchObject({ ok: true, data: { fromCache: false, authenticated: true, login: 'Octo' } })
    expect(fetch).toHaveBeenCalledTimes(2) // /user + /user/repos
    expect(await service.list('octo', 'user', false)).toMatchObject({ ok: true, data: { fromCache: true } })
    expect(fetch).toHaveBeenCalledTimes(2)
    await service.list('octo', 'user', true)
    expect(fetch).toHaveBeenCalledTimes(3)
    advance(REPO_CACHE_TTL_MS + 1)
    await service.list('octo', 'user', false)
    expect(fetch).toHaveBeenCalledTimes(4)
  })

  it('缓存键不含令牌本身', async () => {
    const token = 'ghp_' + 'y'.repeat(36)
    const { service, cache } = setup(token)
    await service.list('octo', 'user', false)
    for (const key of cache.keys()) expect(key).not.toContain(token)
  })

  it('匿名读取：不请求 /user', async () => {
    const { service, fetch } = setup('')
    expect(await service.list('octo', 'user', false)).toMatchObject({ ok: true, data: { authenticated: false, login: null } })
    expect(fetch).toHaveBeenCalledOnce()
  })

  it('失败时应答错误', async () => {
    const service = createReposService({
      token: async () => '',
      fetch: async () => json({ message: 'Not Found' }, { status: 404 }),
      now: () => 0,
      cache: { get: async () => undefined, set: async () => undefined }
    })
    const res = await service.list('ghost', 'org', false)
    expect(res).toMatchObject({ ok: false, error: { kind: 'not_found' } })
    expect(isReposResponse(res)).toBe(true)
  })
})

describe('消息与页面识别', () => {
  it('isGroupsRequest 校验字段', () => {
    expect(isGroupsRequest({ type: 'ghp:groups-options' })).toBe(true)
    expect(isGroupsRequest({ type: 'ghp:groups-options', target: 'sort' })).toBe(true)
    expect(isGroupsRequest({ type: 'ghp:groups-options', target: 'other' })).toBe(false)
    expect(isGroupsRequest({ type: 'ghp:groups-repos', owner: 'octo', kind: 'user' })).toBe(true)
    expect(isGroupsRequest({ type: 'ghp:groups-repos', owner: '../x', kind: 'user' })).toBe(false)
    expect(isGroupsRequest({ type: 'ghp:groups-repos', owner: 'octo', kind: 'team' })).toBe(false)
    expect(isGroupsRequest({ type: 'gcn:get-status' })).toBe(false)
  })

  it('个人主页的存储库标签页、组织的存储库页', () => {
    expect(detectUserRepositoriesPage('https://github.com/octo?tab=repositories&q=x')).toEqual({ owner: 'octo', kind: 'user' })
    expect(detectUserRepositoriesPage('https://github.com/octo')).toBeNull()
    expect(detectUserRepositoriesPage('https://github.com/octo/repo?tab=repositories')).toBeNull()
    expect(detectUserRepositoriesPage('https://gist.github.com/octo?tab=repositories')).toBeNull()
    expect(detectOrgRepositoriesPage('https://github.com/orgs/my-org/repositories?q=type:fork')).toEqual({ owner: 'my-org', kind: 'org' })
    expect(detectOrgRepositoriesPage('https://github.com/orgs/my-org/people')).toBeNull()
    expect(pickAdapter('https://github.com/orgs/my-org/repositories')?.adapter.kind).toBe('org')
    expect(pickAdapter('https://github.com/settings')).toBeNull()
  })
})

describe('设置页的快捷入口', () => {
  it('新标签页打不开时用一次性标志把设置页带到分组排序', async () => {
    fakeBrowser.reset()
    vi.spyOn(fakeBrowser.tabs, 'create').mockRejectedValue(new Error('失败'))
    const openOptions = vi.spyOn(fakeBrowser.runtime, 'openOptionsPage').mockResolvedValue(undefined)
    openGroupsOptionsPage('sort')
    await vi.waitFor(() => expect(openOptions).toHaveBeenCalled())
    expect(await consumeGroupsSortFocus()).toBe(true)
    // 读到即清除，下次打开设置页不会误跳
    expect(await consumeGroupsSortFocus()).toBe(false)
  })

  it('新标签页能打开时不写标志', async () => {
    fakeBrowser.reset()
    const create = vi.spyOn(fakeBrowser.tabs, 'create').mockResolvedValue({} as never)
    openGroupsOptionsPage('sort')
    await vi.waitFor(() => expect(create).toHaveBeenCalled())
    expect(await consumeGroupsSortFocus()).toBe(false)
  })
})
