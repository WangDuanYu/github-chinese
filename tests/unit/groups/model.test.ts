import { describe, expect, it } from 'vitest'
import {
  applyOps,
  checkGroupName,
  cleanName,
  depthOf,
  emptyOwnerGroups,
  GROUP_NAME_MAX,
  GROUPS_MAX,
  heightOf,
  isGroupId,
  MAX_DEPTH,
  moveGroupProblem,
  newGroupId,
  normalizeGroups,
  parseImport,
  parseOps,
  pathTo,
  rebuildOwner,
  sameGroups,
  uniqueName,
  type GroupOp,
  type OwnerGroups
} from '../../../src/core/groups/model'

const A = 'aaaaaaaa'
const B = 'bbbbbbbb'
const C = 'cccccccc'
const D = 'dddddddd'

function build(ops: GroupOp[], from: OwnerGroups = emptyOwnerGroups()): OwnerGroups {
  const res = applyOps(from, ops)
  if (!res.ok) throw new Error(res.error)
  return res.state
}

/** 客户A > 前端 > Web，另有顶层「工具」 */
function sample(): OwnerGroups {
  return build([
    { op: 'create', id: A, name: '客户A' },
    { op: 'create', id: B, name: '前端', parent: A },
    { op: 'create', id: C, name: 'Web', parent: B },
    { op: 'create', id: D, name: '工具' },
    { op: 'assign', repoIds: [1, 2], groupId: C },
    { op: 'assign', repoIds: [3], groupId: A },
    { op: 'assign', repoIds: [4], groupId: D }
  ])
}

