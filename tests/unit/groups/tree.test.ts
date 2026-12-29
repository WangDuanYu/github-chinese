import { describe, expect, it } from 'vitest'
import { applyFilter, EMPTY_FILTER, parseFilterFromUrl, splitQuery, urlWithout } from '../../../src/core/groups/filters'
import type { OwnerGroups } from '../../../src/core/groups/model'
import { assignOps, findGroup, flattenGroups, fullNameKey, groupOf, groupRepos, repoKeys, reposIn } from '../../../src/core/groups/tree'
import { repo } from './fixtures'

const STATE: OwnerGroups = {
  groups: [
    { id: 'aaaaaaaa', name: 'Client' },
    { id: 'bbbbbbbb', name: 'Frontend', parent: 'aaaaaaaa' },
    { id: 'cccccccc', name: 'Empty' }
  ],
  assign: { '1': 'bbbbbbbb', '2': 'aaaaaaaa', '99': 'aaaaaaaa' }
}

const REPOS = [
  repo(1, 'web', { language: 'TypeScript', pushedAt: '2026-03-01T00:00:00Z', stargazers: 5 }),
  repo(2, 'api', { language: 'Go', pushedAt: '2026-02-01T00:00:00Z', private: true }),
  repo(3, 'dotfiles', { fork: true, pushedAt: '2026-04-01T00:00:00Z' })
]

describe('groupRepos', () => {
  it('按归属放入分组，其余为未分组；空分组也列出；子分组嵌套', () => {
    const g = groupRepos(REPOS, STATE)
    expect(g.groups.map(x => x.name)).toEqual(['Client', 'Empty'])
    const client = findGroup(g.groups, 'aaaaaaaa')!
    expect(client.repos.map(r => r.name)).toEqual(['api'])
    expect(client.children[0]?.repos.map(r => r.name)).toEqual(['web'])
    expect(client.children[0]?.depth).toBe(2)
    expect(reposIn(client).map(r => r.name)).toEqual(['api', 'web'])
    expect(g.ungrouped.map(r => r.name)).toEqual(['dotfiles'])
    expect(flattenGroups(g.groups).map(x => x.name)).toEqual(['Client', 'Frontend', 'Empty'])
    expect(groupOf(REPOS[0]!, STATE)).toBe('bbbbbbbb')
    expect(groupOf(REPOS[2]!, STATE)).toBeNull()
  })
})

describe('GitHub 筛选', () => {
  it('从地址读取；组织页的 q 里的限定词拆出', () => {
    expect(parseFilterFromUrl('https://github.com/octo?tab=repositories&q=we&type=fork&language=go&sort=name')).toEqual({
      q: 'we',
      type: 'fork',
      language: 'go',
      sort: 'name'
    })
    expect(splitQuery('web language:go type:private is:bogus')).toEqual({ text: 'web', type: 'private', language: 'go' })
    expect(urlWithout('https://github.com/octo?tab=repositories&language=go', 'language')).toBe('https://github.com/octo?tab=repositories')
  })

  it('筛选时去掉空分组，保留匹配项的上级分组', () => {
    const g = applyFilter(groupRepos(REPOS, STATE), { ...EMPTY_FILTER, language: 'typescript' })
    expect(g.groups.map(x => x.name)).toEqual(['Client'])
    expect(g.groups[0]?.repos).toEqual([])
    expect(g.groups[0]?.children[0]?.repos.map(r => r.name)).toEqual(['web'])
    expect(g.ungrouped).toEqual([])
  })

  it('各级分组按数字名称或自定义顺序排列，组内仍按页面选择排序', () => {
    const tree = groupRepos(REPOS, {
      groups: [
        { id: 'aaaaaaaa', name: '10' },
        { id: 'bbbbbbbb', name: '2' },
        { id: 'cccccccc', name: '10', parent: 'aaaaaaaa' },
        { id: 'dddddddd', name: '2', parent: 'aaaaaaaa' }
      ],
      assign: { '1': 'cccccccc', '2': 'cccccccc', '3': 'bbbbbbbb' }
    })
    const named = applyFilter(tree, EMPTY_FILTER, 'name')
    expect(flattenGroups(named.groups).map(g => g.id)).toEqual(['bbbbbbbb', 'aaaaaaaa', 'dddddddd', 'cccccccc'])
    expect(findGroup(named.groups, 'cccccccc')!.repos.map(r => r.name)).toEqual(['web', 'api'])
    const filter = { ...EMPTY_FILTER, sort: 'name' as const }
    const custom = applyFilter(tree, filter, 'custom')
    expect(flattenGroups(custom.groups).map(g => g.id)).toEqual(['aaaaaaaa', 'cccccccc', 'dddddddd', 'bbbbbbbb'])
    expect(findGroup(custom.groups, 'cccccccc')!.repos.map(r => r.name)).toEqual(['api', 'web'])
    expect(applyFilter(tree, filter, 'updated').groups[0]?.id).toBe('bbbbbbbb')
    expect(applyFilter(tree, { ...filter, language: 'go' }, 'custom').groups.map(g => g.id)).toEqual(['aaaaaaaa'])
  })

  it('默认最近更新的分组在前；按名称排序', () => {
    const recent = applyFilter(groupRepos(REPOS, STATE), EMPTY_FILTER)
    expect(recent.groups.map(x => x.name)).toEqual(['Client', 'Empty'])
    const byType = applyFilter(groupRepos(REPOS, STATE), { ...EMPTY_FILTER, type: 'private' })
    expect(reposIn(byType.groups[0]!).map(r => r.name)).toEqual(['api'])
  })
})

