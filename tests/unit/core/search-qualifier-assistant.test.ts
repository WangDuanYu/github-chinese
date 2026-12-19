// @vitest-environment-options { "url": "https://github.com/search?q=rust&type=repositories" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createSearchQualifierAssistant,
  replaceSearchQualifier,
  type SearchQualifierAssistant
} from '../../../src/core/search-qualifier-assistant'

let assistant: SearchQualifierAssistant | undefined
const rect = { x: 0, y: 0, left: 0, top: 0, right: 220, bottom: 32, width: 220, height: 32, toJSON: () => ({}) }
function makeVisible(element: HTMLElement): void {
  element.getClientRects = () => [rect] as unknown as DOMRectList
  element.getBoundingClientRect = () => rect as DOMRect
}
function addQuickSearch(
  parent: HTMLElement = document.body,
  value = 'rust language:go stars:>10'
): { dialog: HTMLDivElement; input: HTMLInputElement; listbox: HTMLUListElement } {
  const dialog = document.createElement('div')
  dialog.setAttribute('role', 'dialog')
  const form = document.createElement('form')
  form.setAttribute('action', '/search')
  const input = document.createElement('input')
  input.id = 'query-builder-test'
  input.type = 'text'
  input.value = value
  makeVisible(input)
  form.append(input)
  const listbox = document.createElement('ul')
  listbox.setAttribute('role', 'listbox')
  const option = document.createElement('li')
  option.setAttribute('role', 'none')
  const suggestion = document.createElement('a')
  suggestion.id = 'qs-option-search-plain-Rust'
  suggestion.dataset.testid = 'quick-search-suggestion'
  suggestion.setAttribute('role', 'option')
  suggestion.href = '/search?q=Rust'
  suggestion.textContent = 'Rust'
  option.append(suggestion)
  listbox.append(option)
  makeVisible(listbox)
  dialog.append(form, listbox)
  parent.append(dialog)
  return { dialog, input, listbox }
}
function start(locale: 'zh-CN' | 'zh-TW' | 'en' = 'zh-CN'): SearchQualifierAssistant {
  assistant = createSearchQualifierAssistant(document, { active: () => true, locale: () => locale })
  return assistant
}
async function flush(): Promise<void> {
  await Promise.resolve()
  await Promise.resolve()
}
function addSuggestionGroup(listbox: HTMLElement, label: string, ids: string[]): HTMLUListElement {
  const group = document.createElement('li')
  group.dataset.component = 'ActionList.Group'
  group.setAttribute('role', 'none')
  const list = document.createElement('ul')
  list.setAttribute('role', 'group')
  list.setAttribute('aria-label', label)
  for (const id of ids) {
    const item = document.createElement('li')
    item.dataset.component = 'ActionList.Item'
    item.setAttribute('role', 'none')
    const suggestion = document.createElement('a')
    suggestion.id = id
    suggestion.dataset.testid = 'quick-search-suggestion'
    suggestion.setAttribute('role', 'option')
    suggestion.href = '/' + id.slice(id.indexOf('-option-') + '-option-'.length)
    suggestion.textContent = id
    item.append(suggestion)
    list.append(item)
  }
  group.append(list)
  listbox.append(group)
  return list
}
function openFilters(): void {
  document.querySelector<HTMLDetailsElement>('[data-gcn-qualifier-details]')!.open = true
}

beforeEach(() => {
  document.body.innerHTML = ''
  localStorage.clear()
  history.replaceState(null, '', '/search?q=rust&type=repositories')
})
afterEach(() => {
  assistant?.stop()
  assistant = undefined
  document.body.innerHTML = ''
  localStorage.clear()
  vi.useRealTimers()
})

