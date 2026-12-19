import { GROUPS_TOKEN_EXPIRES_IN, newConfigRepoUrl, newGroupsTokenUrl } from '../../../src/core/groups/setup-links'

describe('首次使用的快捷链接', () => {
  it('新建仓库：公开、默认名 github-groups-config、当前帐户（@me）', () => {
    const url = new URL(newConfigRepoUrl())
    expect(`${url.origin}${url.pathname}`).toBe('https://github.com/new')
    expect(url.searchParams.get('name')).toBe('github-groups-config')
    expect(url.searchParams.get('owner')).toBe('@me')
    expect(url.searchParams.get('visibility')).toBe('public')
    expect(url.searchParams.get('description')).toContain('groups.json')
  })

  it('新建仓库：设置页填了 owner/name 时用它', () => {
    const url = new URL(newConfigRepoUrl('octo-org/my-groups'))
    expect(url.searchParams.get('owner')).toBe('octo-org')
    expect(url.searchParams.get('name')).toBe('my-groups')
  })

  it('新建精细令牌：名称（≤ 40 字符）、说明、有效期、Contents 读写；有所有者时设为资源所有者', () => {
    const url = new URL(newGroupsTokenUrl())
    expect(`${url.origin}${url.pathname}`).toBe('https://github.com/settings/personal-access-tokens/new')
    expect((url.searchParams.get('name') ?? '').length).toBeLessThanOrEqual(40)
    expect(url.searchParams.get('description')).toBeTruthy()
    expect(url.searchParams.get('expires_in')).toBe(String(GROUPS_TOKEN_EXPIRES_IN))
    expect(GROUPS_TOKEN_EXPIRES_IN).toBeLessThanOrEqual(366)
    expect(url.searchParams.get('contents')).toBe('write')
    expect(url.searchParams.has('target_name')).toBe(false)
    // 不申请别的权限（不需要 Administration）
    expect([...url.searchParams.keys()].sort()).toEqual(['contents', 'description', 'expires_in', 'name'])
    expect(new URL(newGroupsTokenUrl('octo-org/my-groups')).searchParams.get('target_name')).toBe('octo-org')
  })
})
