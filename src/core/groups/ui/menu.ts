/**
 * 「⋯」按钮的下拉菜单：基于 Popover API，位于页面之上的顶层，Esc 或点击别处关闭。
 * 移植自 hash7ff/github-repository-groups（MIT）
 */
import { h } from './h'
import { addLayer } from './layer'

export type MenuItem = { label: string; onSelect(): void; disabled?: boolean; note?: string; danger?: boolean } | 'separator'

const openMenus = new Set<HTMLElement>()
/** 菜单打开着的「⋯」按钮，与在菜单打开时按下的按钮（这次按下是关闭菜单，随后的 click 不要再打开） */
const openAnchors = new Set<HTMLElement>()
const watched = new WeakSet<HTMLElement>()
const pressedWhileOpen = new WeakSet<HTMLElement>()

function watch(anchor: HTMLElement): void {
  if (watched.has(anchor)) return
  watched.add(anchor)
  anchor.addEventListener(
    'pointerdown',
    () => (openAnchors.has(anchor) ? pressedWhileOpen.add(anchor) : pressedWhileOpen.delete(anchor)),
    true
  )
}

function hide(menu: HTMLElement): void {
  if (typeof menu.hidePopover === 'function') {
    try {
      menu.hidePopover()
      return
    } catch {
      // 不在顶层（环境不支持 Popover）：直接移除
    }
  }
  menu.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'closed' }))
}

export function closeAllMenus(): void {
  for (const m of [...openMenus]) hide(m)
}

export function openMenu(anchor: HTMLElement, items: readonly MenuItem[]): HTMLElement | null {
  watch(anchor)
  if (pressedWhileOpen.has(anchor)) {
    pressedWhileOpen.delete(anchor)
    return null
  }
  closeAllMenus()
  const menu = h('div', { className: 'gtf-popover-menu' })
  menu.setAttribute('popover', 'auto')
  menu.setAttribute('role', 'menu')
  for (const item of items) {
    if (item === 'separator') {
      menu.append(h('hr', { className: 'gtf-menu-sep' }))
      continue
    }
    const btn = h(
      'button',
      {
        className: `gtf-menu-item ${item.danger ? 'gtf-menu-item-danger' : ''}`.trim(),
        type: 'button',
        disabled: item.disabled === true,
        onClick: () => {
          hide(menu)
          item.onSelect()
        }
      },
      h('span', { className: 'gtf-menu-item-label' }, item.label),
      item.note ? h('span', { className: 'gtf-menu-item-meta' }, item.note) : null
    )
    btn.setAttribute('role', 'menuitem')
    menu.append(btn)
  }
  const buttons = (): HTMLButtonElement[] => [...menu.querySelectorAll<HTMLButtonElement>('.gtf-menu-item:not([disabled])')]
  let escaped = false
  menu.addEventListener('keydown', e => {
    if (e.key === 'Escape') escaped = true
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const list = buttons()
    const i = list.indexOf(document.activeElement as HTMLButtonElement)
    list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus()
  })
  const closeOnScroll = (): void => hide(menu)
  menu.addEventListener('toggle', e => {
    if ((e as Event & { newState?: string }).newState !== 'closed') return
    openAnchors.delete(anchor)
    anchor.setAttribute('aria-expanded', 'false')
    if (escaped && anchor.isConnected) anchor.focus()
    window.removeEventListener('scroll', closeOnScroll, true)
    openMenus.delete(menu)
    menu.remove()
  })
  addLayer(menu)
  openMenus.add(menu)
  openAnchors.add(anchor)
  if (typeof menu.showPopover === 'function') {
    try {
      menu.showPopover()
    } catch {
      // 不支持时照常显示（定位为 fixed）
    }
  }
  anchor.setAttribute('aria-expanded', 'true')
  // 按钮下方右对齐；下方放不下时在上方
  const a = anchor.getBoundingClientRect()
  const m = menu.getBoundingClientRect()
  const below = a.bottom + 4
  const top = below + m.height > window.innerHeight - 8 ? Math.max(8, a.top - 4 - m.height) : below
  const left = Math.min(Math.max(8, a.right - m.width), window.innerWidth - m.width - 8)
  menu.style.top = `${top}px`
  menu.style.left = `${left}px`
  window.addEventListener('scroll', closeOnScroll, true)
  buttons()[0]?.focus()
  return menu
}
