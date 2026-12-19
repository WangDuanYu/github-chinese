// @vitest-environment-options { "url": "https://github.com/microsoft/vscode/milestones?state=closed" }
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAutoLoader, HIDDEN_NAV_ATTRIBUTE, PAGE_NAV_ATTRIBUTE, type AutoLoader } from '../../../src/core/auto-load'
import { PAGE_BREAK_CLASS } from '../../../src/core/page-break'

/** 简化自里程碑页的 Primer ListView：元数据、生成的 ID、列表和外置 React 分页。 */
function milestonesPage(numbers: readonly number[], page: number, next?: number): string {
  const rows = numbers
    .map(
      number =>
        `<li id="_R_${page}_-list-view-node-${number}" class="listItem__X41oTe milestoneRow__l1JaZo" role="listitem" tabindex="-1">` +
        '<div class="container__mDVuhO" data-listview-item-title-container="true"><h3>' +
        `<a href="https://github.com/microsoft/vscode/milestone/${number}">Milestone ${number}</a></h3></div>` +
        '<div class="container__VGL_Vt"><div class="inner__Rm1Enx"><div class="listDateContainer__HAVX8b">' +
        '<span>No due date</span></div></div></div></li>'
    )
    .join('')
  const pagination =
    '<nav data-component="Pagination" aria-label="分页" class="prc-Pagination-PaginationContainer-HEhGo">' +
    `<div><a aria-current="page" href="?state=closed&amp;page=${page}">${page}</a>` +
    (next ? `<a rel="next" href="?state=closed&amp;page=${next}">Next</a>` : '<a rel="next" aria-disabled="true">Next</a>') +
    '</div></nav>'
  return (
    '<react-app><main><div><div role="group" aria-label="Milestones" class="milestoneListWrapper__jyuNdJ">' +
    `<div id="_R_${page}_-list-view-container" class="container__uZQXyV"><h2>List view</h2>` +
    '<div><a data-testid="open-milestone-tab" href="/microsoft/vscode/milestones">Open</a>' +
    '<a data-testid="closed-milestone-tab" href="?state=closed">Closed</a></div>' +
    `<ul class="ul__5IxUHb withMetadata__klorrw" role="list" data-listview-component="items-list">${rows}</ul>` +
    '</div></div>' +
    pagination +
    '</div></main></react-app>'
  )
}

let loader: AutoLoader | undefined

afterEach(() => {
  loader?.stop()
  loader = undefined
  document.body.innerHTML = ''
})

describe('里程碑列表自动加载', () => {
  it('在议题范围内加载已关闭里程碑的后续页面，保留筛选条件并在末页停止', async () => {
    history.replaceState(null, '', '/microsoft/vscode/milestones?state=closed')
    document.body.innerHTML = milestonesPage([471, 470, 469], 1, 2)
    const fetchPage = vi.fn(async () => milestonesPage([468, 467], 2))
    const watchers = new Map<Element, () => void>()
    loader = createAutoLoader(document, {
      active: () => true,
      scopes: () => ['issues'],
      fetchPage,
      pageLabel: page => `第 ${page} 页`,
      watch: (element, near) => {
        watchers.set(element, near)
        return () => {
          watchers.delete(element)
        }
      }
    })
    const originalNav = document.querySelector('nav')!
    expect(watchers.has(originalNav)).toBe(true)
    watchers.get(originalNav)!()
    await vi.waitFor(() => {
      expect(document.querySelectorAll('[data-listview-component="items-list"] > li[role="listitem"]')).toHaveLength(5)
    })
    expect(fetchPage).toHaveBeenCalledExactlyOnceWith('https://github.com/microsoft/vscode/milestones?state=closed&page=2')
    expect([...document.querySelectorAll('li h3 a')].map(link => link.textContent)).toEqual([
      'Milestone 471',
      'Milestone 470',
      'Milestone 469',
      'Milestone 468',
      'Milestone 467'
    ])
    expect(document.querySelector(`.${PAGE_BREAK_CLASS}`)?.textContent).toBe('第 2 页')
    expect(originalNav.hasAttribute(HIDDEN_NAV_ATTRIBUTE)).toBe(true)
    const replacement = document.querySelector(`[${PAGE_NAV_ATTRIBUTE}]`)!
    expect(replacement.querySelector('[aria-current="page"]')?.textContent).toBe('2')
    expect(watchers.has(replacement)).toBe(false)
  })
})
