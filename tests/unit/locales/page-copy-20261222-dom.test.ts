import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const localeCases = [
  {
    locale: '简体',
    matcher: createMatcher(zhCN),
    cloudStart: '使用本地',
    cloudSessions: 'Copilot 云端会话',
    showBreakdown: '显示使用情况明细',
    hideBreakdown: '隐藏使用情况明细',
    usage: ['495.00 分钟', '355.54 GB·小时', '198.46 AI 单位', '0.56 小时', '0.28 GB·月'],
    notificationValues: ['存储库：', '状态：', '原因：', '作者：', '组织：', '已读', '未读', '已完成', '检查套件', '智能体会话已完成'],
    pullFilters: ['审查涉及', '审查涉及', '排除审查涉及'],
    pullLabels: ['贡献', '文档', '重复', '改进', '反馈', '适合新手的议题', '需要帮助', '无效', '疑问', '规则', '不予修复'],
    issueTypes: ['功能', '任务'],
    title: 'GitHub Copilot · 面向每位开发者和团队的计划与定价 · GitHub'
  },
  {
    locale: '繁体',
    matcher: createMatcher(zhTW),
    cloudStart: '使用本機',
    cloudSessions: 'Copilot 雲端工作階段',
    showBreakdown: '顯示使用量明細',
    hideBreakdown: '隱藏使用量明細',
    usage: ['495.00 分鐘', '355.54 GB·小時', '198.46 AI 單位', '0.56 小時', '0.28 GB·月'],
    notificationValues: ['儲存庫：', '狀態：', '原因：', '作者：', '組織：', '已讀', '未讀', '已完成', '檢查套件', '代理工作階段已完成'],
    pullFilters: ['審查涉及', '審查涉及', '排除審查涉及'],
    pullLabels: ['貢獻', '說明文件', '重複', '改進', '意見回饋', '適合新手的議題', '需要協助', '無效', '疑問', '規則', '不予修正'],
    issueTypes: ['功能', '任務'],
    title: 'GitHub Copilot · 為每位開發者和團隊提供的方案與定價 · GitHub'
  }
] as const

let translator: Translator | undefined
const originalUrl = window.location.href
const originalTitle = document.title

function start(html: string, matcher: ReturnType<typeof createMatcher>, path: string, pages: readonly PageKey[]): void {
  history.replaceState(null, '', path)
  expect(detectPages(new URL(location.href))).toEqual(expect.arrayContaining([...pages]))
  document.body.innerHTML = html
  translator = createTranslator({ matcher, host: window })
  translator.start()
}

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = originalTitle
  history.replaceState(null, '', originalUrl)
})

