/**
 * 分组的「用 GitHub 登录」：自建 GitHub App 的设备码登录（OAuth device flow），移植自 Repository Groups。
 *
 * - 扩展里没有 client secret：设备码登录与刷新都只用公开的 client id（GitHub 文档：device flow 不需要 secret）。
 * - App 的权限：Metadata 只读 + Contents 读写，装在用户自己的存储库上；一次登录即可读列表、写配置仓库。
 * - 访问令牌 8 小时过期，刷新令牌 6 个月；只有后台在用令牌前刷新（刷新会轮换刷新令牌，单处刷新避免互相作废）。
 * - 登录与精细令牌并存：登录有效时优先用登录，退出后回到令牌。
 */
import { storage } from 'wxt/utils/storage'

/** 默认 GitHub App 的公开 client id（不是机密）。空串时登录按钮不可用，用户需建自己的 App（设置页有预填好的新建链接） */
export const GROUPS_APP_CLIENT_ID = ''
/** 默认 App 的地址名：安装页用 */
export const GROUPS_APP_SLUG = ''

/**
 * 用户自己的 App 的 client id（公开值，随浏览器账号同步）；空串时用默认 App。
 * 默认 App 只能装在其所有者帐户上，别人要用登录就建自己的 App（设置页有预填好的新建链接）。
 */
export const groupsAppClientIdItem = storage.defineItem<string>('sync:groupsAppClientId', { fallback: '' })

/** client id 的写法：GitHub App 为 Iv 开头，旧 OAuth App 为 20 位十六进制；否则为 null */
export function normalizeClientId(value: unknown): string | null {
  const text = typeof value === 'string' ? value.trim() : ''
  return /^(?:Iv[\w.]{8,40}|[\da-f]{20})$/.test(text) ? text : null
}

/** 实际使用的 client id：自己填的（写法正确时），否则默认；默认也为空时为 '' */
export function effectiveClientId(custom: unknown): string {
  return normalizeClientId(custom) ?? GROUPS_APP_CLIENT_ID
}

export async function readClientId(): Promise<string> {
  return effectiveClientId(await groupsAppClientIdItem.getValue().catch(() => ''))
}

/**
 * 预填好的「新建 GitHub App」页（https://docs.github.com/en/apps/sharing-github-apps/registering-a-github-app-using-url-parameters）：
 * 名称、说明、主页、仅自己可用、Contents 读写（Metadata 只读自动带上）；Webhook 默认关闭。
 * 「Enable Device Flow」没有对应参数，需用户自己勾选
 */
export function newAppUrl(login: string | null): string {
  const params = new URLSearchParams({
    name: login ? `gh-groups-${login}`.slice(0, 34) : 'gh-groups-config',
    description: 'Repository groups: sign in with device flow, read repository lists and write groups.json in your config repository.',
    url: 'https://github.com/setube/github-chinese',
    public: 'false',
    contents: 'write',
    metadata: 'read'
  })
  return `https://github.com/settings/apps/new?${params.toString()}`
}

export const DEVICE_CODE_URL = 'https://github.com/login/device/code'
export const ACCESS_TOKEN_URL = 'https://github.com/login/oauth/access_token'
export const DEVICE_GRANT_TYPE = 'urn:ietf:params:oauth:grant-type:device_code'

/** 在 GitHub 上安装（或改选存储库）的页面；不知道 App 地址名时为自己的 App 列表 */
export function appInstallUrl(slug: string | null): string {
  return slug ? `https://github.com/apps/${slug}/installations/new` : 'https://github.com/settings/apps'
}
/** 在 GitHub 上撤销授权的页面 */
export const APP_AUTHORIZATIONS_URL = 'https://github.com/settings/apps/authorizations'

export interface AppAuthRecord {
  readonly accessToken: string
  readonly refreshToken: string | null
  /** 毫秒时间戳；null 表示不过期 */
  readonly expiresAt: number | null
  readonly refreshExpiresAt: number | null
  /** 登录时 /user 取到的帐户名（显示用） */
  readonly login: string | null
  /** 登录用的 client id：刷新必须用同一个 App；旧记录没有时为默认 App */
  readonly clientId: string
  /** 登录后从 /user/installations 取到的 App 地址名；没装到任何地方时为 null */
  readonly appSlug: string | null
  /** 这个 App 的安装数（登录时）；0 表示还没装，读不到私有仓库也写不了配置仓库 */
  readonly installations: number | null
}

export const groupsAppAuthItem = storage.defineItem<AppAuthRecord | null>('local:groupsAppAuth', { fallback: null })

const obj = (v: unknown): Record<string, unknown> | null => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : null)
const numOrNull = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export function readAppAuthRecord(value: unknown): AppAuthRecord | null {
  const r = obj(value)
  if (!r || typeof r.accessToken !== 'string' || r.accessToken === '') return null
  return {
    accessToken: r.accessToken,
    refreshToken: typeof r.refreshToken === 'string' && r.refreshToken !== '' ? r.refreshToken : null,
    expiresAt: numOrNull(r.expiresAt),
    refreshExpiresAt: numOrNull(r.refreshExpiresAt),
    login: typeof r.login === 'string' && r.login !== '' ? r.login : null,
    clientId: typeof r.clientId === 'string' && r.clientId !== '' ? r.clientId : GROUPS_APP_CLIENT_ID,
    appSlug: typeof r.appSlug === 'string' && r.appSlug !== '' ? r.appSlug : null,
    installations: numOrNull(r.installations)
  }
}

