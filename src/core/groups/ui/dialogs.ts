/**
 * 分组视图的对话框：新建、重命名（同名即合并）、删除、移动到、批量添加存储库。
 * 移植自 hash7ff/github-repository-groups（MIT）的 groupDialogs.ts、moveDialog.ts、pickerDialog.ts
 */
import { checkGroupName, type GroupDef } from '../model'
import { byName, type RepoSummary } from '../tree'
import { openDialog } from './dialog'
import { clear, h } from './h'

export const plural = (n: number): string => `${n} 个存储库`
const subgroups = (n: number): string => `${n} 个子分组`
const contents = (count: number, subs: number): string =>
  [count > 0 ? plural(count) : '', subs > 0 ? subgroups(subs) : ''].filter(Boolean).join('和')

const errorText = (e: unknown): string => (e instanceof Error ? e.message : String(e))

/** 新建空分组（顶层或 parentName 之内）；存储库之后再拖入、移动或批量添加 */
export function openNewGroupDialog(opts: {
  parentName: string | null
  siblings: readonly GroupDef[]
  onCreate(name: string): Promise<void>
}): void {
  const dlg = openDialog(opts.parentName === null ? '新建分组' : `在「${opts.parentName}」中新建分组`)
  const input = h('input', { className: 'gtf-input', type: 'text', placeholder: '例如：前端', ariaLabel: '分组名称' })
  const hint = h('p', { className: 'gtf-preview' })
  const btn = h('button', { className: 'gtf-btn gtf-btn-primary', type: 'button' }, '创建分组')
  const error = h('p', { className: 'gtf-error', hidden: true })
  const update = (): void => {
    const res = checkGroupName(input.value, opts.siblings)
    const blank = input.value.trim() === ''
    hint.textContent = blank ? '' : !res.ok ? res.error : res.existing ? `此处已有「${res.existing.name}」。` : ''
    hint.className = blank || (res.ok && !res.existing) ? 'gtf-preview' : 'gtf-preview gtf-error'
    btn.disabled = !res.ok || res.existing !== null
  }
  const submit = async (): Promise<void> => {
    const res = checkGroupName(input.value, opts.siblings)
    if (!res.ok || res.existing) return
    btn.disabled = true
    btn.textContent = '保存中…'
    error.hidden = true
    try {
      await opts.onCreate(res.name)
      dlg.close()
    } catch (e) {
      error.textContent = errorText(e)
      error.hidden = false
      btn.disabled = false
      btn.textContent = '创建分组'
    }
  }
  input.addEventListener('input', update)
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) void submit()
  })
  btn.addEventListener('click', () => void submit())
  dlg.body.append(
    h('label', { className: 'gtf-field' }, h('span', { className: 'gtf-field-label' }, '分组名称'), input),
    hint,
    h(
      'div',
      { className: 'gtf-dialog-foot' },
      h('span', { className: 'gtf-spacer' }),
      h('button', { className: 'gtf-btn', type: 'button', onClick: () => dlg.close() }, '取消'),
      btn
    ),
    error
  )
  update()
  input.focus()
}

