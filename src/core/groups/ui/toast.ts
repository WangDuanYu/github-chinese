/**
 * 浮在窗口底部的提示，不挤动列表。拖动时的说明另占一行，不遮住错误或撤销按钮。
 * 移植自 hash7ff/github-repository-groups（MIT）
 */
import { clear, h } from './h'
import { addLayer } from './layer'

export interface ToastAction {
  label: string
  run(): void
}

export class Toaster {
  private readonly stack: HTMLElement
  private readonly message: HTMLElement
  private readonly note: HTMLElement
  private timer: number | undefined
  private hasAction = false

  constructor() {
    this.note = h('div', { className: 'gtf-toast', hidden: true })
    this.message = h('div', { className: 'gtf-toast', hidden: true })
    this.message.setAttribute('role', 'status')
    this.message.setAttribute('aria-live', 'polite')
    this.stack = h('div', { className: 'gtf-toasts' }, this.note, this.message)
    addLayer(this.stack)
  }

  private ensureAttached(): void {
    if (!this.stack.isConnected) addLayer(this.stack)
  }

  /** ok：自动消失；error：留到手动关闭 */
  show(kind: 'ok' | 'error', text: string, action?: ToastAction): void {
    this.ensureAttached()
    this.hasAction = action !== undefined
    if (this.timer !== undefined) clearTimeout(this.timer)
    this.timer = undefined
    clear(this.message)
    this.message.className = `gtf-toast gtf-toast-${kind}`
    this.message.append(h('span', { className: 'gtf-toast-text' }, text))
    if (action) {
      this.message.append(
        h(
          'button',
          {
            className: 'gtf-toast-action',
            type: 'button',
            onClick: () => {
              this.hide()
              action.run()
            }
          },
          action.label
        )
      )
    }
    this.message.append(h('button', { className: 'gtf-toast-close', type: 'button', ariaLabel: '关闭', onClick: () => this.hide() }, '×'))
    this.message.hidden = false
    if (kind === 'ok') this.timer = window.setTimeout(() => this.hide(), 6000)
  }

  hide(): void {
    if (this.timer !== undefined) clearTimeout(this.timer)
    this.timer = undefined
    this.hasAction = false
    this.message.hidden = true
  }

  /** 撤销按钮所属的修改已不是最近一次：收起提示 */
  retireAction(): void {
    if (this.hasAction) this.hide()
  }

  /** 拖放到此处会怎样（ok），或为什么不能（bad）；只在拖动时显示 */
  hint(kind: 'ok' | 'bad', text: string): void {
    this.ensureAttached()
    this.note.className = `gtf-toast gtf-toast-hint${kind === 'bad' ? ' gtf-toast-hint-bad' : ''}`
    this.note.textContent = text
    this.note.hidden = false
  }

  hideHint(): void {
    this.note.hidden = true
  }

  remove(): void {
    this.hide()
    this.stack.remove()
  }
}
