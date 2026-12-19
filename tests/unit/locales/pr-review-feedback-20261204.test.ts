import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const ALERT = '1 new alert including 1 high severity security vulnerability'
const CODE_OWNER = 'Code owner of 4 files in this pull request'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    recorded: (count: string) => '已记录 ' + count + ' 个审查',
    expandApprovals: '。展开批准',
    collapseApprovals: '。折叠批准',
    alert: '1 个新警报包含 1 个高危安全漏洞',
    criticalAlerts: '12 个新警报包含 2 个严重安全漏洞',
    failing: '4秒后失败',
    codeOwner: (count: string) => '此拉取请求中 ' + count + ' 个文件的代码所有者',
    conflicts: '存在合并冲突的文件',
    deployment: '部署已完成',
    feedback: '没有未解决的反馈',
    empty: '暂无内容'
  },
  {
    name: '繁体',
    bundle: zhTW,
    recorded: (count: string) => '已記錄 ' + count + ' 個審查',
    expandApprovals: '。展開核准',
    collapseApprovals: '。摺疊核准',
    alert: '1 個新警示包含 1 個高嚴重性安全性弱點',
    criticalAlerts: '12 個新警示包含 2 個重大嚴重性安全性弱點',
    failing: '4 秒後失敗',
    codeOwner: (count: string) => '此拉取請求中 ' + count + ' 個檔案的程式碼擁有者',
    conflicts: '有合併衝突的檔案',
    deployment: '部署已完成',
    feedback: '沒有未解決的意見回饋',
    empty: '沒有可顯示的內容'
  }
])('拉取请求审查反馈与合并面板（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = '/microsoft/vscode/pull/351887'): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('翻译原生审查及合并摘要和审查者提示，停用后恢复全部原文', () => {
    const t = start(
      '<section aria-label="Review feedback"><p id="reviews">0 reviews recorded</p>' +
        '<span id="alert" class="titleDescription__0NyLaH"><span>Failing after 4s</span> — ' +
        ALERT +
        '</span><p id="feedback">No unresolved feedback</p></section>' +
        '<section><h3 id="conflicts">Files with merge conflicts</h3>' +
        '<p id="deployment">Deployment has completed</p></section>' +
        '<button id="owner" title="' +
        CODE_OWNER +
        '" aria-label="' +
        CODE_OWNER +
        '">octocat</button>'
    )
    expect($('#reviews').textContent).toBe(locale.recorded('0'))
    expect($('#alert').textContent).toBe(locale.failing + ' — ' + locale.alert)
    expect($('#feedback').textContent).toBe(locale.feedback)
    expect($('#conflicts').textContent).toBe(locale.conflicts)
    expect($('#deployment').textContent).toBe(locale.deployment)
    expect($('#owner').getAttribute('title')).toBe(locale.codeOwner('4'))
    expect($('#owner').getAttribute('aria-label')).toBe(locale.codeOwner('4'))
    expect($('#owner').textContent).toBe('octocat')
    t.stop()
    expect($('#reviews').textContent).toBe('0 reviews recorded')
    expect($('#alert').textContent).toBe('Failing after 4s — ' + ALERT)
    expect($('#feedback').textContent).toBe('No unresolved feedback')
    expect($('#conflicts').textContent).toBe('Files with merge conflicts')
    expect($('#deployment').textContent).toBe('Deployment has completed')
    expect($('#owner').getAttribute('title')).toBe(CODE_OWNER)
    expect($('#owner').getAttribute('aria-label')).toBe(CODE_OWNER)
  })

  it('异步插入和重建反馈面板时处理动态数量、单复数与严重性', async () => {
    const t = start('<main id="feedback-panel"></main>')
    $('#feedback-panel').innerHTML =
      '<p id="reviews">1 review recorded</p><p id="alert">' +
      ALERT +
      '</p>' +
      '<button id="owner" aria-label="Code owner of 1 file in this pull request">octocat</button>'
    await settle()
    expect($('#reviews').textContent).toBe(locale.recorded('1'))
    expect($('#alert').textContent).toBe(locale.alert)
    expect($('#owner').getAttribute('aria-label')).toBe(locale.codeOwner('1'))
    $('#feedback-panel').innerHTML =
      '<p id="reviews">1,024 reviews recorded</p>' +
      '<p id="alert">12 new alerts including 2 critical severity security vulnerabilities</p>' +
      '<button id="owner" aria-label="Code owner of 1,024 files in this pull request">octocat</button>'
    await settle()
    expect($('#reviews').textContent).toBe(locale.recorded('1,024'))
    expect($('#alert').textContent).toBe(locale.criticalAlerts)
    expect($('#owner').getAttribute('aria-label')).toBe(locale.codeOwner('1,024'))
    t.stop()
    expect($('#reviews').textContent).toBe('1,024 reviews recorded')
    expect($('#alert').textContent).toBe('12 new alerts including 2 critical severity security vulnerabilities')
  })

  it('React 复用文本节点和审查者提示时仍随原生状态更新，保留节点与事件', async () => {
    const t = start('<button id="reviews">0 reviews recorded</button><button id="owner" title="' + CODE_OWNER + '">octocat</button>')
    const reviews = $('#reviews')
    const text = reviews.firstChild!
    let clicks = 0
    reviews.addEventListener('click', () => clicks++)
    text.textContent = '20 reviews recorded'
    $('#owner').setAttribute('title', 'Code owner of 20 files in this pull request')
    await settle()
    expect(reviews.textContent).toBe(locale.recorded('20'))
    expect(reviews.firstChild).toBe(text)
    expect($('#owner').getAttribute('title')).toBe(locale.codeOwner('20'))
    ;(reviews as HTMLButtonElement).click()
    expect(clicks).toBe(1)
    t.stop()
    expect(reviews.textContent).toBe('20 reviews recorded')
    expect($('#owner').getAttribute('title')).toBe('Code owner of 20 files in this pull request')
  })

  it('真实检查摘要中状态后的直接文本保留分隔符并随新警报数量和严重性更新', async () => {
    const t = start(
      '<span id="alert" class="titleDescription__0NyLaH"><span id="conclusion">Failing after 4s</span> — ' + ALERT + '</span>'
    )
    const output = $('#alert')
    const conclusion = $('#conclusion')
    const text = output.lastChild!
    expect(output.textContent).toBe(locale.failing + ' — ' + locale.alert)
    expect(conclusion.textContent).toBe(locale.failing)
    expect(text.textContent).toBe(' — ' + locale.alert)

    text.textContent = ' — 12 new alerts including 2 critical severity security vulnerabilities'
    await settle()
    expect(output.textContent).toBe(locale.failing + ' — ' + locale.criticalAlerts)
    expect(output.lastChild).toBe(text)
    expect($('#conclusion')).toBe(conclusion)

    t.stop()
    expect(conclusion.textContent).toBe('Failing after 4s')
    expect(output.textContent).toBe('Failing after 4s — 12 new alerts including 2 critical severity security vulnerabilities')
  })

  it('比较页堆栈下拉的空状态复用已有通用翻译', () => {
    const t = start('<div role="dialog"><div id="empty">Nothing to show</div></div>', '/microsoft/vscode/compare?stack=1')
    expect($('#empty').textContent).toBe(locale.empty)
    t.stop()
    expect($('#empty').textContent).toBe('Nothing to show')
  })

  it('真实审查 tooltip 的可见摘要与展开折叠无障碍名称分别翻译并随状态更新', async () => {
    const t = start(
      '<span id="reviews-tooltip" data-component="Tooltip" aria-label="0 reviews recorded. Expand approvals" ' +
        'aria-hidden="true" popover="auto">0 reviews recorded</span>',
      '/crossbind/crossbind/pull/647'
    )
    const tooltip = $('#reviews-tooltip')
    const text = tooltip.firstChild!
    expect(tooltip.textContent).toBe(locale.recorded('0'))
    expect(tooltip.getAttribute('aria-label')).toBe(locale.recorded('0') + locale.expandApprovals)
    expect(tooltip.getAttribute('aria-hidden')).toBe('true')
    expect(tooltip.getAttribute('popover')).toBe('auto')

    text.textContent = '4 reviews recorded'
    tooltip.setAttribute('aria-label', '4 reviews recorded. Collapse approvals')
    await settle()
    expect(tooltip.textContent).toBe(locale.recorded('4'))
    expect(tooltip.getAttribute('aria-label')).toBe(locale.recorded('4') + locale.collapseApprovals)
    expect(tooltip.firstChild).toBe(text)

    t.stop()
    expect(tooltip.textContent).toBe('4 reviews recorded')
    expect(tooltip.getAttribute('aria-label')).toBe('4 reviews recorded. Collapse approvals')
  })

  it('正文、代码和未知严重性不套用原生摘要规则', () => {
    const t = start(
      '<div class="markdown-body" id="body"><p>0 reviews recorded</p><p>' +
        ALERT +
        '</p>' +
        '<button title="' +
        CODE_OWNER +
        '" id="user-owner">No unresolved feedback</button></div>' +
        '<pre id="code">Files with merge conflicts</pre><code id="inline-code">Deployment has completed</code>' +
        '<p id="unknown">1 new alert including 1 custom severity security vulnerability</p>'
    )
    expect($('#body').textContent).toBe('0 reviews recorded' + ALERT + 'No unresolved feedback')
    expect($('#user-owner').getAttribute('title')).toBe(CODE_OWNER)
    expect($('#code').textContent).toBe('Files with merge conflicts')
    expect($('#inline-code').textContent).toBe('Deployment has completed')
    expect($('#unknown').textContent).toBe('1 new alert including 1 custom severity security vulnerability')
    t.stop()
  })
})
