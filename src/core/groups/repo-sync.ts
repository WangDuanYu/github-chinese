/**
 * 配置仓库的同步引擎（只在后台运行，令牌、网络请求都只在这里）。
 *
 * 一次同步（cycle）：
 * 1. 拉取：GET 远端文件（带 ETag，未变化时 304）；sha 与上次同步的基准相同即远端没变。
 *    远端变了（其他设备、在 GitHub 上手改）：校验 JSON 与分组结构（parseImport，与导入相同的规则），
 *    无效时不覆盖、报 invalid_remote；有效时以基准做三方合并（repo-merge.ts），合并结果写回本地副本。
 *    无法自动合并的所有者以远端为准，本地版本存为备份并提示。
 * 2. 推送：本地与远端不同时，先校验（序列化后再按导入规则解析，须与本地相同），本地为空而远端非空时拒绝（除非「删除全部」），
 *    再 PUT（带 sha）；409 / 422 sha 冲突时回到第 1 步重新拉取合并，最多 3 次。
 * 改动防抖 2 秒合并成一次提交；网络、5xx、限额错误按指数退避重试（定时器 + chrome.alarms，浏览器重启后由 resume 继续）。
 * 全部步骤串行执行
 */
import type { GroupsStorageConfig, RepoSettings } from './config'
import { DEFAULT_CONFIG_REPO_NAME, normalizeGithubLogin } from './config'
import { buildExport, parseImport, type OwnerGroups } from './model'
import {
  createContentsApi,
  RepoSyncError,
  RETRYABLE,
  targetKey,
  targetName,
  type ContentsApi,
  type RepoSyncErrorInfo,
  type RepoTarget
} from './repo-api'
import { changedOwners, compactOwners, mergeOwners, sameOwners, type OwnersMap } from './repo-merge'
import {
  BACKUPS_KEY,
  BASE_KEY,
  EMPTY_STATUS,
  LOCAL_PREFIX,
  localKey,
  readBackupsValue,
  readLocalOwners,
  readStatusValue,
  replaceLocalOwners,
  REPO_KEY_PREFIX,
  STATUS_KEY,
  type RepoBackup,
  type RepoBase,
  type RepoSyncStatus
} from './repo-store'
import type { RepoFetch } from './repos'
import type { StorageAreaLike } from './sync-store'
import { parseTokenFile, TokenCryptoError, tokenFilePath } from './token-crypto'

/** 本地数据须整体覆盖远端（「删除全部」、迁移时选「覆盖」）：下次同步不合并，直接写入（允许空数据） */
export const OVERWRITE_KEY = `${REPO_KEY_PREFIX}overwrite`

export const COMMIT_MESSAGE = 'groups: 更新分组'
export const COMMIT_MESSAGE_CREATE = 'groups: 新建分组配置'
export const COMMIT_MESSAGE_CLEAR = 'groups: 删除全部分组'
export const COMMIT_MESSAGE_TOKEN_SAVE = 'groups: 保存加密令牌'
export const COMMIT_MESSAGE_TOKEN_DELETE = 'groups: 删除加密令牌'

export const DEBOUNCE_MS = 2000
/** 读取时顺便拉取的最短间隔 */
export const PULL_INTERVAL_MS = 5000
export const RETRY_BASE_MS = 5000
export const RETRY_MAX_MS = 30 * 60 * 1000
/** sha 冲突后重新拉取合并的次数 */
export const CONFLICT_RETRIES = 3
export const BACKUPS_MAX = 20

export interface RepoEngineDeps {
  readonly local: StorageAreaLike
  readonly fetch: RepoFetch
  readonly token: () => Promise<string>
  readonly settings: () => Promise<GroupsStorageConfig>
  /** 在 github.com 页面上看到的登录名（没有令牌、仓库栏留空时用）；可省略 */
  readonly seenLogin?: () => Promise<string>
  readonly now?: () => number
  readonly setTimer?: (fn: () => void, ms: number) => unknown
  readonly clearTimer?: (handle: unknown) => void
  /** 浏览器重启、后台休眠后仍会触发的重试（chrome.alarms）；可省略 */
  readonly alarm?: { set(when: number): void; clear(): void }
  readonly debounceMs?: number
  readonly pullIntervalMs?: number
  readonly retryBaseMs?: number
  readonly retryMaxMs?: number
  readonly baseUrl?: string
}

