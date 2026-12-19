import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

describe.each([
  ['zh-CN', zhCN],
  ['zh-TW', zhTW]
] as const)('%s 議題內嵌檔案預覽行號', (_language, bundle) => {
  it('翻譯動態單行和多行範圍，保留後續提交連結文字', () => {
    const matcher = createMatcher(bundle)
    expect(matcher.translate('Line 47 in', ['issues'])).toBe('第 47 行，提交')
    expect(matcher.translateRaw('Line 47 in ', ['issues'])).toBe('第 47 行，提交 ')
    expect(matcher.translate('Lines 1 to 8 in', ['issues'])).toBe('第 1 至 8 行，提交')
    expect(matcher.translate('Lines 12 to 203 in', ['issues'])).toBe('第 12 至 203 行，提交')
  })

  it('翻译议题正文中 GitHub 生成的预览行号，保护正文、文件名、提交链接和代码', () => {
    history.replaceState(null, '', '/konsheng/Sensitive-lexicon/issues/2')
    document.body.innerHTML = '<div class="markdown-body">' +
      '<p id="prose">Line 47 in <a href="/owner/repo/commit/4e5b60d">4e5b60d</a></p>' +
      '<div class="Box Box--condensed my-2"><div class="Box-header f6">' +
      '<p class="mb-0 text-bold"><a id="file" href="/owner/repo/blob/4e5b60d/file#L47">Line 47 in</a></p>' +
      '<p id="preview" class="mb-0 color-fg-muted">\n  Line 47\n in\n <a data-pjax="true" class="commit-tease-sha Link--inTextBlock" href="/owner/repo/commit/4e5b60d">4e5b60d</a></p>' +
      '</div><div class="Box-body blob-wrapper-embedded"><pre id="snippet">Lines 1 to 8 in</pre></div></div></div>'
    const translator = createTranslator({ host: window, matcher: createMatcher(bundle) })
    try {
      translator.start()
      expect(document.querySelector('#preview')?.textContent?.trim().replace(/\s+/g, ' ')).toBe('第 47 行，提交 4e5b60d')
      expect(document.querySelector('#preview a')?.getAttribute('href')).toBe('/owner/repo/commit/4e5b60d')
      expect(document.querySelector('#prose')?.textContent).toBe('Line 47 in 4e5b60d')
      expect(document.querySelector('#file')?.textContent).toBe('Line 47 in')
      expect(document.querySelector('#snippet')?.textContent).toBe('Lines 1 to 8 in')
    } finally {
      translator.stop()
      document.body.replaceChildren()
      history.replaceState(null, '', '/')
    }
  })
})
