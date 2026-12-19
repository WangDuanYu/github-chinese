/** 基于 <dialog> 的模态框：加在 <body> 上，关闭即移除。移植自 hash7ff/github-repository-groups（MIT） */
import { h } from './h'
import { addLayer } from './layer'

export interface Dialog {
  el: HTMLDialogElement
  body: HTMLElement
  close(): void
}

const openDialogs = new Set<HTMLDialogElement>()

/** 视图销毁时（Turbo 导航）关闭全部：对话框不能比所属页面活得久 */
export function closeAllDialogs(): void {
  for (const d of [...openDialogs]) {
    if (d.open) d.close()
    d.remove()
  }
  openDialogs.clear()
}

export function openDialog(title: string, opts: { className?: string } = {}): Dialog {
  const body = h('div', { className: 'gtf-dialog-body' })
  const close = (): void => {
    if (el.open) el.close()
    else {
      openDialogs.delete(el)
      el.remove()
    }
  }
  const el = h(
    'dialog',
    { className: `gtf-dialog ${opts.className ?? ''}`.trim() },
    h(
      'div',
      { className: 'gtf-dialog-head' },
      h('h2', { className: 'gtf-dialog-title' }, title),
      h('button', { className: 'gtf-btn gtf-dialog-close', type: 'button', ariaLabel: '关闭', onClick: () => close() }, '×')
    ),
    body
  )
  openDialogs.add(el)
  el.addEventListener('close', () => {
    openDialogs.delete(el)
    el.remove()
  })
  // 点击背景关闭
  el.addEventListener('click', e => {
    if (e.target === el) close()
  })
  addLayer(el)
  if (typeof el.showModal === 'function') el.showModal()
  else el.setAttribute('open', '')
  return { el, body, close }
}
