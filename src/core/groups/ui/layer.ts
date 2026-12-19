/**
 * 直接加到 <body> 的节点（对话框、菜单、提示、拖放条）都经这里。GitHub 的 Turbo 从快照恢复页面时会带回这些节点的
 * 无监听副本：记下活的节点，副本由 removeStrayLayers 去掉。移植自 hash7ff/github-repository-groups（MIT）
 */
import { noTranslate } from './h'

const live = new WeakSet<Element>()
const MARK = 'data-ghp-layer'

export function addLayer(el: HTMLElement): void {
  el.setAttribute(MARK, '')
  noTranslate(el)
  live.add(el)
  document.body.append(el)
}

/** 去掉恢复的快照带回的副本 */
export function removeStrayLayers(): void {
  for (const el of document.querySelectorAll(`[${MARK}]`)) if (!live.has(el)) el.remove()
}
