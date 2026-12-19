import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PATH = '/octo-org/hello-world/security/advisories/new'
const SCOPE = ['common', 'repository', 'security'] as const
const VECTOR = 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'
const ATTACK =
  'This metric reflects the context by which vulnerability exploitation is possible. This metric value (and consequently the Base Score) will be larger the more remote (logically, and physically) an attacker can be in order to exploit the vulnerable component. The assumption is that the number of potential attackers for a vulnerability that could be exploited from across a network is larger than the number of potential attackers that could exploit a vulnerability requiring physical access to a device, and therefore warrants a greater Base Score'
const SCOPE_DEFINITION =
  'The Scope metric captures whether a vulnerability in one vulnerable component impacts resources in components beyond its security scope. Formally, a security authority is a mechanism (e.g., an application, an operating system, firmware, a sandbox environment) that defines and enforces access control in terms of how certain subjects/actors (e.g., human users, processes) can access certain restricted objects/resources (e.g., files, CPU, memory) in a controlled manner. All the subjects and objects under the jurisdiction of a single security authority are considered to be under one security scope. If a vulnerability in a vulnerable component can affect a component which is in a different security scope than the vulnerable component, a Scope change occurs. Intuitively, whenever the impact of a vulnerability breaches a security/trust boundary and impacts components outside the security scope in which vulnerable component resides, a Scope change occurs. The security scope of a component encompasses other components that provide functionality solely to that component, even if these other components have their own security authority. The Base Score is greatest when a scope change occurs.'
const INSTRUCTIONS = [
  [
    'summary',
    'A short summary of the problem. Make the impact and severity as clear as possible.',
    '简要概述此问题。请尽可能清楚地说明影响和严重性。',
    '簡要概述此問題。請盡可能清楚地說明影響和嚴重性。'
  ],
  [
    'details',
    'Give all details on the vulnerability. Pointing to the incriminated source code is very helpful for the maintainer.',
    '提供此漏洞的所有详细信息。指出存在问题的源代码对维护者非常有帮助。',
    '提供此漏洞的所有詳細資料。指出有問題的原始碼對維護者非常有幫助。'
  ],
  [
    'proof_of_concept',
    'Complete instructions, including specific configuration details, to reproduce the vulnerability.',
    '提供重现此漏洞的完整步骤，包括具体的配置信息。',
    '提供重現此漏洞的完整步驟，包括具體設定細節。'
  ],
  [
    'impact',
    'What kind of vulnerability is it? Who is impacted?',
    '这是什么类型的漏洞？谁会受到影响？',
    '這是什麼類型的漏洞？誰會受到影響？'
  ]
] as const

function description(id: string, source: string): string {
  return (
    '<div id="description-' +
    id +
    '" data-view-component="true" class="markdown-body note mb-2 tmp-mb-2 text-small"><p>' +
    source +
    '</p></div>'
  )
}

const attackCN =
  '此指标反映漏洞可被利用的环境。攻击者利用存在漏洞的组件时所处位置（逻辑上和物理上）越远，此指标值（以及由此得出的基本分数）越大。可跨网络利用的漏洞的潜在攻击者数量多于需要物理接触设备才能利用的漏洞，因此基本分数更高'
const attackTW =
  '此指標反映可能利用漏洞的情境。攻擊者能在越遠的位置（邏輯上和實體上）利用有漏洞的元件，此指標值（連同由此得出的基本分數）就越大。此處假設可跨網路利用的漏洞，其潛在攻擊者多於需要實體存取裝置才能利用的漏洞，因此應給予較高的基本分數'
const scopeCN =
  '范围指标用于判断一个存在漏洞的组件中的漏洞，是否会影响其安全范围之外的其他组件中的资源。正式来说，安全机构是一种机制（例如应用程序、操作系统、固件或沙盒环境），用于定义并实施访问控制，规定特定主体/参与者（例如人类用户、进程）如何以受控方式访问特定受限对象/资源（例如文件、CPU、内存）。同一安全机构管辖的所有主体和对象都被视为处于同一安全范围内。如果存在漏洞的组件中的漏洞能影响与该组件处于不同安全范围的其他组件，就会发生范围变更。直观地说，每当漏洞的影响突破安全/信任边界，并影响漏洞组件所在安全范围之外的组件时，就会发生范围变更。组件的安全范围包含仅为该组件提供功能的其他组件，即使这些组件有自己的安全机构。发生范围变更时，基本分数最高。'
