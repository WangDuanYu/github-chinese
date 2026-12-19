/**
 * 极简的元素构造。字符串子节点一律作为文本节点插入，来自 GitHub 的字符串不会被当作 HTML 解析。
 * 移植自 hash7ff/github-repository-groups（MIT）的 src/content/ui/h.ts
 */
export type Child = Node | string | null | undefined | false

export interface Props {
  className?: string
  id?: string
  title?: string
  href?: string
  type?: string
  hidden?: boolean
  disabled?: boolean
  placeholder?: string
  ariaLabel?: string
  onClick?: (event: MouseEvent) => void
  onInput?: (event: Event) => void
  dataset?: Record<string, string>
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  if (props.className) el.className = props.className
  if (props.id) el.id = props.id
  if (props.title) el.title = props.title
  if (props.hidden) el.hidden = true
  if (props.ariaLabel) el.setAttribute('aria-label', props.ariaLabel)
  if (props.href && el instanceof HTMLAnchorElement) el.href = props.href
  if (props.type && (el instanceof HTMLButtonElement || el instanceof HTMLInputElement)) el.type = props.type
  if (props.placeholder && el instanceof HTMLInputElement) el.placeholder = props.placeholder
  if (props.disabled && (el instanceof HTMLButtonElement || el instanceof HTMLInputElement)) el.disabled = true
  if (props.onClick) el.addEventListener('click', props.onClick as EventListener)
  if (props.onInput) el.addEventListener('input', props.onInput)
  if (props.dataset) for (const [k, v] of Object.entries(props.dataset)) el.dataset[k] = v
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue
    el.append(typeof child === 'string' ? document.createTextNode(child) : child)
  }
  return el
}

export function clear(el: HTMLElement): void {
  while (el.firstChild) el.removeChild(el.firstChild)
}

/**
 * 标记为不翻译：汉化引擎的退出标记（见 core/ignore 的 EXIT_SELECTORS），浏览器翻译也跳过。
 * 分组界面直接用中文写成，不经翻译引擎，两者互不干扰
 */
export function noTranslate<T extends HTMLElement>(el: T): T {
  el.setAttribute('translate', 'no')
  el.setAttribute('data-gcn-ignore', '')
  el.classList.add('notranslate')
  return el
}