describe('按全名归属（新版仓库页）', () => {
  const state: OwnerGroups = {
    groups: [
      { id: 'aaaaaaaa', name: '工具' },
      { id: 'bbbbbbbb', name: '其他' }
    ],
    assign: { 'other-dev/agent-hub': 'aaaaaaaa', 'octo/web': 'bbbbbbbb', '1': 'aaaaaaaa', 'octo/api': 'zzzzzzzz' }
  }
  const other = repo(-5, 'other-dev/agent-hub', { fullName: 'other-dev/agent-hub', owner: 'other-dev' })

  it('先按数字 ID，再按全名；归属到不存在的分组时看下一个键', () => {
    const g = groupRepos([...REPOS, other], state)
    expect(findGroup(g.groups, 'aaaaaaaa')!.repos.map(r => r.name)).toEqual(['other-dev/agent-hub', 'web'])
    expect(g.ungrouped.map(r => r.name)).toEqual(['api', 'dotfiles'])
    expect(groupOf(other, state)).toBe('aaaaaaaa')
    // 个人主页上（有 ID）也认在 /repos 按全名写下的归属
    expect(groupOf(repo(9, 'web', { fullName: 'octo/web' }), state)).toBe('bbbbbbbb')
  })

  it('page 排序：保持页面上的顺序，分组按其中最靠前的存储库排', () => {
    const a = repo(-1, 'z/first', { fullName: 'z/first', pageOrder: 0 })
    const b = repo(-2, 'a/second', { fullName: 'a/second', pageOrder: 1 })
    const c = repo(-3, 'm/third', { fullName: 'm/third', pageOrder: 2 })
    const s: OwnerGroups = {
      groups: [
        { id: 'aaaaaaaa', name: 'A' },
        { id: 'bbbbbbbb', name: 'B' },
        { id: 'cccccccc', name: 'C' }
      ],
      assign: { 'm/third': 'aaaaaaaa', 'a/second': 'bbbbbbbb' }
    }
    const shown = applyFilter(groupRepos([c, b, a], s), { ...EMPTY_FILTER, sort: 'page' })
    expect(shown.groups.map(g => g.name)).toEqual(['B', 'A', 'C'])
    expect(shown.ungrouped.map(r => r.name)).toEqual(['z/first'])
    expect(
      applyFilter(groupRepos([c, b, a], { groups: [], assign: {} }), { ...EMPTY_FILTER, sort: 'page' }).ungrouped.map(r => r.name)
    ).toEqual(['z/first', 'a/second', 'm/third'])
  })

  it('repoKeys / fullNameKey', () => {
    expect(fullNameKey('Other-Dev/Agent-Hub')).toBe('other-dev/agent-hub')
    expect(fullNameKey('bad name')).toBeNull()
    expect(repoKeys(REPOS[0]!)).toEqual({ primary: 1, alias: 'octo/web' })
    expect(repoKeys(other)).toEqual({ primary: 'other-dev/agent-hub', alias: null })
  })

  it('assignOps：写主键并清掉别名；移出时一起清', () => {
    expect(assignOps([REPOS[0]!, other], 'bbbbbbbb', state)).toEqual([
      { op: 'assign', repoIds: [1, 'other-dev/agent-hub'], groupId: 'bbbbbbbb' },
      { op: 'assign', repoIds: ['octo/web'], groupId: null }
    ])
    expect(assignOps([REPOS[0]!], null, state)).toEqual([{ op: 'assign', repoIds: [1, 'octo/web'], groupId: null }])
    expect(assignOps([REPOS[1]!], 'aaaaaaaa', { groups: state.groups, assign: {} })).toEqual([
      { op: 'assign', repoIds: [2], groupId: 'aaaaaaaa' }
    ])
    expect(assignOps([repo(-1, 'x', { fullName: 'bad name' })], 'aaaaaaaa', state)).toEqual([])
  })
})
