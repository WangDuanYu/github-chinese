import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { translateTitleText } from '../../../src/core/title'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $ } from './helpers'

const routeCases = [
  [
    '/dashboard',
    'GitHub Apps now trust Actions workflows as credentials',
    'GitHub 应用现在信任 Actions 工作流作为凭据',
    'GitHub 應用程式現在信任 Actions 工作流程作為憑證'
  ],
  ['/dashboard', 'Gemini Helium in GitHub Copilot', 'GitHub Copilot 中的 Gemini Helium', 'GitHub Copilot 中的 Gemini Helium'],
  [
    '/dashboard',
    'AI Scan adds alerts for weak and classical cryptography',
    'AI 扫描新增针对弱加密和传统密码学的警报',
    'AI 掃描新增針對弱式加密與傳統密碼學的警示'
  ],
  [
    '/19622574512/symmetrical-lamp/settings',
    'Dependabot alerts will be paused',
    'Dependabot 警报将暂停',
    'Dependabot 警示將暫停'
  ],
  [
    '/19622574512/symmetrical-lamp/transfer',
    'This will disable member organization discussions for 19622574512.',
    '这将禁用 19622574512 的成员组织讨论。',
    '這將停用 19622574512 的成員組織討論。'
  ],
  ['/enterprises/1114369638/security/overview', 'days', '天', '天'],
  ['/enterprises/1114369638/security/overview?view=remediation', 'Number of alerts', '警报数量', '警示數量'],
  [
    '/organizations/19622574512/settings/pull-requests/new?target=pull_request&enforcement=disabled',
    'Fix failing checks',
    '修复失败的检查',
    '修正失敗的檢查'
  ],
  [
    '/organizations/19622574512/settings/pull-requests/new?target=pull_request&enforcement=disabled',
    'Resolve merge conflicts',
    '解决合并冲突',
    '解決合併衝突'
  ],
  [
    '/organizations/19622574512/settings/pull-requests/new?target=pull_request&enforcement=disabled',
    'Respond to reviewers',
    '回应审查者',
    '回應審查者'
  ],
  [
    '/organizations/19622574512/settings/pull-requests/new?target=pull_request&enforcement=disabled',
    'Respond to Copilot code reviews',
    '回应 Copilot 代码审查',
    '回應 Copilot 程式碼審查'
  ],
  [
    '/organizations/19622574512/settings/pull-requests/new?target=pull_request&enforcement=disabled',
    'Address security review comments',
    '处理安全审查评论',
    '處理安全性審查留言'
  ],
  [
    '/organizations/19622574512/settings/copilot/code_review',
    'Starting January 14, 2027, Default uses Adaptive instead of Balanced.',
    '自2027年1月14日起，默认使用自适应而非均衡。',
    '自2027年1月14日起，預設使用自適應而非平衡。'
  ],
  ['/orgs/19622574512/people/1962257451', 'Granted by 123 team', '由 123 团队授予', '透過 123 團隊授與'],
  [
    '/orgs/19622574512/people/1962257451',
    'Granted by direct assignment and 123 team',
    '由直接分配和 123 团队授予',
    '透過直接指派和 123 團隊授與'
  ],
  [
    '/19622574512/symmetrical-lamp/transfer',
    'This will disable member organization discussions for',
    '这将禁用以下组织的成员组织讨论',
    '這將停用以下組織的成員組織討論'
  ]
] as const

describe.each([
  { name: '简体', bundle: zhCN, column: 2 },
  { name: '繁体', bundle: zhTW, column: 3 }
])('第二批用户反馈词条（$name）', ({ bundle, column }) => {
  const matcher = createMatcher(bundle)
  it.each(routeCases)('%s 翻译「%s」', (path, source, cn, tw) => {
    const url = new URL(path, 'https://github.com')
    expect(matcher.translateRaw(source, detectPages(url))).toBe(column === 2 ? cn : tw)
  })

  it.each([
    ['/orgs/19622574512/invitations/Setuber/edit', '编辑邀请 · GitHub', '編輯邀請 · GitHub'],
    ['/orgs/19622574512/invitations/new', 'GitHub · Where software is built', 'GitHub · Where software is built']
  ])('邀请页标题 %s 使用页面后备名', (path, cn, tw) => {
    const url = new URL(path, 'https://github.com')
    const scope = detectPages(url)
    const title = translateTitleText(
      'GitHub · Where software is built',
      text => matcher.translate(text, scope),
      url.pathname,
      url.hostname
    )
    expect(title).toBe(column === 2 ? cn : tw)
  })
})