describe('分组树操作', () => {
  it('仅调整同级分组，保留子树、归属和原始数据', () => {
    const s = build([{ op: 'create', id: 'eeeeeeee', name: '文档', parent: A }], sample())
    const op = { op: 'reorder', id: B, target: 'eeeeeeee', side: 'after' } as const
    expect(parseOps([op])).toEqual([op])
    expect(parseOps([{ ...op, side: 'inside' }])).toBeNull()
    const result = build([op], s)
    expect(result.groups.filter(g => g.parent === A).map(g => g.id)).toEqual(['eeeeeeee', B])
    expect(result.groups.find(g => g.id === C)?.parent).toBe(B)
    expect(result.assign).toEqual(s.assign)
    expect(s.groups.filter(g => g.parent === A).map(g => g.id)).toEqual([B, 'eeeeeeee'])
    for (const target of [B, D, 'ffffffff']) expect(applyOps(s, [{ ...op, target }]).ok).toBe(false)
  })

  it('新建：顶层与嵌套，名称去空白', () => {
    const s = build([
      { op: 'create', id: A, name: '  客户   A ' },
      { op: 'create', id: B, name: '前端', parent: A }
    ])
    expect(s.groups).toEqual([
      { id: A, name: '客户 A' },
      { id: B, name: '前端', parent: A }
    ])
  })

  it('最多 3 层：第 4 层拒绝', () => {
    const s = sample()
    expect(depthOf(s.groups, C)).toBe(MAX_DEPTH)
    const res = applyOps(s, [{ op: 'create', id: 'eeeeeeee', name: '太深', parent: C }])
    expect(res).toEqual({ ok: false, error: '分组最多嵌套 3 层。' })
  })

  it('同级重名（不区分大小写）拒绝，不同级可以重名', () => {
    const s = sample()
    expect(applyOps(s, [{ op: 'create', id: 'eeeeeeee', name: 'web', parent: B }]).ok).toBe(false)
    expect(applyOps(s, [{ op: 'create', id: 'eeeeeeee', name: 'Web' }]).ok).toBe(true)
  })

  it('保留名「未分组」与 Ungrouped 不能用', () => {
    expect(checkGroupName('未分组', []).ok).toBe(false)
    expect(checkGroupName('UNGROUPED', []).ok).toBe(false)
  })

  it('名称校验：空、过长', () => {
    expect(checkGroupName('   ', [])).toEqual({ ok: false, error: '请输入分组名称。' })
    expect(checkGroupName('长'.repeat(GROUP_NAME_MAX + 1), []).ok).toBe(false)
    expect(checkGroupName('长'.repeat(GROUP_NAME_MAX), []).ok).toBe(true)
  })

  it('cleanName 去掉控制字符', () => {
    expect(cleanName(' a\u0000b   c\n')).toBe('ab c')
  })

  it('重命名与已有同级重名时拒绝（界面改走合并）', () => {
    const s = sample()
    expect(applyOps(s, [{ op: 'rename', id: D, name: '客户a' }]).ok).toBe(false)
    expect(build([{ op: 'rename', id: D, name: '工具集' }], s).groups.find(g => g.id === D)?.name).toBe('工具集')
  })

  it('移动分组：连同子树；不能移进自己的子孙；超深拒绝', () => {
    const s = sample()
    expect(moveGroupProblem(s.groups, A, C)).toBe('inside')
    expect(moveGroupProblem(s.groups, A, A)).toBe('self')
    expect(moveGroupProblem(s.groups, B, A)).toBe('current')
    // 前端（2 层子树）移到 工具 下：1 + 2 = 3，可以
    expect(moveGroupProblem(s.groups, B, D)).toBeNull()
    const moved = build([{ op: 'move', id: B, parent: D }], s)
    expect(pathTo(moved.groups, C).map(g => g.name)).toEqual(['工具', '前端', 'Web'])
    // 客户A（3 层子树）移到 工具 下：超过 3 层
    expect(moveGroupProblem(s.groups, A, D)).toBe('too-deep')
    expect(applyOps(s, [{ op: 'move', id: A, parent: D }]).ok).toBe(false)
    // 移到顶层
    const top = build([{ op: 'move', id: C, parent: null }], s)
    expect(top.groups.find(g => g.id === C)?.parent).toBeUndefined()
  })

  it('移动到已有同名分组的位置：name-taken', () => {
    const s = build([{ op: 'create', id: 'eeeeeeee', name: 'Web' }], sample())
    expect(moveGroupProblem(s.groups, C, null)).toBe('name-taken')
  })

  it('删除：子分组与存储库上移一层；顶层分组的存储库变为未分组', () => {
    const s = sample()
    const del = build([{ op: 'delete', id: B }], s)
    expect(del.groups.find(g => g.id === C)?.parent).toBe(A)
    expect(del.assign).toMatchObject({ '1': C, '3': A })
    const delTop = build([{ op: 'delete', id: D }], s)
    expect(delTop.assign['4']).toBeUndefined()
  })

  it('删除时上移的子分组与上级的同名分组冲突：追加 (2)', () => {
    const s = build([{ op: 'create', id: 'eeeeeeee', name: 'Web', parent: A }], sample())
    const del = build([{ op: 'delete', id: B }], s)
    expect(del.groups.find(g => g.id === C)?.name).toBe('Web (2)')
  })

  it('合并：存储库与子分组并入目标，原分组删除', () => {
    const s = sample()
    const merged = build([{ op: 'merge', id: A, into: D }], build([{ op: 'move', id: C, parent: A }], s))
    expect(merged.groups.some(g => g.id === A)).toBe(false)
    expect(merged.assign['3']).toBe(D)
    expect(merged.groups.find(g => g.id === B)?.parent).toBe(D)
    expect(applyOps(s, [{ op: 'merge', id: A, into: C }]).ok).toBe(false)
  })

  it('归入与移出；未知分组、无效 ID 拒绝；全有或全无', () => {
    const s = sample()
    const out = build([{ op: 'assign', repoIds: [1], groupId: null }], s)
    expect(out.assign['1']).toBeUndefined()
    expect(applyOps(s, [{ op: 'assign', repoIds: [5], groupId: 'zzzzzzzz' }]).ok).toBe(false)
    const res = applyOps(s, [
      { op: 'assign', repoIds: [9], groupId: D },
      { op: 'assign', repoIds: [-1], groupId: D }
    ])
    expect(res.ok).toBe(false)
    expect(s.assign['9']).toBeUndefined()
  })

  it('分组数上限', () => {
    const ops: GroupOp[] = Array.from({ length: GROUPS_MAX }, (_, i) => ({
      op: 'create',
      id: `g${String(i).padStart(7, '0')}`,
      name: `G${i}`
    }))
    const full = build(ops)
    expect(applyOps(full, [{ op: 'create', id: 'zzzzzzzz', name: 'one more' }]).ok).toBe(false)
  })

  it('不改动传入的状态', () => {
    const s = sample()
    const copy = JSON.parse(JSON.stringify(s)) as OwnerGroups
    build([{ op: 'delete', id: A }], s)
    expect(s).toEqual(copy)
  })
})

