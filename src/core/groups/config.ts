/**
 * 分组功能的设置、界面偏好与令牌（WXT 存储项）。与原有设置（sync:settings）分开存放，上游合并时互不影响。
 * - 设置 sync:groupsConfig：随浏览器账号同步；
 * - 界面偏好 local:groupsPrefs：分组视图 / 原始列表、折叠状态，只在本机；
 * - 令牌 local:groupsToken：只存在本机（不同步、不进全部备份），只由后台与设置页读取。
 *   没有填写时用「下载次数」处保存的个人访问令牌（local:githubToken）
 */
import { storage } from 'wxt/utils/storage'
import { githubTokenItem } from '../../shared/github-api'
import { readAppToken } from './app-auth'
import { normalizeGroupsToken } from './repos'

export type GroupSort = 'github' | 'name' | 'updated' | 'custom'

export interface GroupsConfig {
  /** 分组功能总开关（还受扩展总开关控制） */
  readonly enabled: boolean
  /** 在组织的存储库页（/orgs/<组织>/repositories）启用 */
  readonly orgs: boolean
  /** 在他人主页的存储库标签页也启用（默认只在自己的主页） */
  readonly others: boolean
  readonly groupSort: GroupSort
}

export const DEFAULT_GROUPS_CONFIG: GroupsConfig = { enabled: true, orgs: true, others: false, groupSort: 'github' }

export type ViewMode = 'grouped' | 'original'

export interface GroupsPrefs {
  readonly viewMode: ViewMode
  /** 分组 ID（或 UNGROUPED_KEY）→ 是否折叠 */
  readonly collapsed: Readonly<Record<string, boolean>>
}

export const DEFAULT_GROUPS_PREFS: GroupsPrefs = { viewMode: 'grouped', collapsed: {} }
/** 「未分组」区域在折叠状态、拖放目标里的键 */
export const UNGROUPED_KEY = '__ungrouped'

export const groupsConfigItem = storage.defineItem<Partial<GroupsConfig>>('sync:groupsConfig', { fallback: DEFAULT_GROUPS_CONFIG })
export const groupsPrefsItem = storage.defineItem<Partial<GroupsPrefs>>('local:groupsPrefs', { fallback: DEFAULT_GROUPS_PREFS })
export const groupsTokenItem = storage.defineItem<string>('local:groupsToken', { fallback: '' })
/**
 * 排序快捷方式打不开新标签页时的一次性标志：设置页挂载时消费，等价于带 #groups-sort 打开。
 * manifest 没有 tabs 权限，无法按 URL 找到并聚焦已打开的设置页，只能用标志兜底
 */
export const groupsSortFocusItem = storage.defineItem<boolean>('local:groupsSortFocus', { fallback: false })

/** 消费排序快捷方式的一次性标志（读到就清除，避免下次误跳） */
export async function consumeGroupsSortFocus(): Promise<boolean> {
  const pending = await groupsSortFocusItem.getValue().catch(() => false)
  if (pending) await groupsSortFocusItem.removeValue().catch(() => undefined)
  return pending
}
/**
 * 最近一次在 github.com 页面上看到的登录名（meta[name=user-login]），由 content script 写入。
 * 仓库栏留空、又没有令牌时用它确定 <登录名>/github-groups-config；有令牌时仍以 API 返回的登录名为准。
 * 退出登录的页面不清除（上次的帐户仍是最可能的配置仓库所有者）。
 */
export const githubLoginItem = storage.defineItem<string>('local:githubLogin', { fallback: '' })

const GITHUB_LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/

/** 合法的 GitHub 登录名，否则为空字符串 */
export function normalizeGithubLogin(value: unknown): string {
  const text = typeof value === 'string' ? value.trim() : ''
  return GITHUB_LOGIN.test(text) ? text : ''
}

/** content script：记下页面的登录名（未登录、未变时不写） */
export async function rememberGithubLogin(login: string | null): Promise<void> {
  const value = normalizeGithubLogin(login)
  if (!value) return
  if (normalizeGithubLogin(await githubLoginItem.getValue()) !== value) await githubLoginItem.setValue(value)
}