describe('2026-12-22 分拆 DOM 文案', () => {
  it.each(localeCases)('$locale：Copilot 说明跨过 .copilot 代码节点翻译', ({ matcher, cloudStart, cloudSessions }) => {
    start(
      '<p id="copy">Use the skills, custom agents and custom instructions in your local <code>.copilot</code> folder in Copilot cloud sessions and Codespaces.</p>',
      matcher,
      '/settings/copilot/coding_agent',
      ['common', 'settings']
    )
    expect(document.querySelector('#copy code')?.textContent).toBe('.copilot')
    expect(document.querySelector('#copy')?.textContent).toContain(cloudStart)
    expect(document.querySelector('#copy')?.textContent).toContain(cloudSessions)
    expect(document.querySelector('#copy')?.textContent).not.toContain('custom instructions')
  })

  it.each(localeCases)('$locale：账单用量值跨过数字节点翻译，按钮大小写均命中', ({ matcher, showBreakdown, hideBreakdown, usage }) => {
    start(
      '<button>Show usage breakdown</button><button>Hide usage breakdown</button>' +
        '<table><tbody><tr><td><span>495.00</span> minutes</td><td><span>355.54</span> gigabyte-hours</td>' +
        '<td><span>198.46</span> ai-units</td><td><span>0.56</span> hours</td><td><span>0.28</span> gigabyte-months</td></tr></tbody></table>',
      matcher,
      '/settings/billing/usage?period=3',
      ['common', 'settings']
    )
    expect([...document.querySelectorAll('button')].map(button => button.textContent)).toEqual([showBreakdown, hideBreakdown])
    expect([...document.querySelectorAll('td')].map(cell => cell.textContent?.trim())).toEqual(usage)
  })

  it.each(localeCases)('$locale：Copilot 方案标题的中间段可独立匹配', ({ matcher, title }) => {
    history.replaceState(null, '', '/features/copilot/plans')
    document.title = 'GitHub Copilot · Plans & pricing for every developer & team · GitHub'
    translator = createTranslator({ matcher, host: window, resolvePages: () => ['common', 'features'] })
    translator.start()
    expect(document.title).toBe(title)
  })

  it.each(localeCases)('$locale：通知筛选器只放行固定查询值', ({ matcher, notificationValues }) => {
    const fixedValues = ['repo:', 'is:', 'reason:', 'author:', 'org:', 'read', 'unread', 'done', 'check-suite', 'agent-session-finished']
    const options = [...fixedValues, 'octocat', 'octo-org/hello-world']
      .map(value => `<li data-type="filter-item"><span class="ActionListItem-label">${value}</span></li>`)
      .join('')
    start(`<query-builder><ul class="QueryBuilder-ListWrap">${options}</ul></query-builder>`, matcher, '/notifications', [
      'common',
      'notifications'
    ])
    const labels = [...document.querySelectorAll('.ActionListItem-label')].map(label => label.textContent)
    expect(labels.slice(0, fixedValues.length)).toEqual(notificationValues)
    expect(labels.slice(fixedValues.length)).toEqual(['octocat', 'octo-org/hello-world'])
  })

  it.each(localeCases)('$locale：拉取请求筛选项与默认标签、类型建议翻译', ({ matcher, pullFilters, pullLabels, issueTypes }) => {
    const labels = [
      'contribution',
      'documentation',
      'duplicate',
      'enhancement',
      'feedback',
      'good first issue',
      'help wanted',
      'invalid',
      'question',
      'rule',
      'wontfix',
      'acme-special-label'
    ]
    const labelRows = labels
      .map(label => `<li role="option" aria-label="${label}, Label"><span class="displayName__sample">${label}</span></li>`)
      .join('')
    const typeRows = ['Feature', 'Task', 'Epic']
      .map(type => `<li role="option" aria-label="${type}, Type"><span class="displayName__sample">${type}</span></li>`)
      .join('')
    start(
      `<p id="filters"><span>Review involves</span> / <span>Has review involves</span> / <span>Exclude review-involves</span></p>` +
        `<ul role="listbox">${labelRows}${typeRows}</ul>`,
      matcher,
      '/pulls/authored',
      ['common', 'pulls']
    )
    expect(document.querySelector('#filters')?.textContent).toBe(`${pullFilters[0]} / 有${pullFilters[1]} / ${pullFilters[2]}`)
    const translatedNames = [...document.querySelectorAll('.displayName__sample')].map(element => element.textContent)
    expect(translatedNames).toEqual([...pullLabels, 'acme-special-label', ...issueTypes, 'Epic'])
  })

  it.each(localeCases)('$locale：账单数值变化后整段、注释分隔及元素分隔均翻译', async ({ matcher, locale }) => {
    const values = ['13.00 minutes', '1.12 hours', '369.10 gigabyte-hours', '0.88 gigabyte-months']
    const expected = ['13.00 分钟', '1.12 小时', '369.10 GB·小时', '0.88 GB·月'].map(value =>
      locale === '繁体' ? value.replace('分钟', '分鐘').replace('小时', '小時') : value
    )
    const formats = [
      (value: string) => value,
      (value: string) => value.replace(' ', '<!-- --> '),
      (value: string) => value.replace(/^(\S+)/, '<span>$1</span>')
    ]
    start(
      formats.map(format => '<div>' + values.map(value => `<p>${format(value)}</p>`).join('') + '</div>').join(''),
      matcher,
      '/settings/billing/usage?period=3&group=0&customer=15387909',
      ['common', 'settings']
    )
    expect([...document.querySelectorAll('p')].map(element => element.textContent)).toEqual([...expected, ...expected, ...expected])
    document.querySelector('p')!.textContent = '1,234.500 minutes'
    await settle()
    expect(document.querySelector('p')!.textContent).toBe(locale === '繁体' ? '1,234.500 分鐘' : '1,234.500 分钟')
  })

  it.each(localeCases)('$locale：筛选菜单重绘、替换与复用节点后按名称表翻译', async ({ matcher, pullLabels, issueTypes, locale }) => {
    start(
      '<input id="query" value="label:documentation type:Feature"><span id="type-heading">Type</span><ul id="options"></ul>',
      matcher,
      '/pulls/authored',
      ['common', 'pulls']
    )
    expect($('#type-heading').textContent).toBe(locale === '繁体' ? '類型' : '类型')
    $('#options').innerHTML =
      '<li id="label-option" role="option" data-telemetry-action="shared.filter.select_suggestion" aria-label="documentation, Label" data-value="documentation">' +
      '<span class="displayName__sample" id="label">documentation</span></li>' +
      '<li id="type-option" role="option" aria-label="Feature, Type"><span data-component="ActionList.Item.Label" id="type">Feature</span></li>'
    await settle()
    expect($('#label').textContent).toBe(pullLabels[1])
    expect($('#type').textContent).toBe(issueTypes[0])
    ;($('#label').firstChild as Text).data = 'documentation'
    ;($('#type').firstChild as Text).data = 'Task'
    await settle()
    expect($('#label').textContent).toBe(pullLabels[1])
    expect($('#type').textContent).toBe(issueTypes[1])
    $('#label').innerHTML = '<mark>doc</mark>umentation'
    $('#type').innerHTML = '<span>Fea</span><span>ture</span>'
    await settle()
    expect($('#label').textContent).toBe(pullLabels[1])
    expect($('#type').textContent).toBe(issueTypes[0])
    $('#label-option').setAttribute('aria-label', 'documentation, Author')
    $('#type-option').setAttribute('aria-label', 'Feature, Assignee')
    await settle()
    expect($('#label').textContent).toBe('documentation')
    expect($('#type').textContent).toBe('Feature')
    $('#label-option').setAttribute('aria-label', 'documentation, Label')
    $('#type-option').setAttribute('aria-label', 'Feature, Type')
    await settle()
    expect($('#label').textContent).toBe(pullLabels[1])
    expect($('#type').textContent).toBe(issueTypes[0])
    $('#label').innerHTML = '<mark>doc</mark>umentation-custom'
    $('#type').textContent = 'Epic'
    await settle()
    expect($('#label').textContent).toBe('documentation-custom')
    expect($('#type').textContent).toBe('Epic')
    expect(($('#query') as HTMLInputElement).value).toBe('label:documentation type:Feature')
    expect($('#label-option').getAttribute('data-value')).toBe('documentation')
  })

  it.each(localeCases)('$locale：区分固定操作和同名用户内容，停用时还原拆分名称', ({ matcher, pullLabels, issueTypes, locale }) => {
    const items = [
      ['No Label', 'Label', 'No label'],
      ['Has Label', 'Label', 'Has label'],
      ['No Type', 'Type', 'No type'],
      ['Has Type', 'Type', 'Has type'],
      ['good first issue', 'Label', '<mark>good</mark> first issue'],
      ['Feature', 'Type', '<span>Fea</span>ture'],
      ['documentation', 'Type', 'documentation'],
      ['Open', 'Label', 'Open'],
      ['documentation', 'Author', 'documentation'],
      ['Task', 'Repository', 'Task']
    ]
    start(
      '<ul>' +
        items
          .map(
            ([name, kind, content]) =>
              `<li role="option" aria-label="${name}, ${kind}"><span class="displayName__sample">${content}</span></li>`
          )
          .join('') +
        '</ul>',
      matcher,
      '/pulls/authored',
      ['common', 'pulls']
    )
    const names = () => [...document.querySelectorAll('.displayName__sample')].map(element => element.textContent)
    const operations = locale === '繁体' ? ['無標籤', '有標籤', '無類型', '有類型'] : ['无标签', '有标签', '无类型', '有类型']
    expect(names()).toEqual([...operations, pullLabels[5], issueTypes[0], 'documentation', 'Open', 'documentation', 'Task'])
    translator!.stop()
    expect(names()).toEqual([
      'No label',
      'Has label',
      'No type',
      'Has type',
      'good first issue',
      'Feature',
      'documentation',
      'Open',
      'documentation',
      'Task'
    ])
    expect(document.querySelector('mark')!.textContent).toBe('good')
  })
})