/** 重命名；与同级分组同名时改为合并到该分组（存储库与子分组移过去，本分组删除） */
export function openRenameDialog(opts: {
  name: string
  id: string
  count: number
  subgroups: number
  groups: readonly GroupDef[]
  onRename(newName: string): Promise<void>
}): void {
  const dlg = openDialog(`重命名「${opts.name}」`)
  const input = h('input', { className: 'gtf-input', type: 'text', ariaLabel: '新分组名称' })
  input.value = opts.name
  const summary = h('p', {})
  const error = h('p', { className: 'gtf-error', hidden: true })
  const btn = h('button', { className: 'gtf-btn gtf-btn-primary', type: 'button' }, '重命名')
  const update = (): void => {
    const res = checkGroupName(input.value, opts.groups, opts.id)
    if (!res.ok) {
      summary.textContent = res.error
      summary.className = 'gtf-error'
      btn.textContent = '重命名'
      btn.disabled = true
      return
    }
    summary.className = ''
    if (res.name === opts.name) {
      summary.textContent = ''
      btn.textContent = '重命名'
      btn.disabled = true
      return
    }
    const moving = contents(opts.count, opts.subgroups)
    summary.textContent = res.existing
      ? `此处已有「${res.existing.name}」：${moving || '（无内容）'}将移入其中，「${opts.name}」将被删除。`
      : `把「${opts.name}」重命名为「${res.name}」。`
    btn.textContent = res.existing ? `合并到「${res.existing.name}」` : '重命名'
    btn.disabled = false
  }
  input.addEventListener('input', update)
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing && !btn.disabled) btn.click()
  })
  btn.addEventListener('click', async () => {
    const res = checkGroupName(input.value, opts.groups, opts.id)
    if (!res.ok) return
    btn.disabled = true
    const label = btn.textContent
    btn.textContent = '保存中…'
    try {
      await opts.onRename(res.name)
      dlg.close()
    } catch (e) {
      error.textContent = errorText(e)
      error.hidden = false
      btn.disabled = false
      btn.textContent = label
    }
  })
  dlg.body.append(
    h('label', { className: 'gtf-field' }, h('span', { className: 'gtf-field-label' }, '新分组名称'), input),
    summary,
    h(
      'div',
      { className: 'gtf-dialog-foot' },
      h('span', { className: 'gtf-spacer' }),
      h('button', { className: 'gtf-btn', type: 'button', onClick: () => dlg.close() }, '取消'),
      btn
    ),
    error
  )
  update()
  input.focus()
  input.select()
}

function deleteSummary(opts: { count: number; subgroups: number; parentName: string | null }): string {
  if (opts.count === 0 && opts.subgroups === 0) return '该分组是空的。'
  if (opts.parentName !== null) return `其中的${contents(opts.count, opts.subgroups)}将上移到「${opts.parentName}」。`
  const parts = [
    opts.count > 0 ? `${plural(opts.count)}将变为未分组` : '',
    opts.subgroups > 0 ? `${subgroups(opts.subgroups)}将变为顶层分组` : ''
  ]
  return `${parts.filter(Boolean).join('，')}。`
}

/** parentName：内容上移到的分组；顶层分组为 null */
export function openDeleteDialog(opts: {
  name: string
  count: number
  subgroups: number
  parentName: string | null
  onDelete(): Promise<void>
}): void {
  const dlg = openDialog(`删除分组「${opts.name}」？`)
  const error = h('p', { className: 'gtf-error', hidden: true })
  const btn = h('button', { className: 'gtf-btn gtf-btn-danger', type: 'button' }, '删除分组')
  btn.addEventListener('click', async () => {
    btn.disabled = true
    btn.textContent = '删除中…'
    try {
      await opts.onDelete()
      dlg.close()
    } catch (e) {
      error.textContent = errorText(e)
      error.hidden = false
      btn.disabled = false
      btn.textContent = '删除分组'
    }
  })
  dlg.body.append(
    h('p', {}, deleteSummary(opts)),
    h('p', {}, h('strong', {}, '不会改动你的存储库。'), '只是从本浏览器中删除这个分组，GitHub 上没有任何变化。'),
    h(
      'div',
      { className: 'gtf-dialog-foot' },
      h('span', { className: 'gtf-spacer' }),
      h('button', { className: 'gtf-btn', type: 'button', onClick: () => dlg.close() }, '取消'),
      btn
    ),
    error
  )
}

/** 可移动到的位置。id 为 null：分组的顶层，或存储库的未分组。不可用的位置仍列出（变灰并注明原因） */
export interface Destination {
  id: string | null
  label: string
  depth: number
  note?: string
  disabled?: boolean
}

