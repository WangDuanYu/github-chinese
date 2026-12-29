import type { GroupsStorageConfig } from '../../../src/core/groups/config'
import { EXPORT_FORMAT, type OwnerGroups } from '../../../src/core/groups/model'
import { decodeBase64, encodeBase64 } from '../../../src/core/groups/repo-api'
import { BACKUPS_KEY, createRepoGroupStore, localKey, readBackupsValue, STATUS_KEY } from '../../../src/core/groups/repo-store'
import {
  COMMIT_MESSAGE,
  COMMIT_MESSAGE_CLEAR,
  COMMIT_MESSAGE_CREATE,
  createRepoSyncEngine,
  parseRemote,
  serializeOwners,
  type RepoSyncEngine
} from '../../../src/core/groups/repo-sync'
import type { RepoSyncStatus } from '../../../src/core/groups/repo-store'
import { FakeGitHub, ManualClock } from './fake-github'
import { memoryStorage, sequentialIds } from './memory-storage'

const TOKEN = `github_pat_${'w'.repeat(82)}`
const READ_TOKEN = `github_pat_${'r'.repeat(82)}`
const REPO = 'octo/github-groups-config'

interface Setup {
  readonly gh: FakeGitHub
  readonly clock: ManualClock
  readonly mem: ReturnType<typeof memoryStorage>
  readonly engine: RepoSyncEngine
  readonly store: ReturnType<typeof createRepoGroupStore>
  readonly settings: { value: GroupsStorageConfig }
  readonly token: { value: string }
  /** 推进时间并等同步做完 */
  advance(ms: number): Promise<void>
  status(): Promise<RepoSyncStatus>
  /** 同一 storage.local 上新建引擎（模拟后台重启、浏览器重启） */
  restart(): RepoSyncEngine
}

function setup(options: { token?: string; repo?: string; gh?: FakeGitHub; mem?: ReturnType<typeof memoryStorage> } = {}): Setup {
  const gh = options.gh ?? new FakeGitHub()
  if (!options.gh) {
    gh.addRepo(REPO, { writers: new Set([TOKEN]), readers: new Set([READ_TOKEN]) })
    gh.logins.set(TOKEN, 'octo')
    gh.logins.set(READ_TOKEN, 'octo')
  }
  const clock = new ManualClock()
  const mem = options.mem ?? memoryStorage()
  const settings = {
    value: { backend: 'config-repo', repo: options.repo ?? '', path: 'groups.json', branch: 'main' } as GroupsStorageConfig
  }
  const token = { value: options.token ?? TOKEN }
  const make = (): RepoSyncEngine =>
    createRepoSyncEngine({
      local: mem.local,
      fetch: gh.fetch,
      token: async () => token.value,
      settings: async () => settings.value,
      now: () => clock.now,
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
      pullIntervalMs: 0
    })
  let engine = make()
  const client = {
    kick: () => engine.kick(),
    pull: () => void engine.pull(),
    clearAll: () => engine.clearAll()
  }
  const store = createRepoGroupStore({ local: mem.local, onChanged: mem.events, client, newId: sequentialIds() })
  const flush = async (): Promise<void> => {
    for (let i = 0; i < 5; i++) {
      await engine.idle()
      await new Promise(resolve => setTimeout(resolve, 0))
    }
  }
  return {
    gh,
    clock,
    mem,
    get engine() {
      return engine
    },
    store,
    settings,
    token,
    async advance(ms) {
      await flush()
      clock.advance(ms)
      await flush()
    },
    status: () => engine.status(),
    restart() {
      clock.reset()
      engine = make()
      return engine
    }
  }
}

const exportText = (owners: Record<string, OwnerGroups>): string =>
  `${JSON.stringify({ format: EXPORT_FORMAT, version: 2, exportedAt: '2026-11-27T00:00:00.000Z', owners }, null, 2)}\n`

const ownersOf = (gh: FakeGitHub): Record<string, OwnerGroups> => gh.json(REPO).owners as Record<string, OwnerGroups>