const scopeTW =
  '範圍指標用於判斷一個有漏洞的元件中的漏洞，是否會影響其安全範圍之外的其他元件中的資源。正式來說，安全授權機制是一種機制（例如應用程式、作業系統、韌體或沙箱環境），用於定義並強制執行存取控制，規定特定主體/參與者（例如人類使用者、處理程序）如何以受控方式存取特定受限物件/資源（例如檔案、CPU、記憶體）。同一安全授權機制管轄的所有主體和物件都被視為處於同一安全範圍內。如果有漏洞的元件中的漏洞能影響與該元件處於不同安全範圍的其他元件，就會發生範圍變更。直觀來說，每當漏洞的影響突破安全/信任邊界，並影響有漏洞元件所在安全範圍之外的元件時，就會發生範圍變更。元件的安全範圍包含僅為該元件提供功能的其他元件，即使這些元件有自己的安全授權機制。發生範圍變更時，基本分數最高。'

describe.each([
  { name: '简体', bundle: zhCN, index: 2, credit: '选择致谢类型', attack: attackCN, scope: scopeCN },
  { name: '繁体', bundle: zhTW, index: 3, credit: '選擇致謝類型', attack: attackTW, scope: scopeTW }
] as const)('安全公告表单补报（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(html: string): Translator {
    history.replaceState({}, '', PATH)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  it('报告说明跨安全策略链接和仓库名拼接，保留链接与表单值', () => {
    const t = start(
      '<p class="Banner-title"><strong id="policy-title">Review this project\'s security policy.</strong> ' +
        'Before reporting, please read <a id="policy" href="/setube/github-chinese/security/policy">SECURITY.md</a> ' +
        "for this repository's disclosure expectations and supported versions.</p>" +
        '<aside class="discussion-sidebar-item"><p id="visibility">Until it is published, this draft security advisory will only be visible to the maintainers of ' +
        '<strong id="repo">setube/github-chinese</strong> and invited collaborators.</p><h3 id="credit">Credit</h3></aside>' +
        '<input id="ai" type="checkbox" value="true"><label for="ai" id="ai-label">I used AI assistance to find or write up this report</label>'
    )
    const cn = locale.index === 2
    expect(document.getElementById('policy-title')!.textContent).toBe(cn ? '请阅读此项目的安全策略。' : '請閱讀此專案的安全性政策。')
    expect(document.querySelector('.Banner-title')!.textContent).not.toMatch(/Before reporting|disclosure expectations/)
    expect(document.getElementById('policy')!.getAttribute('href')).toBe('/setube/github-chinese/security/policy')
    expect(document.getElementById('policy')!.textContent).toBe('SECURITY.md')
    expect(document.getElementById('visibility')!.textContent).toBe(
      cn
        ? '发布前，此安全公告草稿仅对 setube/github-chinese 的维护者和受邀协作者可见。'
        : '發布前，此安全性公告草稿僅對 setube/github-chinese 的維護者和受邀協作者可見。'
    )
    expect(document.getElementById('repo')!.textContent).toBe('setube/github-chinese')
    expect(document.getElementById('credit')!.textContent).toBe(cn ? '致谢' : '致謝')
    const ai = document.getElementById('ai') as HTMLInputElement
    expect(ai.value).toBe('true')
    expect(ai.checked).toBe(false)
    expect(document.getElementById('ai-label')!.textContent).toBe(
      cn ? '我借助了 AI 来发现此问题或撰写此报告' : '我借助了 AI 來發現此問題或撰寫此報告'
    )
    t.stop()
    expect(document.getElementById('ai-label')!.textContent).toBe('I used AI assistance to find or write up this report')
  })

  it('原生协作者身份行只翻译作者徽章，用户名及未知角色保持原文并支持还原', () => {
    const t = start(
      '<div class="discussion-sidebar-item"><span class="js-hovercard-left" data-hovercard-type="user">' +
        '<a class="assignee" href="/Author" id="username">Author</a><span class="ml-1">' +
        '<span id="role" class="Label" data-view-component="true">Author</span></span></span></div>' +
        '<div id="body" class="markdown-body"></div>'
    )
    const role = document.getElementById('role')!
    const holder = role.parentElement!
    expect(role.textContent).toBe('作者')
    expect(document.getElementById('username')!.textContent).toBe('Author')
    role.firstChild!.textContent = 'Custom role'
    t.flush()
    expect(role.textContent).toBe('Custom role')
    role.firstChild!.textContent = 'Author'
    t.flush()
    expect(role.textContent).toBe('作者')
    document.getElementById('body')!.append(role)
    t.flush()
    expect(role.textContent).toBe('Author')
    holder.append(role)
    t.flush()
    expect(role.textContent).toBe('作者')
    t.stop()
    expect(role.textContent).toBe('Author')
  })

  it('异步插入的作者资料卡翻译加入时间，账号名与简介保持原文', () => {
    const t = start('<div id="portal"></div>')
    document.getElementById('portal')!.innerHTML =
      '<div class="js-hovercard-content"><span id="joined">Joined GitHub this month</span>' +
      '<a data-hovercard-type="user" href="/Author" id="name">Author</a>' +
      '<div id="bio" class="dashboard-break-word">Joined GitHub this month</div></div>'
    t.flush()
    expect(document.getElementById('joined')!.textContent).toBe('本月加入 GitHub')
    expect(document.getElementById('name')!.textContent).toBe('Author')
    expect(document.getElementById('bio')!.textContent).toBe('Joined GitHub this month')
    t.stop()
  })

  it.each(INSTRUCTIONS)('固定填写说明 %s 仅在真实新建表单的指定段落译出', (id, source, cn, tw) => {
    expect(matcher.translate(source, SCOPE)).toBeUndefined()
    const t = start(
      '<form id="new_repository_advisory">' +
        description(id, source) +
        '<textarea id="issue_body" placeholder=" " aria-describedby="description-' +
        id +
        '">' +
        source +
        '</textarea></form><div id="author-body" class="markdown-body"><p>' +
        source +
        '</p></div><code id="raw">' +
        source +
        '</code>'
    )
    const paragraph = document.querySelector('#description-' + id + ' > p')!
    const node = paragraph.firstChild
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    const unrelated = document.createElement('aside')
    unrelated.textContent = 'Unrelated page update.'
    document.body.append(unrelated)
    t.flush()
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    const input = document.getElementById('issue_body') as HTMLTextAreaElement
    expect(input.value).toBe(source)
    expect(input.getAttribute('placeholder')).toBe(' ')
    expect(document.getElementById('author-body')!.textContent).toBe(source)
    expect(document.getElementById('raw')!.textContent).toBe(source)
    paragraph.firstChild!.textContent = source
    t.flush()
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    expect(paragraph.firstChild).toBe(node)
    const region = paragraph.parentElement!
    document.getElementById('author-body')!.append(paragraph)
    t.flush()
    expect(paragraph.textContent).toBe(source)
    expect(paragraph.firstChild).toBe(node)
    region.append(paragraph)
    t.flush()
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    const anotherForm = document.createElement('form')
    anotherForm.id = 'another_form'
    document.body.append(anotherForm)
    anotherForm.append(region)
    t.flush()
    expect(paragraph.textContent).toBe(source)
    expect(paragraph.firstChild).toBe(node)
    t.stop()
    expect(paragraph.textContent).toBe(source)
    expect(input.value).toBe(source)
  })

  it('相同 id 位于其他表单、同文位于错误说明段落以及自定义正文均不翻译', () => {
    const source = INSTRUCTIONS[0][1]
    const t = start(
      '<form id="another_form">' +
        description('summary', source) +
        '</form><form id="new_repository_advisory">' +
        description('impact', source) +
        '</form>'
    )
    expect(document.querySelector('#description-summary p')!.textContent).toBe(source)
    expect(document.querySelector('#description-impact p')!.textContent).toBe(source)
    t.stop()
  })

  it('固定说明改成作者自定义文字后不残留译文', () => {
    const source = INSTRUCTIONS[0][1]
    const t = start('<form id="new_repository_advisory">' + description('summary', source) + '</form>')
    const paragraph = document.querySelector('#description-summary p')!
    paragraph.firstChild!.textContent = 'A maintainer wrote this custom guidance.'
    t.flush()
    expect(paragraph.textContent).toBe('A maintainer wrote this custom guidance.')
    t.stop()
    expect(paragraph.textContent).toBe('A maintainer wrote this custom guidance.')
  })

  it.each([
    ['translate', 'no'],
    ['data-gcn-ignore', ''],
    ['contenteditable', 'true'],
    ['class', 'markdown-body note notranslate']
  ])('固定说明区域译后加 %s 退出标记，后续无关更新仍保持原文', (name, value) => {
    const [, source, cn, tw] = INSTRUCTIONS[0]
    const t = start('<form id="new_repository_advisory">' + description('summary', source) + '</form>')
    const region = document.getElementById('description-summary')!
    const paragraph = region.querySelector('p')!
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    region.setAttribute(name, value)
    t.flush()
    expect(paragraph.textContent).toBe(source)
    document.body.append(document.createElement('aside'))
    t.flush()
    expect(paragraph.textContent).toBe(source)
  })

  it.each(['extra paragraph', 'paragraph attribute'])('固定说明因 %s 失去唯一无属性段落结构时恢复原文', change => {
    const [, source, cn, tw] = INSTRUCTIONS[0]
    const t = start('<form id="new_repository_advisory">' + description('summary', source) + '</form>')
    const region = document.getElementById('description-summary')!
    const paragraph = region.querySelector('p')!
    const node = paragraph.firstChild
    const extra = document.createElement('p')
    extra.textContent = 'Maintainer authored guidance.'
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    if (change === 'extra paragraph') region.append(extra)
    else paragraph.setAttribute('class', 'author-guidance')
    t.flush()
    expect(paragraph.textContent).toBe(source)
    document.body.append(document.createElement('aside'))
    t.flush()
    expect(paragraph.textContent).toBe(source)
    expect(paragraph.firstChild).toBe(node)
    expect(extra.textContent).toBe('Maintainer authored guidance.')
    if (change === 'extra paragraph') extra.remove()
    else paragraph.removeAttribute('class')
    t.flush()
    expect(paragraph.textContent).toBe(locale.index === 2 ? cn : tw)
    expect(paragraph.firstChild).toBe(node)
  })

  it('致谢类型提示译出，类型标识、用户输入与 CVSS 向量不变', () => {
    const t = start(
      '<form id="new_repository_advisory"><button id="credit-button" aria-label="Choose a credit type">Choose a credit type</button><select id="credit"><option value="">Choose a credit type</option><option value="finder">Finder</option></select><input id="vector" value="' +
        VECTOR +
        '"><input id="username" value="Choose a credit type"></form>'
    )
    expect(document.getElementById('credit-button')!.textContent).toBe(locale.credit)
    expect(document.getElementById('credit-button')!.getAttribute('aria-label')).toBe(locale.credit)
    const select = document.getElementById('credit') as HTMLSelectElement
    expect(select.options[0]!.textContent).toBe(locale.credit)
    expect(select.options[1]!.value).toBe('finder')
    expect((document.getElementById('vector') as HTMLInputElement).value).toBe(VECTOR)
    expect((document.getElementById('username') as HTMLInputElement).value).toBe('Choose a credit type')
    t.stop()
    expect(select.options[0]!.textContent).toBe('Choose a credit type')
    expect(select.options[1]!.value).toBe('finder')
  })

  it.each([
    ['Scope', SCOPE_DEFINITION],
    ['Attack Vector', ATTACK]
  ])('CVSS v3 %s 帮助的整段原文保留语义与标点，支持换行及动态覆写', (metric, source) => {
    const raw = '\n  ' + source.replace('. ', '.\n  ') + '\n'
    const t = start(
      '<div id="metric-help" class="tmp-mb-3">' +
        raw +
        '</div><div class="markdown-body" id="author-help">' +
        source +
        '</div><pre id="code-help">' +
        source +
        '</pre>'
    )
    const paragraph = document.getElementById('metric-help')!
    const expected = metric === 'Scope' ? locale.scope : locale.attack
    expect(paragraph.textContent!.trim()).toBe(expected)
    expect(document.getElementById('author-help')!.textContent).toBe(source)
    expect(document.getElementById('code-help')!.textContent).toBe(source)
    paragraph.firstChild!.textContent = source
    t.flush()
    expect(paragraph.textContent).toBe(expected)
    t.stop()
    expect(paragraph.textContent).toBe(source)
  })

  it('不把变化过的技术说明猜成已知 CVSS 定义', () => {
    const v4WithoutPeriod = ATTACK.replace('(and consequently the Base Score)', '(and consequently the resulting severity)')
      .replace('vulnerable component', 'vulnerable system')
      .replace('greater Base Score', 'greater severity')
    for (const source of [
      ATTACK.replace('Base Score', 'Custom Score'),
      SCOPE_DEFINITION.replace('security scope', 'repository scope'),
      v4WithoutPeriod
    ]) {
      expect(matcher.translate(source, SCOPE)).toBeUndefined()
    }
    expect(matcher.translate(ATTACK + '.', SCOPE)).toBe(locale.attack + '。')
  })
})