export function mergeGroupsConfig(value: unknown): GroupsConfig {
  if (typeof value !== 'object' || value === null) return DEFAULT_GROUPS_CONFIG
  const v = value as Record<string, unknown>
  const pick = (key: 'enabled' | 'orgs' | 'others'): boolean => (typeof v[key] === 'boolean' ? v[key] : DEFAULT_GROUPS_CONFIG[key])
  const groupSort = v.groupSort === 'name' || v.groupSort === 'updated' || v.groupSort === 'custom' ? v.groupSort : 'github'
  return { enabled: pick('enabled'), orgs: pick('orgs'), others: pick('others'), groupSort }
}

export function mergeGroupsPrefs(value: unknown): GroupsPrefs {
  if (typeof value !== 'object' || value === null) return DEFAULT_GROUPS_PREFS
  const v = value as Record<string, unknown>
  const collapsed: Record<string, boolean> = {}
  if (typeof v.collapsed === 'object' && v.collapsed !== null) {
    for (const [key, on] of Object.entries(v.collapsed as Record<string, unknown>)) if (on === true) collapsed[key] = true
  }
  return { viewMode: v.viewMode === 'original' ? 'original' : 'grouped', collapsed }
}

export async function getGroupsConfig(): Promise<GroupsConfig> {
  return mergeGroupsConfig(await groupsConfigItem.getValue())
}

export async function setGroupsConfig(patch: Partial<GroupsConfig>): Promise<GroupsConfig> {
  const next = { ...(await getGroupsConfig()), ...patch }
  await groupsConfigItem.setValue(next)
  return next
}

export function watchGroupsConfig(callback: (config: GroupsConfig) => void): () => void {
  return groupsConfigItem.watch(value => callback(mergeGroupsConfig(value)))
}

export async function getGroupsPrefs(): Promise<GroupsPrefs> {
  return mergeGroupsPrefs(await groupsPrefsItem.getValue())
}

export async function setGroupsPrefs(patch: Partial<GroupsPrefs>): Promise<GroupsPrefs> {
  const next = mergeGroupsPrefs({ ...(await getGroupsPrefs()), ...patch })
  await groupsPrefsItem.setValue(next)
  return next
}

/** 读取分组用的令牌：「用 GitHub 登录」优先，其次分组自己的，再其次下载次数处的；都没有、写法不符时为空串 */
export async function readGroupsToken(): Promise<string> {
  try {
    const app = await readAppToken().catch(() => '')
    if (app) return app
    const own = normalizeGroupsToken(String(await groupsTokenItem.getValue()))
    if (own) return own
    return normalizeGroupsToken(String(await githubTokenItem.getValue())) ?? ''
  } catch {
    return ''
  }
}

// ---- 阶段 2：分组数据的存储方式（浏览器同步 / 配置仓库） ----

export type GroupsBackendChoice = 'chrome-sync' | 'config-repo'

/** 配置仓库的位置。repo 为空时用「<令牌所属登录名>/github-groups-config」 */
export interface RepoSettings {
  readonly repo: string
  readonly path: string
  readonly branch: string
}

export interface GroupsStorageConfig extends RepoSettings {
  readonly backend: GroupsBackendChoice
}

export const DEFAULT_CONFIG_REPO_NAME = 'github-groups-config'
export const DEFAULT_REPO_PATH = 'groups.json'
export const DEFAULT_REPO_BRANCH = 'main'

export const DEFAULT_GROUPS_STORAGE: GroupsStorageConfig = {
  backend: 'chrome-sync',
  repo: '',
  path: DEFAULT_REPO_PATH,
  branch: DEFAULT_REPO_BRANCH
}

/** 存储方式随浏览器账号同步：另一台设备也改用同一个配置仓库（数据在下次拉取时取回） */
export const groupsStorageItem = storage.defineItem<Partial<GroupsStorageConfig>>('sync:groupsStorage', {
  fallback: DEFAULT_GROUPS_STORAGE
})