export interface DeviceCode {
  readonly deviceCode: string
  readonly userCode: string
  readonly verificationUri: string
  /** 秒 */
  readonly expiresIn: number
  readonly interval: number
}

export interface TokenGrant {
  readonly accessToken: string
  readonly refreshToken: string | null
  readonly expiresIn: number | null
  readonly refreshExpiresIn: number | null
}

export type PollResult =
  | { readonly kind: 'pending'; readonly interval: number }
  | { readonly kind: 'token'; readonly grant: TokenGrant }
  | { readonly kind: 'error'; readonly code: string; readonly message: string }

export class AppAuthError extends Error {
  constructor(
    message: string,
    readonly code: string
  ) {
    super(message)
    this.name = 'AppAuthError'
  }
}

export const DEVICE_ERROR_MESSAGES: Record<string, string> = {
  expired_token: '验证码已过期，请重新开始。',
  access_denied: '你在 GitHub 上取消了授权。',
  device_flow_disabled: '这个 GitHub App 没有开启设备码登录。',
  incorrect_device_code: 'GitHub 不认这个设备码，请重新开始。',
  incorrect_client_credentials: 'GitHub 不认这个 App 的 client id。',
  unsupported_grant_type: 'GitHub 拒绝了这种授权方式。',
  bad_refresh_token: '登录已失效，请重新登录。'
}

export function parseDeviceCode(json: unknown): DeviceCode {
  const r = obj(json)
  const deviceCode = r?.device_code
  const userCode = r?.user_code
  const verificationUri = r?.verification_uri
  if (typeof deviceCode !== 'string' || typeof userCode !== 'string' || typeof verificationUri !== 'string') {
    const code = typeof r?.error === 'string' ? r.error : 'invalid_response'
    const desc = r?.error_description
    throw new AppAuthError(DEVICE_ERROR_MESSAGES[code] ?? (typeof desc === 'string' ? desc : 'GitHub 的设备码应答格式不对。'), code)
  }
  const expiresIn = numOrNull(r?.expires_in) ?? 900
  const interval = numOrNull(r?.interval) ?? 5
  return { deviceCode, userCode, verificationUri, expiresIn, interval: Math.max(1, interval) }
}

/** GitHub 在用户授权前用 { error: authorization_pending } 应答（常为 HTTP 200） */
export function parsePoll(json: unknown, currentInterval: number): PollResult {
  const r = obj(json)
  const error = r?.error
  if (typeof error === 'string') {
    if (error === 'authorization_pending') return { kind: 'pending', interval: currentInterval }
    // 文档：slow_down 时间隔加 5 秒（应答里也可能直接给新间隔）
    if (error === 'slow_down') return { kind: 'pending', interval: numOrNull(r?.interval) ?? currentInterval + 5 }
    const desc = r?.error_description
    return {
      kind: 'error',
      code: error,
      message: DEVICE_ERROR_MESSAGES[error] ?? (typeof desc === 'string' ? desc : `GitHub 返回 ${error}。`)
    }
  }
  const accessToken = r?.access_token
  if (typeof accessToken !== 'string' || accessToken === '') {
    return { kind: 'error', code: 'invalid_response', message: '等待授权时 GitHub 的应答格式不对。' }
  }
  return {
    kind: 'token',
    grant: {
      accessToken,
      refreshToken: typeof r?.refresh_token === 'string' && r.refresh_token !== '' ? r.refresh_token : null,
      expiresIn: numOrNull(r?.expires_in),
      refreshExpiresIn: numOrNull(r?.refresh_token_expires_in)
    }
  }
}

export interface AppAuthExtra {
  readonly login: string | null
  readonly clientId: string
  readonly appSlug?: string | null
  readonly installations?: number | null
}

export function toAppAuthRecord(grant: TokenGrant, now: number, extra: AppAuthExtra): AppAuthRecord {
  return {
    accessToken: grant.accessToken,
    refreshToken: grant.refreshToken,
    expiresAt: grant.expiresIn !== null ? now + grant.expiresIn * 1000 : null,
    refreshExpiresAt: grant.refreshExpiresIn !== null ? now + grant.refreshExpiresIn * 1000 : null,
    login: extra.login,
    clientId: extra.clientId,
    appSlug: extra.appSlug ?? null,
    installations: extra.installations ?? null
  }
}

/** 提前一分钟刷新：避免请求途中令牌过期 */
export const REFRESH_SKEW_MS = 60_000

export function needsRefresh(record: AppAuthRecord, now: number): boolean {
  return record.expiresAt !== null && record.expiresAt - REFRESH_SKEW_MS <= now
}