describe('辅助函数', () => {
  it('uniqueName', () => {
    expect(uniqueName('Web', [{ id: A, name: 'web' }])).toBe('Web (2)')
    expect(
      uniqueName('Web', [
        { id: A, name: 'web' },
        { id: B, name: 'Web (2)' }
      ])
    ).toBe('Web (3)')
    expect([...uniqueName('长'.repeat(GROUP_NAME_MAX), [{ id: A, name: '长'.repeat(GROUP_NAME_MAX) }])].length).toBeLessThanOrEqual(
      GROUP_NAME_MAX
    )
  })

  it('heightOf / pathTo 遇到环也会结束', () => {
    const cyclic = [
      { id: A, name: 'a', parent: B },
      { id: B, name: 'b', parent: A }
    ]
    expect(pathTo(cyclic, A).length).toBe(2)
    expect(heightOf(cyclic, A)).toBeGreaterThan(0)
  })

  it('normalizeGroups：环、缺失的上级、超深都改为顶层，重名追加 (2)', () => {
    const out = normalizeGroups([
      { id: A, name: 'x', parent: B },
      { id: B, name: 'x', parent: A },
      { id: C, name: 'y', parent: 'missing0' },
      { id: D, name: 'z', parent: D }
    ])
    expect(out.every(g => g.parent === undefined)).toBe(true)
    expect(out.map(g => g.name).sort()).toEqual(['x', 'x (2)', 'y', 'z'])
  })

  it('newGroupId 满足 ID 格式', () => {
    for (let i = 0; i < 20; i++) expect(isGroupId(newGroupId())).toBe(true)
    expect(newGroupId(() => 0)).toBe('000000000000')
  })

  it('sameGroups 识别同级顺序，忽略不同层级的交错和归属键顺序', () => {
    const s = sample()
    const shuffled: OwnerGroups = { groups: [...s.groups].reverse(), assign: Object.fromEntries(Object.entries(s.assign).reverse()) }
    expect(sameGroups(s, shuffled)).toBe(false)
    expect(sameGroups(s, { ...shuffled, groups: [s.groups[0]!, s.groups[3]!, s.groups[1]!, s.groups[2]!] })).toBe(true)
    expect(sameGroups(s, build([{ op: 'assign', repoIds: [1], groupId: null }], s))).toBe(false)
  })
})