const pullActions = [
  ['Fix failing checks', '修复失败的检查', '修正失敗的檢查'],
  ['Resolve merge conflicts', '解决合并冲突', '解決合併衝突'],
  ['Respond to reviewers', '回应审查者', '回應審查者'],
  ['Respond to Copilot code reviews', '回应 Copilot 代码审查', '回應 Copilot 程式碼審查'],
  ['Address security review comments', '处理安全审查评论', '處理安全性審查留言']
] as const

describe.each([
  { name: '简体', bundle: zhCN, column: 1 },
  { name: '繁体', bundle: zhTW, column: 2 }
])('第二批反馈页面结构（$name）', ({ bundle, column }) => {
  let translator: Translator | undefined
  function start(path: string, html: string) {
    history.replaceState(null, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(bundle) })
    translator.start()
    return translator
  }
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', '/')
  })

  it.each([false, true])('拉取请求策略初始操作在可编辑列表中翻译（含隐藏事件输入：%s）', hiddenInput => {
    const rows = pullActions
      .map(
        ([source]) =>
          '<li class="Box-row d-flex flex-justify-between flex-items-center">' +
          '<span class="wb-break-word">' +
          source +
          '</span><button type="button" data-telemetry-action="repo.ruleset_form.delete_option"></button>' +
          (hiddenInput ? '<input type="hidden" name="allowed_events[]" value="' + source + '">' : '') +
          '</li>'
      )
      .join('')
    const html =
      '<form action="/organizations/19622574512/settings/policies/pull_requests" method="post">' +
      '<div class="settingsEditable"><div class="Box"><ul>' +
      rows +
      '</ul></div></div></form>'
    const t = start('/organizations/19622574512/settings/pull-requests/new?target=pull_request&enforcement=disabled', html)
    pullActions.forEach(([, cn, tw], index) => {
      expect($('li.Box-row:nth-child(' + (index + 1) + ') > span.wb-break-word').textContent).toBe(column === 1 ? cn : tw)
    })
    if (hiddenInput) expect(($('input[name="allowed_events[]"]') as HTMLInputElement).value).toBe('Fix failing checks')
    t.stop()
    expect($('li.Box-row > span.wb-break-word').textContent).toBe('Fix failing checks')
  })

  it('组织操作策略的事件与参与者标识符仍保持原文', () => {
    const html =
      '<div class="settingsEditable"><form action="/organizations/octo/settings/actions/rules/22824" method="post"><ul>' +
      '<li class="Box-row"><span class="wb-break-word" id="event">label</span>' +
      '<input type="hidden" name="allowed_events[]" value="label"></li>' +
      '<li class="Box-row"><span class="wb-break-word" id="actor">public</span></li>' +
      '</ul></form></div>'
    const t = start('/organizations/octo/settings/actions/rules/22824', html)
    expect($('#event').textContent).toBe('label')
    expect($('#actor').textContent).toBe('public')
    t.stop()
  })

  it('转让页动态组织名拆分时仍翻译提示前缀', () => {
    const html = '<p id="notice">This will disable member organization discussions for <strong id="org">19622574512</strong>.</p>'
    const t = start('/19622574512/symmetrical-lamp/transfer', html)
    expect($('#notice').textContent).toBe(
      (column === 1 ? '这将禁用以下组织的成员组织讨论 ' : '這將停用以下組織的成員組織討論 ') + '19622574512。'
    )
    expect($('#org').textContent).toBe('19622574512')
    t.stop()
    expect($('#notice').textContent).toBe('This will disable member organization discussions for 19622574512.')
  })

  it('审核日志中删除 SSH 证书颁发机构的摘要翻译并保留组织名', () => {
    const html =
      '<div class="audit-log-details-cont"><div class="actor-and-action">octocat</div>' +
      '<div id="summary">Deleted an SSH certificate authority from the <a href="/octo-org">octo-org</a> enterprise</div></div>'
    const t = start('/organizations/octo-org/settings/audit-log', html)
    const text = $('#summary').textContent ?? ''
    expect(text).toContain(column === 1 ? '已删除 SSH 证书颁发机构' : '已刪除 SSH 憑證授權單位')
    expect(text).toContain('octo-org')
    expect(text).not.toContain('Deleted an SSH')
    t.stop()
    expect($('#summary').textContent).toContain('Deleted an SSH certificate authority from the')
  })
})