describe('search qualifier assistant', () => {
  it('replaces all qualifiers of the same kind and keeps other query terms', () => {
    expect(replaceSearchQualifier('rust language:go stars:>10 language:java', 'language', 'language:rust')).toBe(
      'rust stars:>10 language:rust'
    )
    expect(replaceSearchQualifier('vue', 'stars', 'stars:>100')).toBe('vue stars:>100')
    expect(replaceSearchQualifier('is:private rust', 'is', 'is:public')).toBe('rust is:public')
  })

  it('mounts inside the global search dropdown on any GitHub page and updates its native input', async () => {
    history.replaceState(null, '', '/dashboard')
    start()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    const { dialog, input, listbox } = addQuickSearch()
    await flush()
    const row = document.querySelector<HTMLElement>('[data-gcn-search-qualifier-assistant]')!
    expect(row.parentElement).toBe(dialog)
    expect(row.previousElementSibling).toBe(listbox)
    expect(row.querySelector('details[open]')).toBeNull()
    expect(row.querySelector('summary')?.textContent).toBe('搜索限定符')
    openFilters()
    const chip = [...row.querySelectorAll<HTMLButtonElement>('[data-gcn-qualifier-chip]')].find(button => button.textContent === 'Rust')!
    chip.click()
    expect(input.value).toBe('rust stars:>10 language:rust')
    expect(row.querySelector('[data-gcn-qualifier-preview] code')?.textContent).toBe('rust stars:>10 language:rust')
  })

  it('recognizes the quick-search combobox after its placeholder has been translated', () => {
    const { input } = addQuickSearch()
    input.removeAttribute('id')
    input.setAttribute('role', 'combobox')
    input.setAttribute('placeholder', '搜索或跳转到...')
    start()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).not.toBeNull()
    input.value = 'typescript'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    expect(document.querySelector('[data-gcn-qualifier-preview] code')?.textContent).toBe('typescript')
  })

  it('recognizes the current GitHub quick-search combobox and compact semantic groups', () => {
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    const input = document.createElement('input')
    input.setAttribute('role', 'combobox')
    input.value = 'react'
    makeVisible(input)
    const listbox = document.createElement('ul')
    listbox.setAttribute('role', 'listbox')
    const recent = addSuggestionGroup(listbox, 'Recent', ['_r_25_-option-current-user-search-react'])
    const repositories = addSuggestionGroup(listbox, 'Repositories', ['_r_25_-option-search-plain-react'])
    makeVisible(listbox)
    dialog.append(input, listbox)
    document.body.append(dialog)

    start()

    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).not.toBeNull()
    expect(recent.getAttribute('data-gcn-quick-search-pills')).toBe('recent')
    expect(repositories.getAttribute('data-gcn-quick-search-pills')).toBe('repositories')
    expect(document.getElementById('gcn-search-qualifier-assistant-style')?.textContent).toContain('border-radius:9999px')
  })

  it('removes the assistant and compact layout when the feature is disabled', () => {
    const { listbox } = addQuickSearch()
    let active = true
    assistant = createSearchQualifierAssistant(document, { active: () => active, locale: () => 'zh-CN' })
    const group = addSuggestionGroup(listbox, 'Recent', ['_r_25_-option-current-user-search-react'])
    assistant.refresh()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).not.toBeNull()
    expect(group.hasAttribute('data-gcn-quick-search-pills')).toBe(true)

    active = false
    assistant.refresh()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    expect(document.getElementById('gcn-search-qualifier-assistant-style')).toBeNull()
    expect(group.hasAttribute('data-gcn-quick-search-pills')).toBe(false)
  })

  it('does not treat an emoji picker combobox as the global quick-search input', async () => {
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    const form = document.createElement('form')
    form.setAttribute('action', '/issues/1/comment')
    const input = document.createElement('input')
    input.setAttribute('role', 'combobox')
    input.setAttribute('placeholder', 'Search emoji')
    makeVisible(input)
    form.append(input)
    const listbox = document.createElement('ul')
    listbox.setAttribute('role', 'listbox')
    makeVisible(listbox)
    dialog.append(form, listbox)
    document.body.append(dialog)

    start()
    await flush()

    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    expect(document.getElementById('gcn-search-qualifier-assistant-style')).toBeNull()
    input.value = 'smile'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await flush()
    expect(dialog.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    expect(listbox.querySelector('[data-gcn-quick-search-pills]')).toBeNull()
  })

  it('does not add search qualifiers to the GitHub user-status emoji picker', async () => {
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    dialog.dataset.component = 'Dialog'
    const title = document.createElement('h1')
    title.dataset.component = 'Dialog.Title'
    title.textContent = 'Select an Emoji'
    const input = document.createElement('input')
    input.dataset.testid = 'user-status-emoji-input'
    input.placeholder = 'Filter emoji'
    makeVisible(input)
    const listbox = document.createElement('ul')
    listbox.setAttribute('role', 'listbox')
    const option = document.createElement('li')
    option.dataset.testid = 'user-status-emoji-option-grinning'
    option.setAttribute('role', 'option')
    option.textContent = '😀 grinning'
    listbox.append(option)
    makeVisible(listbox)
    dialog.append(title, input, listbox)
    document.body.append(dialog)

    start()
    await flush()

    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    expect(document.getElementById('gcn-search-qualifier-assistant-style')).toBeNull()
    expect(dialog.querySelector('[data-gcn-quick-search-pills]')).toBeNull()
  })

  it('wraps only Recent and Repositories suggestions as native-style pills', async () => {
    const { listbox } = addQuickSearch()
    listbox.replaceChildren()
    const recent = addSuggestionGroup(listbox, 'Recent', ['_r_o_-option-recent-settings', '_r_o_-option-recent-issues']),
      repositories = addSuggestionGroup(listbox, 'Repositories', [
        '_r_o_-option-repo-setube/github-chinese',
        '_r_o_-option-repo-setube/stackprism'
      ]),
      suggestions = addSuggestionGroup(listbox, 'Suggestions', ['_r_o_-option-search-plain-issues'])
    const nativeLinks = [...listbox.querySelectorAll<HTMLAnchorElement>('[data-testid="quick-search-suggestion"]')],
      hrefs = nativeLinks.map(link => link.href)

    start()
    await flush()

    expect(recent.getAttribute('data-gcn-quick-search-pills')).toBe('recent')
    expect(repositories.getAttribute('data-gcn-quick-search-pills')).toBe('repositories')
    expect(suggestions.hasAttribute('data-gcn-quick-search-pills')).toBe(false)
    const style = document.getElementById('gcn-search-qualifier-assistant-style')
    expect(style?.textContent).toContain('data-gcn-quick-search-pills')
    expect(style?.textContent).toContain('border-radius:9999px')
    expect([...listbox.querySelectorAll<HTMLAnchorElement>('[data-testid="quick-search-suggestion"]')]).toEqual(nativeLinks)
    expect(nativeLinks.map(link => link.href)).toEqual(hrefs)

    let attributeChanges = 0
    const observer = new MutationObserver(records => {
      attributeChanges += records.length
    })
    observer.observe(listbox, { attributes: true, subtree: true })
    assistant!.refresh()
    await flush()
    observer.disconnect()
    expect(attributeChanges).toBe(0)

    assistant!.stop()
    expect(recent.hasAttribute('data-gcn-quick-search-pills')).toBe(false)
    expect(repositories.hasAttribute('data-gcn-quick-search-pills')).toBe(false)
    expect(document.getElementById('gcn-search-qualifier-assistant-style')).toBeNull()
  })

  it('does not create DOM mutations when refreshing an unchanged query preview', async () => {
    addQuickSearch()
    start()
    await flush()
    const row = document.querySelector<HTMLElement>('[data-gcn-search-qualifier-assistant]')!
    let mutationCount = 0
    const observer = new MutationObserver(records => {
      mutationCount += records.length
    })
    observer.observe(row, { childList: true, subtree: true })
    assistant!.refresh()
    await flush()
    await flush()
    observer.disconnect()
    expect(mutationCount).toBe(0)
  })

  it('waits for the dropdown, relocates after list replacement, and cleans up on close', async () => {
    start()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    const { dialog, listbox } = addQuickSearch()
    await flush()
    const row = document.querySelector('[data-gcn-search-qualifier-assistant]')!
    expect(row.previousElementSibling).toBe(listbox)

    const replacement = listbox.cloneNode(true) as HTMLUListElement
    makeVisible(replacement)
    listbox.replaceWith(replacement)
    await flush()
    expect(document.querySelectorAll('[data-gcn-search-qualifier-assistant]')).toHaveLength(1)
    expect(row.previousElementSibling).toBe(replacement)

    dialog.remove()
    await flush()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    const reopened = addQuickSearch()
    await flush()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')?.previousElementSibling).toBe(reopened.listbox)
  })

  it('when GitHub reuses a hidden dropdown, mounts on search focus and keeps recent/repository pills compact', () => {
    const { dialog, input, listbox } = addQuickSearch()
    const recent = addSuggestionGroup(listbox, 'Recent', ['_r_o_-option-recent-settings'])
    const repositories = addSuggestionGroup(listbox, 'Repositories', ['_r_o_-option-repo-setube/github-chinese'])
    dialog.style.display = 'none'

    start()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    expect(recent.hasAttribute('data-gcn-quick-search-pills')).toBe(false)

    dialog.style.display = ''
    input.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))

    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).not.toBeNull()
    expect(recent.getAttribute('data-gcn-quick-search-pills')).toBe('recent')
    expect(repositories.getAttribute('data-gcn-quick-search-pills')).toBe('repositories')
  })

  it('computes date qualifiers when clicked and submits on Ctrl/Meta click', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-05T12:00:00+08:00'))
    const { dialog, input } = addQuickSearch(document.body, 'vue')
    const submit = vi.fn(event => event.preventDefault())
    input.form!.addEventListener('submit', submit)
    start()
    openFilters()
    const dateChip = [...dialog.querySelectorAll<HTMLButtonElement>('[data-gcn-qualifier-chip]')].find(
      button => button.textContent === '近一周'
    )!
    dateChip.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }))
    expect(input.value).toBe('vue pushed:>2026-11-28')
    expect(submit).toHaveBeenCalledOnce()
  })

  it('persists the optional language filter and restores result styles on stop', () => {
    const list = document.createElement('div')
    list.dataset.testid = 'results-list'
    const noLanguage = document.createElement('div')
    noLanguage.style.display = 'grid'
    const hasLanguage = document.createElement('div')
    hasLanguage.innerHTML = '<span class="languageCircleWrapper__x"></span>'
    list.append(noLanguage, hasLanguage)
    document.body.append(list)
    addQuickSearch()
    start()
    const filter = document.querySelector<HTMLInputElement>('[data-gcn-qualifier-filter] input')!
    filter.checked = true
    filter.dispatchEvent(new Event('change', { bubbles: true }))
    expect(localStorage.getItem('gcn-search-qualifier-hide-language-less')).toBe('true')
    if (window.CSS?.supports('selector(:has(*))'))
      expect(document.body.getAttribute('data-gcn-search-qualifier-hide-language-less')).toBe('true')
    else expect(noLanguage.style.getPropertyValue('display')).toBe('none')
    expect(hasLanguage.style.getPropertyValue('display')).toBe('')
    assistant!.stop()
    assistant = undefined
    expect(noLanguage.style.getPropertyValue('display')).toBe('grid')
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
  })

  it('uses the selected UI language and removes itself after the dropdown closes', async () => {
    const { dialog } = addQuickSearch()
    start('zh-TW')
    expect(document.querySelector('[data-gcn-search-qualifier-assistant] summary')?.textContent).toBe('搜尋限定符')
    expect(document.querySelector('[data-gcn-qualifier-group] h3')?.textContent).toBe('搜尋範圍')
    dialog.remove()
    await flush()
    expect(document.querySelector('[data-gcn-search-qualifier-assistant]')).toBeNull()
    expect(document.getElementById('gcn-search-qualifier-assistant-style')).not.toBeNull()
    assistant!.stop()
    assistant = undefined
    expect(document.getElementById('gcn-search-qualifier-assistant-style')).toBeNull()
  })
})
