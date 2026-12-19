import type { RepoSummary } from '../../../src/core/groups/tree'

/** 测试用的存储库摘要 */
export function repo(id: number, name: string, extra: Partial<RepoSummary> = {}): RepoSummary {
  return {
    id,
    name,
    fullName: `octo/${name}`,
    owner: 'octo',
    private: false,
    description: null,
    language: null,
    pushedAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    htmlUrl: `https://github.com/octo/${name}`,
    archived: false,
    fork: false,
    mirror: false,
    template: false,
    stargazers: 0,
    forks: 0,
    ...extra
  }
}