const REPO_FULL_NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9_.-]{1,100}$/
// eslint-disable-next-line no-control-regex
const BAD_REF_CHARS = /[\u0000-\u0020\u007f~^:?*[\\]/

/** 「owner/name」写法；也接受粘贴的 https://github.com/owner/name 地址。不符时为 undefined，空串为空串 */
export function normalizeRepoName(value: string): string | undefined {
  let text = value.trim()
  if (text === '') return ''
  text = text
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '')
  return REPO_FULL_NAME.test(text) && !text.endsWith('/.') && !text.endsWith('/..') ? text : undefined
}

/** 仓库内的文件路径：不以 / 开头，不含 .. 段与空段。不符时为 undefined */
export function normalizeRepoPath(value: string): string | undefined {
  const text = value.trim().replace(/^\/+/, '')
  if (text === '' || text.length > 255) return undefined
  const parts = text.split('/')
  // eslint-disable-next-line no-control-regex
  if (parts.some(p => p === '' || p === '.' || p === '..' || /[\u0000-\u001f\u007f\\]/.test(p))) return undefined
  return text
}

/** 分支名：Git 引用名的常见限制。不符时为 undefined */
export function normalizeRepoBranch(value: string): string | undefined {
  const text = value.trim()
  if (text === '' || text.length > 255 || BAD_REF_CHARS.test(text)) return undefined
  if (
    text.startsWith('/') ||
    text.endsWith('/') ||
    text.endsWith('.') ||
    text.includes('..') ||
    text.includes('//') ||
    text.endsWith('.lock')
  )
    return undefined
  return text
}

export function mergeGroupsStorage(value: unknown): GroupsStorageConfig {
  if (typeof value !== 'object' || value === null) return DEFAULT_GROUPS_STORAGE
  const v = value as Record<string, unknown>
  const str = (x: unknown): string => (typeof x === 'string' ? x : '')
  return {
    backend: v.backend === 'config-repo' ? 'config-repo' : 'chrome-sync',
    repo: normalizeRepoName(str(v.repo)) ?? '',
    path: normalizeRepoPath(str(v.path)) ?? DEFAULT_REPO_PATH,
    branch: normalizeRepoBranch(str(v.branch)) ?? DEFAULT_REPO_BRANCH
  }
}

export async function getGroupsStorage(): Promise<GroupsStorageConfig> {
  return mergeGroupsStorage(await groupsStorageItem.getValue())
}

export async function setGroupsStorage(next: GroupsStorageConfig): Promise<GroupsStorageConfig> {
  const merged = mergeGroupsStorage(next)
  await groupsStorageItem.setValue(merged)
  return merged
}

export function watchGroupsStorage(callback: (config: GroupsStorageConfig) => void): () => void {
  return groupsStorageItem.watch(value => callback(mergeGroupsStorage(value)))
}

// ---- 阶段 2c：令牌的加密备份（配置仓库中的 token.enc.json） ----

/**
 * 本机记下最近一次保存（或解锁）的加密令牌：所在位置、文件 sha、令牌指纹（SHA-256，不是令牌本身）。
 * 本机令牌换了而仓库中的文件没变时，设置页提示加密副本已过期。只在本机
 */
export interface TokenBackupRecord {
  /** `owner/repo@branch:path`（小写） */
  readonly target: string
  readonly sha: string
  readonly fingerprint: string
}

export const groupsTokenBackupItem = storage.defineItem<TokenBackupRecord | null>('local:groupsTokenBackup', { fallback: null })

export function readTokenBackupRecord(value: unknown): TokenBackupRecord | null {
  if (typeof value !== 'object' || value === null) return null
  const v = value as Record<string, unknown>
  return typeof v.target === 'string' && typeof v.sha === 'string' && typeof v.fingerprint === 'string'
    ? { target: v.target, sha: v.sha, fingerprint: v.fingerprint }
    : null
}