export interface RepoProbe {
  readonly repo: string
  readonly exists: boolean
  readonly owners: number
  readonly groups: number
  readonly private: boolean | null
  readonly canWrite: boolean
  readonly readOnly: boolean
  readonly data: OwnersMap
}

/** 配置仓库中的加密令牌文件（token.enc.json，与分组文件同目录） */
export interface TokenFileInfo {
  readonly repo: string
  readonly path: string
  readonly branch: string
  readonly exists: boolean
  /** 文件内容（只含密文与参数；设置页用口令解密） */
  readonly text: string | null
  readonly sha: string | null
  /** 有令牌且对仓库有写权限 */
  readonly canWrite: boolean
  readonly readOnly: boolean
}

export interface TokenWriteResult {
  readonly repo: string
  readonly path: string
  readonly branch: string
  readonly sha: string | null
}

export type EngineResult<T> = { readonly ok: true; readonly data: T } | { readonly ok: false; readonly error: RepoSyncErrorInfo }

export type AdoptMode = 'merge' | 'overwrite'

export interface RepoSyncEngine {
  /** 本地有改动：防抖后同步 */
  kick(): void
  /** 页面读取时顺便拉取（限频；只拉取合并，待写的改动经防抖推送） */
  pull(): Promise<void>
  /** 立即同步（忽略限频与退避） */
  syncNow(): Promise<RepoSyncStatus>
  /** 后台启动时：有待写或待重试的就安排同步 */
  resume(): Promise<void>
  /** chrome.alarms 触发的重试 */
  onAlarm(): Promise<void>
  /** 删除全部：清空本地副本并把空数据写入远端 */
  clearAll(): Promise<number>
  /** 测试连接、迁移前查看远端 */
  probe(settings: RepoSettings): Promise<EngineResult<RepoProbe>>
  /** 迁移：把 data 作为本地数据接入配置仓库（merge：与远端三方合并；overwrite：覆盖远端），并立即同步 */
  adopt(settings: RepoSettings, data: OwnersMap, mode: AdoptMode): Promise<EngineResult<RepoSyncStatus>>
  status(): Promise<RepoSyncStatus>
  /** 读取加密令牌文件（公开仓库可匿名读取） */
  readTokenFile(settings: RepoSettings): Promise<EngineResult<TokenFileInfo>>
  /** 写入加密令牌文件：text 须是有效的加密文件，且不含当前令牌的明文 */
  writeTokenFile(settings: RepoSettings, text: string): Promise<EngineResult<TokenWriteResult>>
  /** 删除加密令牌文件（不存在时也算成功，sha 为 null） */
  deleteTokenFile(settings: RepoSettings): Promise<EngineResult<TokenWriteResult>>
  /** 测试用：等全部排队的同步做完 */
  idle(): Promise<void>
}

/** 写入远端的文件内容：导出格式（version 2），所有者、归属排好序，2 空格缩进，便于 diff */
export function serializeOwners(owners: OwnersMap, now: Date): string {
  const sorted: OwnersMap = {}
  for (const key of Object.keys(owners).sort()) {
    const state = owners[key]
    if (!state) continue
    const assign: Record<string, string> = {}
    for (const repo of Object.keys(state.assign).sort((a, b) => Number(a) - Number(b))) assign[repo] = state.assign[repo] as string
    sorted[key] = {
      groups: state.groups.map(g => (g.parent === undefined ? { id: g.id, name: g.name } : { id: g.id, name: g.name, parent: g.parent })),
      assign
    }
  }
  return `${JSON.stringify(buildExport(sorted, now), null, 2)}\n`
}

/** 解析远端文件：JSON 错误、结构不符时抛 invalid_remote（不覆盖远端） */
export function parseRemote(text: string, path: string): OwnersMap {
  const hint = '已保留本机数据，未覆盖远端。请在 GitHub 上修正该文件（或回退到上一个提交）后点「立即同步」。'
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch (error) {
    throw new RepoSyncError(
      'invalid_remote',
      `配置仓库中的 ${path} 不是有效的 JSON（${error instanceof Error ? error.message : String(error)}）。${hint}`
    )
  }
  const parsed = parseImport(raw)
  if (!parsed.ok) throw new RepoSyncError('invalid_remote', `配置仓库中的 ${path} 不是有效的分组文件：${parsed.error}${hint}`)
  return compactOwners(parsed.owners)
}

