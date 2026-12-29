import type { OwnerGroups } from '../../../src/core/groups/model'
import { changedOwners, mergeOwner, mergeOwners, sameOwners } from '../../../src/core/groups/repo-merge'

const A = 'aaaaaaaa'
const B = 'bbbbbbbb'
const C = 'cccccccc'
const D = 'dddddddd'

const base: OwnerGroups = {
  groups: [
    { id: A, name: 'A' },
    { id: B, name: 'B' }
  ],
  assign: { '1': A, '2': B }
}

describe('配置仓库的三方合并', () => {
  it('本地只调整顺序，远端修改归属时两者都保留', () => {
    const local = { ...base, groups: [...base.groups].reverse() }
    const remote = { ...base, assign: { ...base.assign, '3': A } }
    expect(changedOwners({ octo: base }, { octo: local })).toEqual(['octo'])
    expect(mergeOwner(base, local, remote)).toEqual({ groups: local.groups, assign: remote.assign })
  })

  it('同级分组两端顺序冲突时触发备份', () => {
    const make = (...ids: string[]) => ({ groups: ids.map(id => ({ id, name: id })), assign: {} })
    expect(mergeOwner(make(A, B, C), make(B, A, C), make(A, C, B))).toBeNull()
  })

  it('一台新增同级分组、另一台重排现有分组：新分组仍插在原位置', () => {
    const make = (...ids: string[]) => ({ groups: ids.map(id => ({ id, name: id })), assign: {} })
    const merged = mergeOwner(make(A, B), make(B, A), make(A, C, B))
    expect(merged?.groups.map(g => g.id)).toEqual([B, A, C])
  })

  it('两台各自新增同级分组：两个都保留各自的插入位置，不冲突', () => {
    const make = (...ids: string[]) => ({ groups: ids.map(id => ({ id, name: id })), assign: {} })
    const merged = mergeOwner(make(A, B), make(A, B, C), make(A, D, B))
    expect(merged?.groups.map(g => g.id)).toEqual([A, D, B, C])
  })

  it('一边没改取另一边；两边改成一样的照收', () => {
    const changed: OwnerGroups = { ...base, assign: { ...base.assign, '3': A } }
    expect(mergeOwner(base, base, changed)).toEqual(changed)
    expect(mergeOwner(base, changed, base)).toEqual(changed)
    expect(mergeOwner(base, changed, changed)).toEqual(changed)
  })

  it('按条目合并：不同的分组、不同的存储库互不影响；同一分组一边改名、一边移动也能合并', () => {
    const local: OwnerGroups = {
      groups: [
        { id: A, name: 'A2' },
        { id: B, name: 'B' },
        { id: C, name: 'C' }
      ],
      assign: { '1': A, '2': B, '4': C }
    }
    const remote: OwnerGroups = {
      groups: [
        { id: A, name: 'A' },
        { id: B, name: 'B', parent: A }
      ],
      assign: { '1': B, '2': B, '5': A }
    }
    const merged = mergeOwner(base, local, remote)
    expect(merged).not.toBeNull()
    expect([...merged!.groups].sort((x, y) => x.id.localeCompare(y.id))).toEqual([
      { id: A, name: 'A2' },
      { id: B, name: 'B', parent: A },
      { id: C, name: 'C' }
    ])
    expect(merged!.assign).toEqual({ '1': B, '2': B, '4': C, '5': A })
  })

  it('冲突：同一条目两边改得不同、一边删除一边修改、合并后违反模型规则', () => {
    expect(mergeOwner(base, { ...base, assign: { ...base.assign, '1': B } }, { ...base, assign: { '2': B } })).toBeNull()
    expect(
      mergeOwner(
        base,
        {
          ...base,
          groups: [
            { id: A, name: 'X' },
            { id: B, name: 'B' }
          ]
        },
        {
          ...base,
          groups: [
            { id: A, name: 'Y' },
            { id: B, name: 'B' }
          ]
        }
      )
    ).toBeNull()
    // 远端删了 B（存储库 2 上移），本机把存储库 3 归入 B：归属落空
    const remote: OwnerGroups = { groups: [{ id: A, name: 'A' }], assign: { '1': A } }
    const local: OwnerGroups = { ...base, assign: { ...base.assign, '3': B } }
    expect(mergeOwner(base, local, remote)).toBeNull()
    // 两边各新建了同名的同级分组
    const l2: OwnerGroups = { ...base, groups: [...base.groups, { id: C, name: 'N' }] }
    const r2: OwnerGroups = { ...base, groups: [...base.groups, { id: 'dddddddd', name: 'n' }] }
    expect(mergeOwner(base, l2, r2)).toBeNull()
  })

  it('全部所有者：冲突的以远端为准并列出；空的所有者去掉；没有基准时按空处理', () => {
    const result = mergeOwners(
      { octo: base },
      {
        octo: {
          ...base,
          groups: [
            { id: A, name: 'L' },
            { id: B, name: 'B' }
          ]
        },
        me: base
      },
      {
        octo: {
          ...base,
          groups: [
            { id: A, name: 'R' },
            { id: B, name: 'B' }
          ]
        },
        hubot: base
      }
    )
    expect(result.conflicts).toEqual(['octo'])
    expect(Object.keys(result.owners)).toEqual(['hubot', 'me', 'octo'])
    expect(result.owners.octo?.groups[0]?.name).toBe('R')
    expect(mergeOwners(null, { me: base }, {}).owners).toEqual({ me: base })
    expect(sameOwners({ x: { groups: [], assign: {} } }, {})).toBe(true)
    expect(changedOwners({ octo: base }, { octo: base, me: base })).toEqual(['me'])
  })
})