describe('不可信输入', () => {
  it('parseOps 只接受格式正确的操作', () => {
    expect(parseOps([{ op: 'create', id: A, name: 'x', parent: null }])).toEqual([{ op: 'create', id: A, name: 'x', parent: null }])
    expect(parseOps([{ op: 'assign', repoIds: [1, 2], groupId: null }])).not.toBeNull()
    expect(parseOps([])).toBeNull()
    expect(parseOps([{ op: 'create', id: 'BAD', name: 'x' }])).toBeNull()
    expect(parseOps([{ op: 'assign', repoIds: ['1'], groupId: null }])).toBeNull()
    expect(parseOps([{ op: 'drop-table' }])).toBeNull()
  })

  it('rebuildOwner：丢弃未知分组的归属，修复环', () => {
    const res = rebuildOwner({
      groups: [
        { id: A, name: 'a', parent: B },
        { id: B, name: 'b', parent: A }
      ],
      assign: { '1': A, '2': 'unknown1', x: A }
    })
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.state.assign).toEqual({ '1': A })
  })

  it('rebuildOwner：重复 ID 拒绝', () => {
    expect(
      rebuildOwner({
        groups: [
          { id: A, name: 'a' },
          { id: A, name: 'b' }
        ]
      }).ok
    ).toBe(false)
  })

  it('parseImport：版本 1、2 可导入，所有者名小写；其他格式拒绝', () => {
    const v1 = parseImport({
      format: 'github-repository-groups',
      version: 1,
      owners: { Octo: { groups: [{ id: A, name: 'a' }], assign: { '7': A } } }
    })
    expect(v1).toEqual({ ok: true, owners: { octo: { groups: [{ id: A, name: 'a' }], assign: { '7': A } } } })
    expect(parseImport({ format: 'github-repository-groups', version: 3, owners: {} }).ok).toBe(false)
    expect(parseImport({ format: 'other', version: 2, owners: {} }).ok).toBe(false)
    expect(parseImport({ format: 'github-repository-groups', version: 2, owners: { 'bad name': {} } }).ok).toBe(false)
    expect(parseImport(null).ok).toBe(false)
  })
})

describe('按全名归属（新版仓库页上没有数字 ID 的存储库）', () => {
  it('assign 接受小写全名；不接受大写、多段、相对路径', async () => {
    const { isFullNameKey, isRepoKey, isAssignKey } = await import('../../../src/core/groups/model')
    const s = applyOps(emptyOwnerGroups(), [
      { op: 'create', id: A, name: '工具' },
      { op: 'assign', repoIds: ['other-dev/agent-hub', 207], groupId: A }
    ])
    expect(s.ok && s.state.assign).toEqual({ 'other-dev/agent-hub': A, '207': A })
    expect(
      applyOps(emptyOwnerGroups(), [
        { op: 'create', id: A, name: 'x' },
        { op: 'assign', repoIds: ['Ot/Agent-Hub'], groupId: A }
      ]).ok
    ).toBe(false)
    expect(
      applyOps(emptyOwnerGroups(), [
        { op: 'create', id: A, name: 'x' },
        { op: 'assign', repoIds: ['a/b/c'], groupId: A }
      ]).ok
    ).toBe(false)
    expect(isFullNameKey('octocat/deskbox')).toBe(true)
    expect(isFullNameKey('octocat/..')).toBe(false)
    expect(isFullNameKey('octocat')).toBe(false)
    expect(isRepoKey(5)).toBe(true)
    expect(isRepoKey('5')).toBe(false)
    expect(isAssignKey('5')).toBe(true)
    expect(isAssignKey('a/b')).toBe(true)
    expect(isAssignKey('0')).toBe(false)
    expect(parseOps([{ op: 'assign', repoIds: ['a/b', 3], groupId: null }])).toEqual([{ op: 'assign', repoIds: ['a/b', 3], groupId: null }])
    expect(parseOps([{ op: 'assign', repoIds: ['A B'], groupId: null }])).toBeNull()
  })

  it('rebuildOwner / parseImport：保留全名键并统一小写，丢弃无效键', () => {
    const r = rebuildOwner({ groups: [{ id: A, name: '工具' }], assign: { '207': A, 'Other-Dev/Agent-Hub': A, 'bad key': A, '-1': A } })
    expect(r.ok && r.state.assign).toEqual({ '207': A, 'other-dev/agent-hub': A })
    const file = parseImport({
      format: 'github-repository-groups',
      version: 2,
      owners: { octocat: { groups: [{ id: A, name: '工具' }], assign: { 'other-dev/agent-hub': A } } }
    })
    expect(file.ok && file.owners.octocat?.assign).toEqual({ 'other-dev/agent-hub': A })
  })
})
