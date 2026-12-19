/**
 * 设置页「分组」首次使用的两个快捷链接：在 GitHub 上打开预填好的「新建仓库」「新建精细个人访问令牌」页面。
 * 只打开页面，由用户自己点 GitHub 的创建按钮；扩展不调用需要 Administration 权限的建仓库 API。
 *
 * - 新建仓库：github.com/new 支持 name、owner、description、visibility 查询参数
 *   （https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository）；
 *   owner 用 @me 表示当前登录的帐户。
 * - 新建精细令牌：settings/personal-access-tokens/new 支持 name（≤ 40 字符）、description、target_name、
 *   expires_in（1–366 或 none）与各项权限（如 contents=write，Metadata 只读自动带上）
 *   （https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens）。
 *   **不支持预选存储库**：「Repository access」需用户自己选 Only select repositories → 配置仓库。
 */

import { DEFAULT_CONFIG_REPO_NAME } from './config'

/** 令牌有效期（天）：GitHub 允许的最长值；到期后在 GitHub 上重新生成即可 */
export const GROUPS_TOKEN_EXPIRES_IN = 366
export const GROUPS_TOKEN_NAME = 'GitHub Plus groups'
const TOKEN_DESCRIPTION = 'GitHub Plus repository groups: read and write groups.json in the config repository.'
const REPO_DESCRIPTION = 'GitHub Plus repository groups config (groups.json)'

/** 设置页填的仓库（owner/name，可为空）拆成所有者与仓库名；空时为当前帐户的默认仓库名 */
function splitRepo(repo: string): { owner: string | null; name: string } {
  const slash = repo.indexOf('/')
  if (repo === '' || slash < 0) return { owner: null, name: DEFAULT_CONFIG_REPO_NAME }
  return { owner: repo.slice(0, slash), name: repo.slice(slash + 1) }
}

/** 预填好的新建仓库页：公开、默认名 github-groups-config（或设置页填的仓库） */
export function newConfigRepoUrl(repo = ''): string {
  const { owner, name } = splitRepo(repo)
  const params = new URLSearchParams({ name, owner: owner ?? '@me', visibility: 'public', description: REPO_DESCRIPTION })
  return `https://github.com/new?${params.toString()}`
}

/** 预填好的新建精细令牌页：名称、说明、有效期、Contents 读写；仓库有所有者时作为资源所有者 */
export function newGroupsTokenUrl(repo = ''): string {
  const { owner } = splitRepo(repo)
  const params = new URLSearchParams({ name: GROUPS_TOKEN_NAME, description: TOKEN_DESCRIPTION })
  if (owner) params.set('target_name', owner)
  params.set('expires_in', String(GROUPS_TOKEN_EXPIRES_IN))
  params.set('contents', 'write')
  return `https://github.com/settings/personal-access-tokens/new?${params.toString()}`
}