export function canRefresh(record: AppAuthRecord, now: number): boolean {
  return record.refreshToken !== null && (record.refreshExpiresAt === null || record.refreshExpiresAt > now)
}

export type AuthFetch = (url: string, init: RequestInit) => Promise<Response>

async function postForm(fetchImpl: AuthFetch, url: string, params: Record<string, string>): Promise<unknown> {
  let res: Response
  try {
    res = await fetchImpl(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params).toString()
    })
  } catch (error) {
    throw new AppAuthError(`连不上 GitHub：${error instanceof Error ? error.message : String(error)}`, 'network')
  }
  try {
    return await res.json()
  } catch {
    throw new AppAuthError(`GitHub 的应答不是 JSON（HTTP ${res.status}）。`, 'invalid_response')
  }
}

export async function requestDeviceCode(fetchImpl: AuthFetch, clientId: string): Promise<DeviceCode> {
  if (!clientId) throw new AppAuthError('还没有填 App 的 Client ID。', 'no_client_id')
  return parseDeviceCode(await postForm(fetchImpl, DEVICE_CODE_URL, { client_id: clientId }))
}

/** 轮询一次；间隔由调用方（设置页）掌握，后台不需要常驻 */
export async function pollDeviceToken(
  fetchImpl: AuthFetch,
  deviceCode: string,
  currentInterval: number,
  clientId: string
): Promise<PollResult> {
  return parsePoll(
    await postForm(fetchImpl, ACCESS_TOKEN_URL, { client_id: clientId, device_code: deviceCode, grant_type: DEVICE_GRANT_TYPE }),
    currentInterval
  )
}

export async function refreshAppToken(fetchImpl: AuthFetch, refreshToken: string, clientId: string): Promise<TokenGrant> {
  const parsed = parsePoll(
    await postForm(fetchImpl, ACCESS_TOKEN_URL, { client_id: clientId, grant_type: 'refresh_token', refresh_token: refreshToken }),
    0
  )
  if (parsed.kind === 'token') return parsed.grant
  if (parsed.kind === 'error') throw new AppAuthError(parsed.message, parsed.code)
  throw new AppAuthError('刷新登录时 GitHub 的应答格式不对。', 'invalid_response')
}

/** 登录后查这个 App 的安装：用户令牌的 /user/installations 只列出这个 App 的、用户能访问的安装 */
export async function fetchInstallations(fetchImpl: AuthFetch, token: string): Promise<{ slug: string | null; count: number } | null> {
  try {
    const res = await fetchImpl('https://api.github.com/user/installations?per_page=100', {
      method: 'GET',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28' }
    })
    if (!res.ok) return null
    const body = obj(await res.json())
    const list = Array.isArray(body?.installations) ? body.installations : []
    const slug = list.map(item => obj(item)?.app_slug).find((v): v is string => typeof v === 'string' && v !== '') ?? null
    return { slug, count: numOrNull(body?.total_count) ?? list.length }
  } catch {
    return null
  }
}

/** 刷新失败时登录已不可恢复（需重新登录）的错误码 */
const FATAL_REFRESH = new Set(['bad_refresh_token', 'incorrect_client_credentials', 'unauthorized_client', 'invalid_grant'])

export interface AppTokenDeps {
  readonly fetch: AuthFetch
  readonly now: () => number
  readonly get: () => Promise<AppAuthRecord | null>
  readonly set: (record: AppAuthRecord | null) => Promise<void>
}

/**
 * 取可用的登录访问令牌（快过期时先刷新）；没登录、登录已失效时为空串。
 * 同一时刻只刷新一次：刷新会轮换刷新令牌，并发刷新会让其中一个作废。
 */
export function createAppTokenReader(deps: AppTokenDeps): () => Promise<string> {
  let inflight: Promise<string> | null = null
  async function read(): Promise<string> {
    const record = readAppAuthRecord(await deps.get())
    if (!record) return ''
    const now = deps.now()
    if (!needsRefresh(record, now)) return record.accessToken
    if (!canRefresh(record, now)) {
      await deps.set(null)
      return ''
    }
    try {
      const grant = await refreshAppToken(deps.fetch, record.refreshToken as string, record.clientId)
      const next = toAppAuthRecord(grant, deps.now(), record)
      await deps.set(next)
      return next.accessToken
    } catch (error) {
      if (error instanceof AppAuthError && FATAL_REFRESH.has(error.code)) {
        await deps.set(null)
        return ''
      }
      // 网络等临时问题：先用旧令牌（可能已过期，请求失败后按原有重试处理）
      return record.accessToken
    }
  }
  return () => {
    inflight ??= read().finally(() => (inflight = null))
    return inflight
  }
}

let defaultReader: (() => Promise<string>) | null = null

/** 后台用：读 storage.local 里的登录并按需刷新 */
export function readAppToken(): Promise<string> {
  defaultReader ??= createAppTokenReader({
    fetch: (url, init) => fetch(url, init),
    now: () => Date.now(),
    get: async () => readAppAuthRecord(await groupsAppAuthItem.getValue()),
    set: async record => groupsAppAuthItem.setValue(record)
  })
  return defaultReader()
}
