/**
 * 分组视图的样式：只用 GitHub（Primer）的 CSS 变量，随 GitHub 的浅色、深色主题。
 * 移植自 hash7ff/github-repository-groups（MIT）的 src/content/content.css；由 view.ts 以 <style> 插入页面
 */
export const GROUPS_STYLE_ID = 'ghp-groups-style'

export const GROUPS_CSS = `
/* Only Primer CSS variables so the UI follows GitHub's light/dark theme (variable names verified 2026-09-03). */
.gtf-root { margin: 0 0 16px; color: var(--fgColor-default); font-size: 14px; }

/* toolbar */
.gtf-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 12px 0; }
.gtf-segmented { display: inline-flex; border: 1px solid var(--borderColor-default); border-radius: 6px; overflow: hidden; }
.gtf-seg-btn { font: inherit; font-size: 12px; font-weight: 500; padding: 4px 10px; border: 0; background: var(--bgColor-default); color: var(--fgColor-muted); cursor: pointer; }
.gtf-seg-btn + .gtf-seg-btn { border-left: 1px solid var(--borderColor-default); }
.gtf-seg-btn[aria-pressed="true"] { background: var(--bgColor-neutral-muted); color: var(--fgColor-default); font-weight: 600; }
.gtf-toolbar-status { color: var(--fgColor-muted); font-size: 12px; margin-left: auto; }
.gtf-btn { font: inherit; font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 6px; border: 1px solid var(--borderColor-default); background: var(--button-default-bgColor-rest, var(--bgColor-default)); color: var(--fgColor-default); cursor: pointer; }
.gtf-btn:hover { background: var(--bgColor-neutral-muted); }
a.gtf-btn { text-decoration: none; display: inline-block; }
.gtf-btn-with-icon { display: inline-flex; align-items: center; gap: 6px; }

/* icons: an embedded subset of Bootstrap Icons (see ui/iconFont.ts) */
.gtf-icon { font-family: "gtf-icons"; font-style: normal; font-weight: normal; font-variant: normal; text-transform: none; line-height: 1; font-size: 14px; display: inline-block; -webkit-font-smoothing: antialiased; }

/* groups */
.gtf-group { border: 1px solid var(--borderColor-default); border-radius: 6px; margin-bottom: 12px; overflow: hidden; }
.gtf-group-head { position: relative; display: flex; align-items: center; background: var(--bgColor-muted); }
.gtf-group-head .gtf-group-header { flex: 1; }
/* Column layout at every depth: grip at 8px, caret at 28px (+ indent), names and repositories at 48px (+ indent). */
.gtf-group-header { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; font: inherit; font-size: 14px; font-weight: 600; padding: 8px 12px 8px calc(28px + var(--gtf-indent, 0px)); border: 0; background: var(--bgColor-muted); color: var(--fgColor-default); cursor: pointer; }
.gtf-group-header-static { cursor: default; }
.gtf-group-header:not(.gtf-group-header-static):hover { background: var(--bgColor-neutral-muted); }
.gtf-caret { display: inline-flex; width: 12px; color: var(--fgColor-muted); }
.gtf-caret .gtf-icon { font-size: 12px; }

/* subgroups: indented sections inside the top-level box (see groupNode in ui/view.ts) */
.gtf-subgroup { border-top: 1px solid var(--borderColor-muted); }
.gtf-subgroup > .gtf-group-head, .gtf-subgroup > .gtf-group-head .gtf-group-header { background: transparent; }
.gtf-subgroup > .gtf-group-head .gtf-group-header:hover { background: var(--bgColor-neutral-muted); }
.gtf-group-empty { margin: 0; padding: 10px 12px 10px calc(48px + var(--gtf-indent, 0px)); border-top: 1px solid var(--borderColor-muted); color: var(--fgColor-muted); font-size: 13px; }

/* the two handles of everything movable: grip (drag) on the left, ⋯ (menu) on the right */
.gtf-grip { position: absolute; left: 8px; top: 50%; transform: translateY(-50%); display: flex; padding: 6px 0; color: var(--fgColor-muted); cursor: grab; opacity: .55; user-select: none; }
.gtf-repo:hover > .gtf-grip, .gtf-group-head:hover > .gtf-grip { opacity: 1; }
.gtf-more-btn { flex: none; display: inline-flex; align-items: center; margin-right: 12px; padding: 4px 6px; border: 0; border-radius: 6px; background: transparent; color: var(--fgColor-muted); line-height: 1; cursor: pointer; }
.gtf-repo-actions .gtf-more-btn { margin-right: 0; } /* the row's own 12px padding: ⋯ lines up with the groups' */
.gtf-more-btn:hover, .gtf-more-btn[aria-expanded="true"] { background: var(--bgColor-neutral-muted); color: var(--fgColor-default); }

/* drag and drop */
.gtf-dragging { opacity: .45; }
.gtf-drop-before { box-shadow: 0 -3px var(--fgColor-accent); }
.gtf-drop-after { box-shadow: 0 3px var(--fgColor-accent); }
.gtf-drop-target { outline: 2px solid var(--fgColor-accent); outline-offset: -2px; }
.gtf-drop-target > .gtf-group-head, .gtf-drop-target > .gtf-group-head .gtf-group-header { background: var(--bgColor-accent-muted, var(--bgColor-neutral-muted)); }
.gtf-drop-invalid { outline: 2px dashed var(--fgColor-danger); outline-offset: -2px; }
.gtf-drop-bar { position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 2147483000; box-sizing: border-box; width: min(560px, 90vw); padding: 16px; border: 2px dashed var(--fgColor-accent); border-radius: 10px; background: var(--bgColor-default); color: var(--fgColor-default); font-size: 14px; text-align: center; box-shadow: 0 8px 24px rgba(0, 0, 0, .25); }
.gtf-drop-bar.gtf-drop-target { outline: none; border-style: solid; background: var(--bgColor-accent-muted, var(--bgColor-default)); }
.gtf-just-added > .gtf-group-head { animation: gtf-just-added 2s ease-out; }
@keyframes gtf-just-added { from { box-shadow: inset 0 0 0 2px var(--fgColor-accent); } to { box-shadow: inset 0 0 0 2px transparent; } }

/* floating messages (ui/toast.ts): over the page, so the list never moves */
.gtf-toasts { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 2147483000; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
.gtf-toast { display: flex; align-items: center; gap: 12px; box-sizing: border-box; max-width: min(640px, 92vw); padding: 10px 14px; border-radius: 8px; background: var(--bgColor-emphasis, #25292e); color: var(--fgColor-onEmphasis, #fff); font-size: 14px; box-shadow: 0 8px 24px rgba(0, 0, 0, .3); pointer-events: auto; }
.gtf-toast[hidden] { display: none; }
.gtf-toast-error, .gtf-toast-hint-bad { background: var(--bgColor-danger-emphasis, #cf222e); }
.gtf-toast-hint { background: var(--bgColor-accent-emphasis, #0969da); }
.gtf-toast-action { padding: 0; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 600; text-decoration: underline; cursor: pointer; }
.gtf-toast-close { padding: 0 2px; border: 0; background: transparent; color: inherit; font-size: 16px; line-height: 1; opacity: .8; cursor: pointer; }

/* ⋯ menus (ui/menu.ts) */
.gtf-popover-menu { position: fixed; inset: auto; margin: 0; box-sizing: border-box; min-width: 200px; padding: 6px; border: 1px solid var(--borderColor-default); border-radius: 8px; background: var(--overlay-bgColor, var(--bgColor-default)); color: var(--fgColor-default); font-size: 14px; box-shadow: 0 8px 24px rgba(0, 0, 0, .25); }
.gtf-popover-menu:popover-open { display: flex; flex-direction: column; gap: 2px; }
.gtf-count { font-size: 12px; font-weight: 500; padding: 0 7px; border-radius: 2em; background: var(--bgColor-neutral-muted); color: var(--fgColor-muted); }
.gtf-ungrouped .gtf-group-name { color: var(--fgColor-muted); }
.gtf-conflicts { border-color: var(--fgColor-attention); }
.gtf-conflicts .gtf-group-name { color: var(--fgColor-attention); }
.gtf-conflict-note { color: var(--fgColor-attention); font-size: 12px; }

/* repository rows */
.gtf-repos { list-style: none; margin: 0; padding: 0; }
.gtf-repo { position: relative; display: flex; justify-content: space-between; gap: 12px; padding: 12px 12px 12px calc(48px + var(--gtf-indent, 0px)); border-top: 1px solid var(--borderColor-muted); }
.gtf-repo-main { min-width: 0; flex: 1; }
.gtf-repo-title { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.gtf-repo-name { font-weight: 600; font-size: 15px; color: var(--fgColor-accent); text-decoration: none; }
.gtf-repo-name:hover { text-decoration: underline; }
.gtf-label { font-size: 11px; font-weight: 500; line-height: 16px; padding: 0 6px; border: 1px solid var(--borderColor-default); border-radius: 2em; color: var(--fgColor-muted); }
.gtf-label-attention { color: var(--fgColor-attention); border-color: var(--fgColor-attention); }
.gtf-repo-desc { margin: 4px 0 0; color: var(--fgColor-muted); font-size: 13px; }
.gtf-repo-meta { display: flex; gap: 12px; margin-top: 6px; color: var(--fgColor-muted); font-size: 12px; }
.gtf-repo-actions { flex: 0 0 auto; display: flex; align-items: center; align-self: center; }

/* states */
.gtf-loading, .gtf-empty { color: var(--fgColor-muted); padding: 8px 0; }
.gtf-error { color: var(--fgColor-danger); }
.gtf-error-panel, .gtf-notice { border: 1px solid var(--borderColor-default); border-radius: 6px; padding: 12px; background: var(--bgColor-muted); }
.gtf-error-panel { border-color: var(--fgColor-danger); }
.gtf-error-panel p { margin: 0 0 8px; }
.gtf-actions { display: flex; gap: 8px; flex-wrap: wrap; }


/* dialogs */
.gtf-dialog { border: 1px solid var(--borderColor-default); border-radius: 12px; padding: 0; width: min(440px, 92vw); color: var(--fgColor-default); background: var(--bgColor-default); font-size: 14px; box-shadow: 0 8px 24px rgba(0,0,0,.3); }
.gtf-dialog-wide { width: min(560px, 92vw); }
.gtf-dialog::backdrop { background: rgba(0, 0, 0, .5); }
.gtf-dialog-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--borderColor-default); }
.gtf-dialog-title { margin: 0; font-size: 14px; font-weight: 600; }
.gtf-dialog-body { padding: 12px 16px 16px; }
.gtf-dialog-foot { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
.gtf-spacer { flex: 1; }
.gtf-btn-primary { background: #1f883d; border-color: #1f883d; color: #fff; }
.gtf-btn-primary:hover { background: #1a7f37; }
.gtf-btn[disabled] { opacity: .55; cursor: default; }
.gtf-menu { display: flex; flex-direction: column; gap: 2px; }
.gtf-menu-item { display: flex; justify-content: space-between; align-items: center; width: 100%; text-align: left; font: inherit; padding: 8px 10px; border: 0; border-radius: 6px; background: transparent; color: var(--fgColor-default); cursor: pointer; }
.gtf-menu-item:hover:not([disabled]) { background: var(--bgColor-neutral-muted); }
.gtf-menu-item[disabled] { color: var(--fgColor-muted); cursor: default; }
.gtf-menu-item-meta { color: var(--fgColor-muted); font-size: 12px; }
.gtf-menu-sep { border: 0; border-top: 1px solid var(--borderColor-default); margin: 6px 0; }
.gtf-field { display: block; margin-bottom: 8px; }
.gtf-field-label { display: block; font-weight: 600; margin: 8px 0 4px; }
.gtf-input { width: 100%; box-sizing: border-box; font: inherit; padding: 6px 10px; border: 1px solid var(--borderColor-default); border-radius: 6px; background: var(--bgColor-default); color: var(--fgColor-default); }
.gtf-preview { margin: 4px 0 8px; font-size: 12px; color: var(--fgColor-muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.gtf-notice-attention { border-color: var(--fgColor-attention); margin: 8px 0; font-size: 13px; }
.gtf-check { display: block; margin-top: 6px; font-size: 12px; }
.gtf-picker { max-height: 240px; overflow: auto; border: 1px solid var(--borderColor-default); border-radius: 6px; margin-top: 6px; }
.gtf-picker-item { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-top: 1px solid var(--borderColor-muted); cursor: pointer; }
.gtf-picker-item:first-child { border-top: 0; }
.gtf-picker-item:hover { background: var(--bgColor-neutral-muted); }
.gtf-picker-item-disabled { color: var(--fgColor-muted); cursor: default; }
.gtf-picker-name { flex: 1; }
.gtf-muted { color: var(--fgColor-muted); font-size: 12px; }
.gtf-menu-item-danger { color: var(--fgColor-danger); }
.gtf-btn-danger { background: var(--bgColor-danger-muted); border-color: var(--fgColor-danger); color: var(--fgColor-danger); }
.gtf-btn-danger:hover { background: var(--fgColor-danger); color: #fff; }
.gtf-conflict-cell { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }

/* filter chips coming from GitHub's own controls */
.gtf-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0 0 10px; font-size: 12px; }
.gtf-chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px; border: 1px solid var(--borderColor-default); border-radius: 2em; background: var(--bgColor-muted); color: var(--fgColor-default); text-decoration: none; }
.gtf-chip:hover { background: var(--bgColor-neutral-muted); }
.gtf-chip-x { color: var(--fgColor-muted); font-weight: 600; }
.gtf-lang-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 5px; vertical-align: -1px; }
.gtf-repo-lang { display: inline-flex; align-items: center; }
.gtf-repo-stat { display: inline-flex; align-items: center; gap: 4px; color: inherit; text-decoration: none; }
.gtf-repo-stat:hover { color: var(--fgColor-accent); }
.gtf-octicon { fill: currentColor; flex: none; }
.gtf-picker-tools { display: flex; gap: 12px; margin: 6px 0 0; }
.gtf-link-btn { font: inherit; font-size: 12px; padding: 0; border: 0; background: none; color: var(--fgColor-accent); cursor: pointer; }
.gtf-link-btn:hover { text-decoration: underline; }

`

/** 插入样式（只一次） */
export function ensureGroupsStyle(doc: Document): void {
  if (doc.getElementById(GROUPS_STYLE_ID)) return
  const style = doc.createElement('style')
  style.id = GROUPS_STYLE_ID
  style.textContent = GROUPS_CSS
  ;(doc.head ?? doc.documentElement).append(style)
}