describe('配置仓库后端（RepoStore）', () => {
  it('base64 编解码保留中文', () => {
    expect(decodeBase64(encodeBase64('前端 / Web ✓'))).toBe('前端 / Web ✓')
  })

  it('首次创建：远端文件不存在时新建，格式同导出文件（version 2、缩进、排序）', async () => {
    const t = setup()
    const { id } = await t.store.createGroup('octo', '前端')
    await t.store.moveRepos('octo', [42, 7], id)
    expect(t.gh.puts()).toHaveLength(0)
    await t.advance(2000)
    const puts = t.gh.puts()
    expect(puts).toHaveLength(1)
    expect(puts[0]?.body?.sha).toBeUndefined()
    expect(puts[0]?.body?.branch).toBe('main')
    expect(t.gh.commits[0]?.message).toBe(COMMIT_MESSAGE_CREATE)
    const text = t.gh.getFile(REPO)?.text ?? ''
    expect(text).toContain('\n  "format": "github-repository-groups"')
    expect(text.endsWith('\n')).toBe(true)
    const file = t.gh.json(REPO)
    expect(file.version).toBe(2)
    expect(Object.keys((file.owners as Record<string, OwnerGroups>).octo?.assign ?? {})).toEqual(['7', '42'])
    const status = await t.status()
    expect(status).toMatchObject({ repo: REPO, pending: 0, error: null, readOnly: false })
    expect(status.lastSyncAt).toBe(t.clock.now)
    // 默认仓库：令牌的登录名 + github-groups-config
    expect(t.gh.calls.some(c => c.path === '/user')).toBe(true)
  })

  it('只调整顺序也写入 groups.json，另一台设备拉取后保持顺序', async () => {
    const t = setup()
    const a = await t.store.createGroup('octo', 'A')
    const b = await t.store.createGroup('octo', 'B')
    await t.advance(2000)
    await t.store.apply('octo', [{ op: 'reorder', id: b.id, target: a.id, side: 'before' }])
    await t.advance(2000)
    expect(ownersOf(t.gh).octo?.groups.map(g => g.name)).toEqual(['B', 'A'])
    const other = setup({ gh: t.gh })
    await other.engine.pull()
    expect((await other.store.load('octo')).groups.map(g => g.name)).toEqual(['B', 'A'])
  })

  it('写入防抖：2 秒内的多次改动合并成一次提交，提交信息为「groups: 更新分组」', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    expect(t.gh.puts()).toHaveLength(1)
    const { id } = await t.store.createGroup('octo', 'B')
    await t.advance(500)
    await t.store.moveRepos('octo', [1], id)
    await t.advance(1000)
    await t.store.renameGroup('octo', id, 'B2')
    await t.advance(1999)
    expect(t.gh.puts()).toHaveLength(1)
    await t.advance(1)
    expect(t.gh.puts()).toHaveLength(2)
    expect(t.gh.commits[1]?.message).toBe(COMMIT_MESSAGE)
    expect(ownersOf(t.gh).octo?.groups.map(g => g.name)).toEqual(['A', 'B2'])
    expect(t.gh.puts()[1]?.body?.sha).toBe('sha1')
  })

  it('sha 冲突（409）：重新拉取，按条目三方合并两边的改动后再写入', async () => {
    const t = setup()
    const a = await t.store.createGroup('octo', 'A')
    await t.store.moveRepos('octo', [1], a.id)
    await t.advance(2000)
    // 另一设备在本机拉取之后、写入之前写入了：新增分组 R、存储库 2 归入 A
    t.gh.beforePut = () => {
      const remote = ownersOf(t.gh)
      const octo = remote.octo as OwnerGroups
      t.gh.setFile(
        REPO,
        exportText({ octo: { groups: [...octo.groups, { id: 'remote001', name: 'R' }], assign: { ...octo.assign, '2': a.id } } })
      )
    }
    const l = await t.store.createGroup('octo', 'L')
    await t.store.moveRepos('octo', [3], l.id)
    await t.advance(2000)
    const puts = t.gh.puts()
    expect(puts).toHaveLength(3)
    const merged = ownersOf(t.gh).octo as OwnerGroups
    expect(merged.groups.map(g => g.name).sort()).toEqual(['A', 'L', 'R'])
    expect(merged.assign).toEqual({ '1': a.id, '2': a.id, '3': l.id })
    // 本地副本也合并了远端的改动；没有冲突、没有备份
    expect((await t.store.load('octo')).groups.map(g => g.name).sort()).toEqual(['A', 'L', 'R'])
    expect(readBackupsValue((await t.mem.local.get(BACKUPS_KEY))[BACKUPS_KEY])).toEqual([])
    expect((await t.status()).error).toBeNull()
  })

  it('422（存在时不带 sha）也按冲突处理', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    // 本机还没同步过时远端被另一设备创建：首次 PUT 不带 sha → 422 → 重新拉取合并
    t.gh.beforePut = () => t.gh.setFile(REPO, exportText({ hubot: { groups: [{ id: 'hubot001', name: 'H' }], assign: {} } }))
    await t.advance(2000)
    expect(Object.keys(ownersOf(t.gh)).sort()).toEqual(['hubot', 'octo'])
    expect((await t.status()).error).toBeNull()
  })

  it('无法自动合并：以远端为准，本地版本存为备份并提示', async () => {
    const t = setup()
    const a = await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    // 远端（GitHub 上手改）把 A 改名为 Remote，本机改名为 Local
    t.gh.setFile(REPO, exportText({ octo: { groups: [{ id: a.id, name: 'Remote' }], assign: {} } }))
    await t.store.renameGroup('octo', a.id, 'Local')
    const notices: string[] = []
    await t.advance(2000)
    expect((await t.store.load('octo')).groups.map(g => g.name)).toEqual(['Remote'])
    expect(ownersOf(t.gh).octo?.groups.map(g => g.name)).toEqual(['Remote'])
    const backups = readBackupsValue((await t.mem.local.get(BACKUPS_KEY))[BACKUPS_KEY])
    expect(backups).toHaveLength(1)
    expect(backups[0]?.owner).toBe('octo')
    expect(backups[0]?.state.groups.map(g => g.name)).toEqual(['Local'])
    const status = await t.status()
    expect(status.notice).toContain('无法自动合并')
    expect(status.pending).toBe(0)
    expect(notices).toEqual([])
  })

  it('在 GitHub 上手改：下次拉取时按 sha 变化识别并采用，通知订阅者', async () => {
    const t = setup()
    const a = await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    const changed: string[][] = []
    t.store.subscribe(owners => changed.push([...owners]))
    t.gh.setFile(REPO, exportText({ octo: { groups: [{ id: a.id, name: '手改的名字' }], assign: { '9': a.id } } }))
    await t.store.load('octo')
    await t.advance(0)
    expect((await t.store.load('octo')).groups[0]?.name).toBe('手改的名字')
    expect((await t.store.load('octo')).assign).toEqual({ '9': a.id })
    expect(changed).toContainEqual(['octo'])
    // 远端没变时带 If-None-Match，304 不重新解析
    const before = t.gh.calls.length
    await t.store.load('octo')
    await t.advance(0)
    const get = t.gh.calls.slice(before).find(c => c.path.includes('/contents/'))
    expect(get?.headers['If-None-Match']).toMatch(/^"sha\d+"$/)
    // 采用远端后与远端相同，不需要写回
    await t.advance(5000)
    expect(t.gh.puts()).toHaveLength(1)
  })

  it('手改出现 JSON 错误：不覆盖远端，给出中文错误；修正后恢复同步', async () => {
    const t = setup()
    const a = await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    t.gh.setFile(REPO, '{ "format": "github-repository-groups", ')
    await t.store.renameGroup('octo', a.id, 'B')
    await t.advance(2000)
    expect(t.gh.puts()).toHaveLength(1)
    expect(t.gh.getFile(REPO)?.text).toBe('{ "format": "github-repository-groups", ')
    const status = await t.status()
    expect(status.error?.kind).toBe('invalid_remote')
    expect(status.error?.message).toContain('不是有效的 JSON')
    expect(status.error?.message).toContain('未覆盖远端')
    expect(status.nextRetryAt).toBeNull()
    expect((await t.store.load('octo')).groups[0]?.name).toBe('B')
    // 结构不符（分组 ID 不合规）同样不覆盖
    t.gh.setFile(REPO, exportText({ octo: { groups: [{ id: 'Bad ID', name: 'x' }], assign: {} } }))
    expect((await t.engine.syncNow()).error?.message).toContain('不是有效的分组文件')
    // 修正后：三方合并（基准仍是上次成功同步的版本），本机的改名写入
    t.gh.setFile(REPO, exportText({ octo: { groups: [{ id: a.id, name: 'A' }], assign: { '5': a.id } } }))
    const fixed = await t.engine.syncNow()
    expect(fixed.error).toBeNull()
    expect(ownersOf(t.gh).octo).toEqual({ groups: [{ id: a.id, name: 'B' }], assign: { '5': a.id } })
  })

  it('网络失败：指数退避重试（5 秒、10 秒…），成功后清零', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    await t.advance(0)
    t.gh.failures.push('network', 'network')
    await t.advance(2000)
    let status = await t.status()
    expect(status.error?.kind).toBe('network')
    expect(status.attempts).toBe(1)
    expect(status.nextRetryAt).toBe(t.clock.now + 5000)
    expect(status.pending).toBe(1)
    await t.advance(5000)
    status = await t.status()
    expect(status.attempts).toBe(2)
    expect(status.nextRetryAt).toBe(t.clock.now + 10_000)
    await t.advance(9999)
    expect(t.gh.puts()).toHaveLength(0)
    await t.advance(1)
    status = await t.status()
    expect(status).toMatchObject({ error: null, attempts: 0, nextRetryAt: null, pending: 0 })
    expect(t.gh.puts()).toHaveLength(1)
  })

  it('5xx 与限额同样重试；退避上限 30 分钟', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    await t.advance(0)
    t.gh.failures.push(...Array<number>(12).fill(502))
    await t.advance(2000)
    expect((await t.status()).error?.kind).toBe('server')
    for (let i = 0; i < 11; i++) await t.advance(30 * 60 * 1000)
    const status = await t.status()
    expect(status.nextRetryAt! - t.clock.now).toBeLessThanOrEqual(30 * 60 * 1000)
    await t.advance(30 * 60 * 1000)
    expect((await t.status()).error).toBeNull()
  })

  it('浏览器重启后继续：待写的改动在 storage.local 里，新的引擎 resume 后写入', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    // 防抖到期前后台被关闭：定时器丢失
    t.restart()
    await t.advance(5000)
    expect(t.gh.puts()).toHaveLength(0)
    await t.engine.resume()
    await t.advance(2000)
    expect(t.gh.puts()).toHaveLength(1)
    expect(ownersOf(t.gh).octo?.groups.map(g => g.name)).toEqual(['A'])
  })

  it('重启时退避尚未到期：按记录的时间重试', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    await t.advance(0)
    t.gh.failures.push('network')
    await t.advance(2000)
    const retryAt = (await t.status()).nextRetryAt!
    t.restart()
    await t.engine.resume()
    await t.advance(retryAt - t.clock.now - 1)
    expect(t.gh.puts()).toHaveLength(0)
    await t.advance(1)
    expect(t.gh.puts()).toHaveLength(1)
  })

  it('空数据保护：本地为空而远端非空时不写入；「删除全部」后才写入空数据', async () => {
    const t = setup()
    const a = await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    await t.store.deleteGroup('octo', a.id)
    await t.advance(2000)
    expect(t.gh.puts()).toHaveLength(1)
    expect(ownersOf(t.gh).octo?.groups).toHaveLength(1)
    const status = await t.status()
    expect(status.error?.kind).toBe('empty_guard')
    expect(status.error?.message).toContain('删除全部分组')
    expect(status.pending).toBe(1)
    expect(await t.store.clearAll()).toBe(0)
    await t.advance(0)
    expect(t.gh.puts()).toHaveLength(2)
    expect(t.gh.commits[1]?.message).toBe(COMMIT_MESSAGE_CLEAR)
    expect(ownersOf(t.gh)).toEqual({})
    expect((await t.status()).error).toBeNull()
  })

  it('「删除全部」：本机从未同步过、远端有数据时也写入空数据（不被合并找回）', async () => {
    const t = setup()
    t.gh.setFile(REPO, exportText({ octo: { groups: [{ id: 'remote001', name: 'R' }], assign: {} } }))
    await t.store.clearAll()
    await t.advance(0)
    expect(ownersOf(t.gh)).toEqual({})
    expect(await t.store.listOwners()).toEqual([])
  })

  it('仓库不存在：清晰的中文错误，本地数据保留，不重试', async () => {
    const t = setup({ repo: 'octo/missing-repo' })
    await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    const status = await t.status()
    expect(status.error?.kind).toBe('repo_not_found')
    expect(status.error?.message).toContain('找不到配置仓库 octo/missing-repo')
    expect(status.nextRetryAt).toBeNull()
    expect((await t.store.load('octo')).groups.map(g => g.name)).toEqual(['A'])
  })

  it('令牌无写权限（403）：说明需要 Contents 读写权限，本地数据保留', async () => {
    const t = setup({ token: READ_TOKEN })
    await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    const status = await t.status()
    expect(status.error?.kind).toBe('forbidden')
    expect(status.error?.message).toContain('Contents：Read and write')
    expect(status.pending).toBe(1)
    expect((await t.store.load('octo')).groups.map(g => g.name)).toEqual(['A'])
  })

  it('令牌无效（401）', async () => {
    const t = setup({ token: `github_pat_${'x'.repeat(82)}`, repo: REPO })
    await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    const status = await t.status()
    expect(status.error?.kind).toBe('unauthorized')
    expect(status.error?.message).toContain('令牌无效或已过期')
    expect((await t.store.load('octo')).groups.map(g => g.name)).toEqual(['A'])
  })

  it('分支不存在：提示改分支', async () => {
    const t = setup({ repo: REPO })
    t.gh.setFile(REPO, exportText({}))
    t.settings.value = { ...t.settings.value, branch: 'nope' }
    await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    const status = await t.status()
    expect(status.error?.kind).toBe('branch_not_found')
    expect(status.error?.message).toContain('没有分支「nope」')
  })

  it('公开仓库无令牌：匿名读取远端，写入时只读提示，改动留在本机；填了令牌后写入', async () => {
    const t = setup({ token: '', repo: REPO })
    t.gh.setFile(REPO, exportText({ octo: { groups: [{ id: 'remote001', name: 'R' }], assign: { '1': 'remote001' } } }))
    await t.store.load('octo')
    await t.advance(0)
    expect((await t.store.load('octo')).groups.map(g => g.name)).toEqual(['R'])
    expect(t.gh.calls.every(c => c.headers.Authorization === undefined)).toBe(true)
    await t.store.createGroup('octo', 'L')
    await t.advance(2000)
    let status = await t.status()
    expect(status.readOnly).toBe(true)
    expect(status.error?.kind).toBe('no_token')
    expect(status.pending).toBe(1)
    expect(t.gh.puts()).toHaveLength(0)
    t.token.value = TOKEN
    t.engine.kick()
    await t.advance(2000)
    status = await t.status()
    expect(status).toMatchObject({ readOnly: false, error: null, pending: 0 })
    expect(ownersOf(t.gh).octo?.groups.map(g => g.name)).toEqual(['R', 'L'])
  })

  it('私有仓库无令牌：报找不到仓库（无权访问）', async () => {
    const gh = new FakeGitHub()
    gh.addRepo(REPO, { private: true, writers: new Set([TOKEN]) })
    const t = setup({ gh, token: '', repo: REPO })
    const status = await t.engine.syncNow()
    expect(status.error?.kind).toBe('repo_not_found')
    expect(status.error?.message).toContain('令牌无权访问')
  })

  it('没有仓库也没有令牌：提示填写', async () => {
    const t = setup({ token: '' })
    const status = await t.engine.syncNow()
    expect(status.error?.kind).toBe('no_repo')
  })

  it('远端文件被删除：用本机数据重新创建并提示', async () => {
    const t = setup()
    await t.store.createGroup('octo', 'A')
    await t.advance(2000)
    t.gh.files.clear()
    t.gh.setFile(REPO, '{}', 'other.json')
    const status = await t.engine.syncNow()
    expect(status.notice).toContain('已不存在')
    expect(ownersOf(t.gh).octo?.groups.map(g => g.name)).toEqual(['A'])
  })

  it('不是配置仓库后端时什么也不做', async () => {
    const t = setup()
    t.settings.value = { ...t.settings.value, backend: 'chrome-sync' }
    await t.store.createGroup('octo', 'A')
    await t.advance(5000)
    expect(t.gh.calls).toHaveLength(0)
  })

  it('迁移：probe 查看远端；adopt 合并（冲突以远端为准并备份）或覆盖', async () => {
    const t = setup()
    t.gh.setFile(
      REPO,
      exportText({
        octo: { groups: [{ id: 'remote001', name: 'R' }], assign: {} },
        hubot: { groups: [{ id: 'hubot001', name: 'H' }], assign: {} }
      })
    )
    const settings = { repo: REPO, path: 'groups.json', branch: 'main' }
    const probe = await t.engine.probe(settings)
    expect(probe.ok && probe.data).toMatchObject({ exists: true, owners: 2, groups: 2, canWrite: true, private: false })
    const mine = {
      octo: { groups: [{ id: 'remote001', name: 'Mine' }], assign: {} },
      me: { groups: [{ id: 'me000001', name: 'M' }], assign: {} }
    }
    const merged = await t.engine.adopt(settings, mine, 'merge')
    expect(merged.ok).toBe(true)
    expect(Object.keys(ownersOf(t.gh)).sort()).toEqual(['hubot', 'me', 'octo'])
    expect(ownersOf(t.gh).octo?.groups[0]?.name).toBe('R')
    expect(readBackupsValue((await t.mem.local.get(BACKUPS_KEY))[BACKUPS_KEY])[0]?.owner).toBe('octo')
    const overwritten = await t.engine.adopt(settings, { me: mine.me }, 'overwrite')
    expect(overwritten.ok).toBe(true)
    expect(Object.keys(ownersOf(t.gh))).toEqual(['me'])
    expect(await t.store.listOwners()).toEqual(['me'])
  })

  it('迁移到无权限的仓库：返回错误，不改动远端', async () => {
    const t = setup({ token: READ_TOKEN })
    const result = await t.engine.adopt(
      { repo: REPO, path: 'groups.json', branch: 'main' },
      { octo: { groups: [{ id: 'g0000001', name: 'A' }], assign: {} } },
      'overwrite'
    )
    expect(result.ok).toBe(false)
    expect(!result.ok && result.error.kind).toBe('forbidden')
    expect(t.gh.getFile(REPO)).toBeUndefined()
  })

  it('其他标签页的改动经 storage.onChanged 通知；状态存在 storage.local', async () => {
    const t = setup()
    const seen: string[][] = []
    t.store.subscribe(owners => seen.push([...owners]))
    await t.mem.local.set({ [localKey('Hubot')]: { groups: [{ id: 'hubot001', name: 'H' }], assign: {} } })
    expect(seen).toEqual([['hubot']])
    await t.advance(0)
    expect((await t.mem.local.get(STATUS_KEY))[STATUS_KEY]).toBeUndefined()
    await t.engine.syncNow()
    expect((await t.mem.local.get(STATUS_KEY))[STATUS_KEY]).toMatchObject({ repo: REPO })
    expect(t.store.kind).toBe('config-repo')
    expect(t.store.capabilities.remote).toBe(true)
  })
})

describe('序列化与远端校验', () => {
  it('serializeOwners 与 parseRemote 往返一致；无效内容抛中文错误', () => {
    const owners = {
      b: {
        groups: [
          { id: 'g0000002', name: '子', parent: 'g0000001' },
          { id: 'g0000001', name: '父' }
        ],
        assign: { '10': 'g0000002', '2': 'g0000001' }
      }
    }
    const text = serializeOwners(owners, new Date('2026-11-27T00:00:00Z'))
    const parsed = parseRemote(text, 'groups.json')
    expect(parsed.b?.assign).toEqual({ '2': 'g0000001', '10': 'g0000002' })
    expect(() => parseRemote('[', 'groups.json')).toThrow(/不是有效的 JSON/)
    expect(() => parseRemote('{"format":"x"}', 'groups.json')).toThrow(/不是有效的分组文件/)
  })
})
