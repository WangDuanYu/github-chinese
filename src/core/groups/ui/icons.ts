/**
 * 图标来自内嵌的小字体（见 icon-font.ts，Bootstrap Icons 子集，MIT）：从字节构造，不从地址加载
 * （GitHub 的内容安全策略只允许自己的字体来源）。移植自 hash7ff/github-repository-groups（MIT）
 */
import { h } from './h'
import { ICON_FONT_WOFF_BASE64, ICONS, type IconName } from './icon-font'

let registered = false

/** 向页面注册 gtf-icons 字体（只一次）；加载完成前图标空白，不会显示错的字 */
export function registerIconFont(): void {
  if (registered || typeof FontFace === 'undefined') return
  registered = true
  try {
    const bytes = Uint8Array.from(atob(ICON_FONT_WOFF_BASE64), c => c.charCodeAt(0))
    const face = new FontFace('gtf-icons', bytes)
    document.fonts.add(face)
    void face.load().catch(() => undefined)
  } catch {
    // 按钮仍有文字与标签
  }
}

export function icon(name: IconName): HTMLElement {
  const el = h('span', { className: 'gtf-icon' }, ICONS[name])
  el.setAttribute('aria-hidden', 'true')
  return el
}