function toInfo(error: unknown): RepoSyncErrorInfo {
  if (error instanceof RepoSyncError) return error.info
  return { kind: 'other', message: error instanceof Error ? error.message : String(error) }
}

interface Remote {
  readonly absent: boolean
  readonly owners: OwnersMap
  readonly sha: string | null
  readonly etag: string | null
}

export function createRepoSyncEngine(deps: RepoEngineDeps): RepoSyncEngine {
  const { local } = deps
  const now = deps.now ?? (() => Date.now())
  const setTimer = deps.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms))
  const clearTimer = deps.clearTimer ?? ((handle: unknown) => clearTimeout(handle as ReturnType<typeof setTimeout>))
  const debounceMs = deps.debounceMs ?? DEBOUNCE_MS
  const pullIntervalMs = deps.pullIntervalMs ?? PULL_INTERVAL_MS
  const retryBaseMs = deps.retryBaseMs ?? RETRY_BASE_MS
  const retryMaxMs = deps.retryMaxMs ?? RETRY_MAX_MS

  const logins = new Map<string, string>()
  let debounceTimer: unknown
  let retryTimer: unknown
  let lastPullAt = -Infinity
  let chain: Promise<unknown> = Promise.resolve()
  const serialized = <T>(fn: () => Promise<T>): Promise<T> => {
    const run = chain.then(fn)
    chain = run.catch(() => undefined)
    return run
  }

  // ---- 存储 ----

  async function readStatus(): Promise<RepoSyncStatus> {
    return readStatusValue((await local.get(STATUS_KEY))[STATUS_KEY])
  }
  async function writeStatus(patch: Partial<RepoSyncStatus>): Promise<RepoSyncStatus> {
    const next = { ...(await readStatus()), ...patch }
    await local.set({ [STATUS_KEY]: next })
    return next
  }
  async function readBase(): Promise<RepoBase | null> {
    const value = (await local.get(BASE_KEY))[BASE_KEY] as RepoBase | undefined
    return value && value.v === 1 && typeof value.target === 'string' && typeof value.owners === 'object' ? value : null
  }
  async function writeBase(base: RepoBase): Promise<void> {
    await local.set({ [BASE_KEY]: base })
  }
  async function overwriteIntent(): Promise<boolean> {
    return (await local.get(OVERWRITE_KEY))[OVERWRITE_KEY] !== undefined
  }
  async function addBackups(entries: RepoBackup[]): Promise<void> {
    if (entries.length === 0) return
    const before = readBackupsValue((await local.get(BACKUPS_KEY))[BACKUPS_KEY])
    await local.set({ [BACKUPS_KEY]: [...entries, ...before].slice(0, BACKUPS_MAX) })
  }

  /** 只改动与之前不同的所有者键：其他标签页同时改别的帐户不受影响 */
  async function writeLocalChanges(before: OwnersMap, after: OwnersMap): Promise<void> {
    const changed = changedOwners(before, after)
    const set: Record<string, unknown> = {}
    const remove: string[] = []
    for (const owner of changed) {
      const state = after[owner]
      if (state) set[localKey(owner)] = state
      else remove.push(localKey(owner))
    }
    if (Object.keys(set).length > 0) await local.set(set)
    if (remove.length > 0) await local.remove(remove)
  }

  // ---- 远端 ----

  async function resolveTarget(settings: RepoSettings, token: string, api: ContentsApi): Promise<RepoTarget> {
    let full = settings.repo
    if (!full) {
      if (!token) {
        // 没有令牌：用页面上看到的登录名（公开仓库可匿名读，如检查加密令牌）
        const seen = normalizeGithubLogin(await (deps.seenLogin?.() ?? Promise.resolve('')).catch(() => ''))
        if (!seen) {
          throw new RepoSyncError(
            'no_repo',
            '还不知道你的 GitHub 帐户：请先打开一次 github.com（已登录），或在设置页填写仓库（owner/name）或令牌。'
          )
        }
        const [owner = '', repo = ''] = `${seen}/${DEFAULT_CONFIG_REPO_NAME}`.split('/')
        return { owner, repo, path: settings.path, branch: settings.branch }
      }
      let login = logins.get(token)
      if (login === undefined) {
        login = await api.whoami()
        logins.set(token, login)
      }
      full = `${login}/${DEFAULT_CONFIG_REPO_NAME}`
    }
    const [owner = '', repo = ''] = full.split('/')
    return { owner, repo, path: settings.path, branch: settings.branch }
  }

  async function fetchRemote(api: ContentsApi, target: RepoTarget, base: RepoBase | null): Promise<Remote> {
    const read = await api.readFile(target, base?.sha ? base.etag : null)
    if (read.kind === 'not_modified' && base) return { absent: false, owners: base.owners, sha: base.sha, etag: base.etag }
    if (read.kind === 'absent' || read.kind === 'not_modified') return { absent: true, owners: {}, sha: null, etag: null }
    if (base && base.sha === read.sha) return { absent: false, owners: base.owners, sha: read.sha, etag: read.etag }
    return { absent: false, owners: parseRemote(read.text, target.path), sha: read.sha, etag: read.etag }
  }

  interface Context {
    readonly token: string
    readonly api: ContentsApi
    readonly target: RepoTarget
  }

  async function context(settings: RepoSettings): Promise<Context> {
    const token = await deps.token().catch(() => '')
    const api = createContentsApi({ token, fetch: deps.fetch, ...(deps.baseUrl ? { baseUrl: deps.baseUrl } : {}) })
    return { token, api, target: await resolveTarget(settings, token, api) }
  }

  /** 加密令牌文件的位置：与分组文件同仓库、同分支、同目录 */
  async function tokenContext(settings: RepoSettings): Promise<{ ctx: Context; target: RepoTarget }> {
    const ctx = await context(settings)
    const target: RepoTarget = { ...ctx.target, path: tokenFilePath(ctx.target.path) }
    if (target.path === ctx.target.path) {
      throw new RepoSyncError('validation', `分组文件路径不能是 ${target.path}（这是加密令牌文件的名字）。`)
    }
    return { ctx, target }
  }

  /** 拉取并合并；返回合并后的远端基准 */
  async function pullAndMerge(ctx: Context): Promise<{ base: RepoBase; remoteAbsent: boolean; notice: string | null }> {
    const key = targetKey(ctx.target)
    const stored = await readBase()
    const base = stored && stored.target === key ? stored : null
    const remote = await fetchRemote(ctx.api, ctx.target, base)
    const localBefore = await readLocalOwners(local)
    let notice: string | null = null
    const nextBase: RepoBase = { v: 1, target: key, owners: remote.owners, sha: remote.sha, etag: remote.etag }

    if (await overwriteIntent()) {
      // 本地整体覆盖远端：不合并
    } else if (remote.absent) {
      // 远端文件不存在（首次使用，或被删除）：以本地为准（重新）创建
      if (base?.sha && Object.keys(localBefore).length > 0) notice = `配置仓库中的 ${ctx.target.path} 已不存在，已用本机数据重新创建。`
    } else if (!(base && base.sha === remote.sha)) {
      // 拉取期间用户可能又改了分组：写回前按最新快照重算一次，否则新改动既不进合并也不进备份（只重算一轮，避免拉锯）
      let localMerged = localBefore
      let merged = mergeOwners(base?.owners ?? null, localMerged, remote.owners)
      const localLatest = await readLocalOwners(local)
      if (!sameOwners(localLatest, localMerged)) {
        localMerged = localLatest
        merged = mergeOwners(base?.owners ?? null, localMerged, remote.owners)
      }
      if (merged.conflicts.length > 0) {
        const at = now()
        await addBackups(
          merged.conflicts
            .filter(owner => localMerged[owner] !== undefined)
            .map(owner => ({ at, owner, state: localMerged[owner] as OwnerGroups, reason: 'conflict' }))
        )
        notice = `帐户 ${merged.conflicts.join('、')} 的分组在本机与配置仓库中都改过，无法自动合并，已以配置仓库为准；本机的版本已备份，可在设置页「分组」下载。`
      }
      await writeLocalChanges(localMerged, merged.owners)
    }
    await writeBase(nextBase)
    return { base: nextBase, remoteAbsent: remote.absent, notice }
  }

  /** 本地与远端不同时写入；返回是否写入了 */
  async function push(ctx: Context, base: RepoBase, remoteAbsent: boolean): Promise<boolean> {
    const data = await readLocalOwners(local)
    const overwrite = await overwriteIntent()
    if (!remoteAbsent && sameOwners(data, base.owners)) {
      if (overwrite) await local.remove(OVERWRITE_KEY)
      return false
    }
    const empty = Object.keys(data).length === 0
    if (empty && remoteAbsent) {
      if (overwrite) await local.remove(OVERWRITE_KEY)
      return false
    }
    if (!ctx.token) {
      throw new RepoSyncError(
        'no_token',
        '没有令牌：只能读取配置仓库。本机的改动已暂存，填写对该仓库有「Contents：Read and write」权限的令牌后自动写入。'
      )
    }
    if (empty && Object.keys(base.owners).length > 0 && !overwrite) {
      throw new RepoSyncError(
        'empty_guard',
        '本机的分组为空，而配置仓库中有分组：为防止误删，没有写入。若确实要清空，请在设置页点「删除全部分组」。'
      )
    }
    const text = serializeOwners(data, new Date(now()))
    // 写前校验：按导入规则解析回来须与本地完全相同
    let check: OwnersMap
    try {
      check = parseRemote(text, ctx.target.path)
    } catch {
      throw new RepoSyncError('validation', '本机的分组数据没有通过校验，没有写入配置仓库。请导出分组检查后重新导入。')
    }
    if (!sameOwners(check, data)) throw new RepoSyncError('validation', '本机的分组数据没有通过校验，没有写入配置仓库。')
    const message = remoteAbsent ? COMMIT_MESSAGE_CREATE : empty ? COMMIT_MESSAGE_CLEAR : COMMIT_MESSAGE
    const sha = await ctx.api.writeFile(ctx.target, text, base.sha, message)
    await writeBase({ v: 1, target: base.target, owners: check, sha, etag: null })
    if (overwrite) await local.remove(OVERWRITE_KEY)
    return true
  }

  function schedule(ms: number): void {
    if (debounceTimer !== undefined) clearTimer(debounceTimer)
    debounceTimer = setTimer(() => {
      debounceTimer = undefined
      void serialized(() => cycle({ push: true })).catch(() => undefined)
    }, ms)
  }

  function scheduleRetry(at: number): void {
    if (retryTimer !== undefined) clearTimer(retryTimer)
    retryTimer = setTimer(
      () => {
        retryTimer = undefined
        void serialized(() => cycle({ push: true })).catch(() => undefined)
      },
      Math.max(0, at - now())
    )
    deps.alarm?.set(at)
  }

  function cancelRetry(): void {
    if (retryTimer !== undefined) clearTimer(retryTimer)
    retryTimer = undefined
    deps.alarm?.clear()
  }

  async function pendingCount(target: string | null): Promise<number> {
    const base = await readBase()
    const owners = base && (target === null || base.target === target) ? base.owners : {}
    return changedOwners(owners, await readLocalOwners(local)).length
  }

  /** 一次同步：拉取合并，需要时推送。settings 省略时读当前设置（不是配置仓库后端时什么也不做） */
  async function cycle(options: { push: boolean; settings?: RepoSettings }): Promise<RepoSyncStatus> {
    let settings: RepoSettings | undefined = options.settings
    if (!settings) {
      const current = await deps.settings()
      if (current.backend !== 'config-repo') {
        cancelRetry()
        return readStatus()
      }
      settings = current
    }
    let ctx: Context | null = null
    let notice: string | null = null
    try {
      ctx = await context(settings)
      for (let attempt = 0; ; attempt++) {
        const pulled = await pullAndMerge(ctx)
        notice = pulled.notice ?? notice
        if (!options.push) break
        try {
          await push(ctx, pulled.base, pulled.remoteAbsent)
          break
        } catch (error) {
          if (!(error instanceof RepoSyncError && error.kind === 'conflict') || attempt + 1 >= CONFLICT_RETRIES) throw error
        }
      }
      cancelRetry()
      return await writeStatus({
        repo: targetName(ctx.target),
        lastSyncAt: now(),
        pending: await pendingCount(targetKey(ctx.target)),
        error: null,
        attempts: 0,
        nextRetryAt: null,
        readOnly: ctx.token === '',
        ...(notice ? { notice, noticeAt: now() } : {})
      })
    } catch (error) {
      const info = toInfo(error)
      const before = await readStatus()
      const retry = RETRYABLE.has(info.kind)
      const attempts = retry ? before.attempts + 1 : 0
      const nextRetryAt = retry ? now() + Math.min(retryMaxMs, retryBaseMs * 2 ** (attempts - 1)) : null
      if (nextRetryAt !== null) scheduleRetry(nextRetryAt)
      else cancelRetry()
      // no_token：拉取成功、只是写不了，也算一次成功的同步
      const pulledOk = info.kind === 'no_token'
      return writeStatus({
        repo: ctx ? targetName(ctx.target) : before.repo,
        pending: await pendingCount(ctx ? targetKey(ctx.target) : null),
        error: info,
        attempts,
        nextRetryAt,
        readOnly: ctx ? ctx.token === '' : before.readOnly,
        ...(pulledOk ? { lastSyncAt: now() } : {}),
        ...(notice ? { notice, noticeAt: now() } : {})
      })
    }
  }

  return {
    kick() {
      schedule(debounceMs)
    },
    async pull() {
      if (now() - lastPullAt < pullIntervalMs) return
      lastPullAt = now()
      // 只拉取合并；有待写的改动时交给防抖（或退避）到期的那次推送，多次改动仍合并成一次提交
      const status = await serialized(() => cycle({ push: false })).catch(() => null)
      if (status && status.pending > 0 && debounceTimer === undefined && retryTimer === undefined && !status.error) schedule(debounceMs)
    },
    syncNow() {
      if (debounceTimer !== undefined) clearTimer(debounceTimer)
      debounceTimer = undefined
      cancelRetry()
      lastPullAt = now()
      return serialized(async () => {
        await writeStatus({ attempts: 0 })
        return cycle({ push: true })
      })
    },
    async resume() {
      const settings = await deps.settings()
      if (settings.backend !== 'config-repo') return
      const status = await readStatus()
      if (status.nextRetryAt !== null && status.nextRetryAt > now()) {
        scheduleRetry(status.nextRetryAt)
        return
      }
      const pending = (await pendingCount(null)) > 0 || (await overwriteIntent()) || status.nextRetryAt !== null
      if (pending) schedule(debounceMs)
    },
    async onAlarm() {
      if (retryTimer !== undefined) clearTimer(retryTimer)
      retryTimer = undefined
      await serialized(() => cycle({ push: true })).catch(() => undefined)
    },
    clearAll() {
      return serialized(async () => {
        const owners = await readLocalOwners(local)
        const keys = Object.keys(await local.get(null)).filter(key => key.startsWith(LOCAL_PREFIX))
        await local.set({ [OVERWRITE_KEY]: { at: now() } })
        if (keys.length > 0) await local.remove(keys)
        await cycle({ push: true })
        return Object.keys(owners).length
      })
    },
    probe(settings) {
      return serialized(async (): Promise<EngineResult<RepoProbe>> => {
        try {
          const ctx = await context(settings)
          const info = await ctx.api.repoInfo(ctx.target)
          const remote = await fetchRemote(ctx.api, ctx.target, null)
          const states = Object.values(remote.owners)
          return {
            ok: true,
            data: {
              repo: targetName(ctx.target),
              exists: !remote.absent,
              owners: states.length,
              groups: states.reduce((n, s) => n + s.groups.length, 0),
              private: info.private,
              canWrite: ctx.token !== '' && info.canWrite,
              readOnly: ctx.token === '',
              data: remote.owners
            }
          }
        } catch (error) {
          return { ok: false, error: toInfo(error) }
        }
      })
    },
    adopt(settings, data, mode) {
      return serialized(async (): Promise<EngineResult<RepoSyncStatus>> => {
        try {
          const ctx = await context(settings)
          const remote = await fetchRemote(ctx.api, ctx.target, null)
          const key = targetKey(ctx.target)
          const source = compactOwners(data)
          let notice: string | null = null
          if (mode === 'overwrite') {
            await replaceLocalOwners(local, source)
            await local.set({ [OVERWRITE_KEY]: { at: now() } })
          } else {
            const merged = mergeOwners(null, source, remote.owners)
            if (merged.conflicts.length > 0) {
              const at = now()
              await addBackups(
                merged.conflicts
                  .filter(owner => source[owner] !== undefined)
                  .map(owner => ({ at, owner, state: source[owner] as OwnerGroups, reason: 'migrate' }))
              )
              notice = `帐户 ${merged.conflicts.join('、')} 的分组与配置仓库中的不同，已以配置仓库为准；原来的版本已备份，可在设置页「分组」下载。`
            }
            await replaceLocalOwners(local, merged.owners)
            await local.remove(OVERWRITE_KEY)
          }
          // 远端已取到：作为基准，接着的同步不再三方合并迁移来的数据
          await writeBase({ v: 1, target: key, owners: remote.owners, sha: remote.sha, etag: remote.etag })
          if (notice) await writeStatus({ notice, noticeAt: now() })
        } catch (error) {
          return { ok: false, error: toInfo(error) }
        }
        const status = await cycle({ push: true, settings })
        return status.error && !RETRYABLE.has(status.error.kind) && status.error.kind !== 'no_token'
          ? { ok: false, error: status.error }
          : { ok: true, data: status }
      })
    },
    status: readStatus,
    readTokenFile(settings) {
      return serialized(async (): Promise<EngineResult<TokenFileInfo>> => {
        try {
          const { ctx, target } = await tokenContext(settings)
          const read = await ctx.api.readFile(target)
          const exists = read.kind === 'file'
          let canWrite = false
          if (ctx.token) canWrite = (await ctx.api.repoInfo(target)).canWrite
          return {
            ok: true,
            data: {
              repo: targetName(target),
              path: target.path,
              branch: target.branch,
              exists,
              text: read.kind === 'file' ? read.text : null,
              sha: read.kind === 'file' ? read.sha : null,
              canWrite,
              readOnly: ctx.token === ''
            }
          }
        } catch (error) {
          return { ok: false, error: toInfo(error) }
        }
      })
    },
    writeTokenFile(settings, text) {
      return serialized(async (): Promise<EngineResult<TokenWriteResult>> => {
        try {
          const { ctx, target } = await tokenContext(settings)
          try {
            parseTokenFile(text)
          } catch (error) {
            throw new RepoSyncError('validation', error instanceof TokenCryptoError ? error.message : '加密令牌文件无效。')
          }
          // 双保险：内容里出现令牌明文时绝不写入
          if (ctx.token && text.includes(ctx.token)) throw new RepoSyncError('validation', '内容含有令牌明文，已拒绝写入。')
          if (!ctx.token) throw new RepoSyncError('no_token', '没有令牌，无法写入配置仓库。')
          for (let attempt = 0; ; attempt++) {
            const read = await ctx.api.readFile(target)
            try {
              const sha = await ctx.api.writeFile(target, text, read.kind === 'file' ? read.sha : null, COMMIT_MESSAGE_TOKEN_SAVE)
              return { ok: true, data: { repo: targetName(target), path: target.path, branch: target.branch, sha } }
            } catch (error) {
              if (!(error instanceof RepoSyncError && error.kind === 'conflict') || attempt + 1 >= CONFLICT_RETRIES) throw error
            }
          }
        } catch (error) {
          return { ok: false, error: toInfo(error) }
        }
      })
    },
    deleteTokenFile(settings) {
      return serialized(async (): Promise<EngineResult<TokenWriteResult>> => {
        try {
          const { ctx, target } = await tokenContext(settings)
          if (!ctx.token) throw new RepoSyncError('no_token', '没有令牌，无法修改配置仓库。')
          const done = { repo: targetName(target), path: target.path, branch: target.branch, sha: null }
          for (let attempt = 0; ; attempt++) {
            const read = await ctx.api.readFile(target)
            if (read.kind !== 'file') return { ok: true, data: done }
            try {
              await ctx.api.deleteFile(target, read.sha, COMMIT_MESSAGE_TOKEN_DELETE)
              return { ok: true, data: done }
            } catch (error) {
              if (!(error instanceof RepoSyncError && error.kind === 'conflict') || attempt + 1 >= CONFLICT_RETRIES) throw error
            }
          }
        } catch (error) {
          return { ok: false, error: toInfo(error) }
        }
      })
    },
    idle: () => chain.then(() => undefined)
  }
}

export { EMPTY_STATUS }