export function openDestinationDialog(title: string, items: readonly Destination[], onSelect: (id: string | null) => void): void {
  const dlg = openDialog(title)
  const list = h('div', { className: 'gtf-menu' })
  for (const d of items) {
    const btn = h(
      'button',
      {
        className: `gtf-menu-item ${d.disabled ? 'gtf-menu-item-current' : ''}`.trim(),
        type: 'button',
        disabled: d.disabled === true,
        onClick: () => {
          dlg.close()
          onSelect(d.id)
        }
      },
      h('span', { className: 'gtf-menu-item-label' }, d.label),
      d.note ? h('span', { className: 'gtf-menu-item-meta' }, d.note) : null
    )
    btn.style.paddingLeft = `${10 + Math.max(0, d.depth - 1) * 18}px`
    list.append(btn)
  }
  dlg.body.append(list)
  list.querySelector<HTMLButtonElement>('.gtf-menu-item:not([disabled])')?.focus()
}

/** 一次把多个存储库移入已有分组 */
export function openAddRepositoriesDialog(opts: {
  groupName: string
  repos: readonly RepoSummary[]
  memberIds: ReadonlySet<number>
  onAdd(repoIds: number[]): Promise<void>
}): void {
  const dlg = openDialog(`向「${opts.groupName}」添加存储库`, { className: 'gtf-dialog-wide' })
  const selected = new Set<number>()
  const available = [...opts.repos].filter(r => !opts.memberIds.has(r.id)).sort(byName)
  const filter = h('input', { className: 'gtf-input', type: 'search', placeholder: '筛选存储库…', ariaLabel: '筛选存储库' })
  const list = h('div', { className: 'gtf-picker' })
  const count = h('span', { className: 'gtf-muted' })
  const confirm = h('button', { className: 'gtf-btn gtf-btn-primary', type: 'button' }, '添加')
  const error = h('p', { className: 'gtf-error', hidden: true })
  const update = (): void => {
    count.textContent = `已选 ${selected.size} 个存储库`
    confirm.disabled = selected.size === 0
  }
  const render = (): void => {
    clear(list)
    const q = filter.value.trim().toLowerCase()
    let shown = 0
    for (const r of available) {
      if (q && !r.name.toLowerCase().includes(q)) continue
      shown++
      const cb = h('input', { type: 'checkbox' })
      cb.checked = selected.has(r.id)
      cb.addEventListener('change', () => {
        if (cb.checked) selected.add(r.id)
        else selected.delete(r.id)
        update()
      })
      list.append(
        h(
          'label',
          { className: 'gtf-picker-item' },
          cb,
          h('span', { className: 'gtf-picker-name' }, r.name),
          r.private ? h('span', { className: 'gtf-label' }, '私有') : null,
          r.archived ? h('span', { className: 'gtf-label gtf-label-attention' }, '已存档') : null
        )
      )
    }
    if (shown === 0) list.append(h('p', { className: 'gtf-empty' }, '没有匹配的存储库。'))
  }
  filter.addEventListener('input', render)
  const tools = h(
    'div',
    { className: 'gtf-picker-tools' },
    h(
      'button',
      {
        className: 'gtf-link-btn',
        type: 'button',
        onClick: () => {
          for (const r of available) selected.add(r.id)
          render()
          update()
        }
      },
      '全选'
    ),
    h(
      'button',
      {
        className: 'gtf-link-btn',
        type: 'button',
        onClick: () => {
          selected.clear()
          render()
          update()
        }
      },
      '清除'
    )
  )
  confirm.addEventListener('click', async () => {
    if (selected.size === 0) return
    confirm.disabled = true
    confirm.textContent = '移动中…'
    error.hidden = true
    try {
      await opts.onAdd([...selected])
      dlg.close()
    } catch (e) {
      error.textContent = errorText(e)
      error.hidden = false
      confirm.disabled = false
      confirm.textContent = '添加'
    }
  })
  dlg.body.append(
    available.length === 0
      ? h('p', { className: 'gtf-empty' }, '所有存储库都已在这个分组中。')
      : h('p', { className: 'gtf-muted' }, '已在此分组中的存储库不列出。要移出，把它拖到别处，或用其所在行的「⋯」。'),
    filter,
    tools,
    list,
    h(
      'div',
      { className: 'gtf-dialog-foot' },
      count,
      h('span', { className: 'gtf-spacer' }),
      h('button', { className: 'gtf-btn', type: 'button', onClick: () => dlg.close() }, '取消'),
      confirm
    ),
    error
  )
  render()
  update()
  filter.focus()
}
