import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const LIST_PATH = '/octo-org/hello-world/security/advisories?state=triage'
const DETAIL_PATH = '/octo-org/hello-world/security/advisories/GHSA-abcd-1234-wxyz'
const QUERY = 'severity:critical ecosystem:npm package:Final sort:newest'
const SCOPE = ['common', 'repository', 'security'] as const

const TEXT_CASES = [
  ['Give some credit!', '表达谢意！', '表達謝意！'],
  [
    'You can now credit people to thank them for helping with this Security Advisory',
    '现在可以在此安全公告中向提供帮助的人致谢',
    '現在可以在此安全性公告中向提供協助的人致謝'
  ],
  ['Not now', '暂不', '暫時不要'],
  [
    'Comments can only be seen by collaborators and will remain private when the advisory is published.',
    '评论仅协作者可见，公告发布后仍保持私密。',
    '留言僅協作者可見，公告發布後仍會保持私人狀態。'
  ],
  ['Required advisory information', '必需的公告信息', '必要的公告資訊'],
  [
    'We need to know a few more details before we can publish this advisory.',
    '发布此公告前，还需要补充一些详细信息。',
    '發布此公告前，還需要補充一些詳細資料。'
  ],
  ['Required information missing', '缺少必需信息', '缺少必要資訊'],
  ['Please edit the advisory and list affected version(s).', '请编辑公告并列出受影响的版本。', '請編輯公告並列出受影響的版本。'],
  ['Please edit the advisory and add a severity.', '请编辑公告并添加严重性。', '請編輯公告並新增嚴重性。'],
  ['Suggested advisory information', '建议的公告信息', '建議的公告資訊'],
  [
    'Provide additional information to help your users prioritize and remediate this advisory appropriately.',
    '提供补充信息，帮助用户确定此公告的优先级并采取适当的修复措施。',
    '提供補充資訊，協助使用者決定此公告的優先順序並採取適當的修復措施。'
  ],
  ['Notify your users of safe update options.', '告知用户可安全更新的选项。', '告知使用者可安全更新的選項。'],
  [
    'Once requested, GitHub will review this advisory in order to assign a CVE.',
    '申请后，GitHub 将审查此公告并分配 CVE。',
    '申請後，GitHub 將審查此公告並指派 CVE。'
  ],
  ['We may contact you for more information.', '我们可能会联系你了解更多信息。', '我們可能會聯絡你以取得更多資訊。'],
  ['Learn more about repository security advisories.', '了解存储库安全公告。', '瞭解儲存庫安全性公告。'],
  ['Confidential. Only maintainers will see this comment.', '机密。仅维护者可见此评论。', '機密。只有維護者可看到此留言。'],
  ['Add your confidential comment here...', '在此添加私密评论...', '在此新增私人留言...'],
  ['Add users or teams', '添加用户或团队', '新增使用者或團隊'],
  [
    'Only the following users and teams can see and collaborate on this advisory:',
    '只有以下用户和团队可查看此公告并参与协作：',
    '只有以下使用者和團隊能檢視此公告並參與協作：'
  ],
  ['Publishers', '发布者', '發布者'],
  [
    'Only the following users and teams can publish this advisory:',
    '只有以下用户和团队可发布此公告：',
    '只有以下使用者和團隊能發布此公告：'
  ],
  ['Lock advisory', '锁定公告', '鎖定公告'],
  ['Are you sure you want to lock this advisory?', '确定要锁定此公告吗？', '確定要鎖定此公告嗎？'],
  ["Other users can't edit or update this advisory.", '其他用户无法编辑或更新此公告。', '其他使用者無法編輯或更新此公告。'],
  ['Other users can’t edit or update this advisory.', '其他用户无法编辑或更新此公告。', '其他使用者無法編輯或更新此公告。'],
  ['Repository administrators can still make changes.', '存储库管理员仍可进行更改。', '儲存庫管理員仍可進行變更。'],
  ['You can always unlock this advisory again in the future.', '以后随时可以再次解锁此公告。', '日後隨時可以再次解除鎖定此公告。'],
  ['Optionally, choose a reason for locking this advisory.', '可选择锁定此公告的原因。', '可選擇鎖定此公告的原因。'],
  ['Unlock advisory', '解锁公告', '解除鎖定公告'],
  ['Are you sure you want to unlock this advisory?', '确定要解锁此公告吗？', '確定要解除鎖定此公告嗎？'],
  [
    'Everyone with access will be able to edit this advisory once more.',
    '所有具有访问权限的人都将能够再次编辑此公告。',
    '所有具有存取權的人都將能夠再次編輯此公告。'
  ],
  ['You can always lock this advisory again in the future.', '以后随时可以再次锁定此公告。', '日後隨時可以再次鎖定此公告。'],
  ['Collaborate on a patch', '协作修复', '協作修補程式'],
  [
    'Use the temporary private fork to collaborate on a patch for this advisory.',
    '使用临时私有复刻协作修复此公告涉及的漏洞。',
    '使用臨時私人分叉協作修補此公告涉及的漏洞。'
  ],
  ['Clone and create a new branch', '克隆并新建分支', '複製並建立新分支'],
  ['Make your changes, then push', '进行更改后推送', '進行變更後推送'],
  ['Delete temporary private fork', '删除临时私有复刻', '刪除臨時私人分叉'],
  ["Hang tight. We're creating the repository for you.", '请稍候。正在为你创建存储库。', '請稍候。正在為你建立儲存庫。'],
  ['Hang tight. We’re creating the repository for you.', '请稍候。正在为你创建存储库。', '請稍候。正在為你建立儲存庫。'],
  ['No changes', '无更改', '沒有變更'],
  ['No changes are waiting to be merged.', '没有等待合并的更改。', '沒有等待合併的變更。'],
  ['Send this advisory to GitHub for review.', '将此公告发送给 GitHub 审查。', '將此公告傳送給 GitHub 審查。'],
  ['This advisory will become public immediately.', '此公告将立即公开。', '此公告將立即公開。'],
  ['The advisory was updated.', '公告已更新。', '公告已更新。'],
  [
    'Are you sure you want to publish this advisory? This action can only be undone by contacting support.',
    '确定要发布此公告吗？此操作只能通过联系支持撤销。',
    '確定要發布此公告嗎？此操作只能透過聯絡支援人員來復原。'
  ],
  ['The advisory was published!', '公告已发布！', '公告已發布！'],
  ['This advisory has been published.', '此公告已发布。', '此公告已發布。'],
  ['You can still request a CVE for this advisory below.', '仍可在下方为此公告申请 CVE。', '仍可在下方為此公告申請 CVE。'],
  ['Are you sure you want to request a CVE?', '确定要申请 CVE 吗？', '確定要申請 CVE 嗎？'],
  ['Requesting...', '申请中...', '申請中...'],
  ['A CVE has been requested for this advisory.', '已为此公告申请 CVE。', '已為此公告申請 CVE。'],
  ['No user/team found', '未找到用户/团队', '找不到使用者/團隊']
] as const

const SUGGESTIONS = [
  ['severity:', 'critical, high, moderate, low', '严重、高、中、低', '重大、高、中、低'],
  ['ecosystem:', 'npm, pip, rubygems, maven, nuget, composer, go, rust, pub, swift, actions', null, null],
  ['package:', 'filter by package name', '按软件包名称筛选', '依套件名稱篩選'],
  ['sort:', 'newest, oldest, severity', '最新、最早、严重性', '最新、最舊、嚴重性']
] as const

function suggestionList(): string {
  return SUGGESTIONS.map(
    ([value, description], index) =>
      `<div class="js-navigation-item" role="option" data-value="${value}" data-action="navigation:focus:repository-advisories-filter#handleSuggestionNavigation" aria-label="${value} ${description}" id="repository-advisories-filter-suggestion-${index}"><span class="text-bold">${value}</span><span class="autocomplete-text-qualifier color-fg-muted">&nbsp;${description}</span></div>`
  ).join('')
}

describe.each([
  { name: '简体', bundle: zhCN, index: 1 },
  { name: '繁体', bundle: zhTW, index: 2 }
] as const)('安全公告维护者界面与筛选建议（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(html: string, path = DETAIL_PATH): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  it.each(TEXT_CASES)('补齐安全公告界面文案 %s', (...row) => {
    expect(matcher.translate(row[0], SCOPE)).toBe(row[locale.index])
  })

  it('动态筛选建议译出显示语法与ARIA，保留机器语法、生态名称、输入值和选择值', async () => {
    const t = start(
      `<input id="query"><div class="QueryBuilder-StyledInputContent">${QUERY}</div><div id="suggestions"></div><div class="markdown-body">${suggestionList()}</div>`,
      LIST_PATH
    )
    const input = document.getElementById('query') as HTMLInputElement
    input.value = QUERY
    const menu = document.getElementById('suggestions')!
    menu.innerHTML = suggestionList()
    const rows = [...menu.querySelectorAll<HTMLDivElement>('[role="option"]')]
    const labels = rows.map(row => row.querySelector('.autocomplete-text-qualifier')!)
    await settle()
    SUGGESTIONS.forEach(([value, original, cn, tw], index) => {
      const description = (locale.index === 1 ? cn : tw) ?? original
      const display = (
        locale.index === 1 ? ['严重性：', '生态系统：', '软件包：', '排序：'] : ['嚴重性：', '生態系統：', '套件：', '排序：']
      )[index]!
      expect(labels[index]?.textContent?.trim()).toBe(description)
      expect(rows[index]?.getAttribute('aria-label')).toBe(`${display}${description}`)
      expect(rows[index]?.getAttribute('data-value')).toBe(value)
      expect(rows[index]?.querySelector('.text-bold')?.textContent).toBe(display)
      rows[index]?.addEventListener('click', () => (input.value = value), { once: true })
    })
    expect(input.value).toBe(QUERY)
    expect(document.querySelector('.QueryBuilder-StyledInputContent')?.textContent).toBe(QUERY)
    rows[0]?.click()
    expect(input.value).toBe('severity:')
    rows[2]?.click()
    expect(input.value).toBe('package:')
    const first = labels[0]!.firstChild!
    first.textContent = String.fromCharCode(160) + SUGGESTIONS[0][1]
    rows[0]!.setAttribute('aria-label', `${SUGGESTIONS[0][0]} ${SUGGESTIONS[0][1]}`)
    await settle()
    expect(labels[0]?.textContent?.trim()).toBe(SUGGESTIONS[0][locale.index + 1])
    expect(document.querySelector('.markdown-body .autocomplete-text-qualifier')?.textContent?.trim()).toBe(SUGGESTIONS[0][1])
    t.stop()
    SUGGESTIONS.forEach(([value, description], index) => {
      expect(labels[index]?.textContent?.trim()).toBe(description)
      expect(rows[index]?.getAttribute('aria-label')).toBe(`${value} ${description}`)
      expect(rows[index]?.getAttribute('data-value')).toBe(value)
    })
  })

  it('锁定对话框保留强调元素与机器原因值，停用后恢复英文', () => {
    const t = start(
      `<dialog id="advisory-lock-conversation"><h1>Are you sure you want to lock this advisory?</h1><ul><li id="other">Other users <strong>can't edit or update</strong> this advisory.</li><li id="admins">Repository administrators <strong>can still make changes</strong>.</li><li>You can always unlock this advisory again in the future.</li></ul><select id="lock-reason" name="reason"><option value="">Choose a reason</option><option value="under-review">Under-review</option><option value="spam">Spam</option><option value="invalid">Invalid</option><option value="final">Final</option></select><button type="button">Lock advisory</button></dialog><span id="ordinary">Under-review</span>`
    )
    const select = document.getElementById('lock-reason') as HTMLSelectElement
    const strong = document.querySelector('#other strong')!
    select.value = 'under-review'
    expect(document.getElementById('other')?.textContent).toBe(
      locale.index === 1 ? '其他用户无法编辑或更新此公告。' : '其他使用者無法編輯或更新此公告。'
    )
    expect(document.getElementById('admins')?.textContent).toBe(
      locale.index === 1 ? '存储库管理员仍可进行更改。' : '儲存庫管理員仍可進行變更。'
    )
    expect(document.querySelector('#other strong')).toBe(strong)
    expect([...select.options].map(option => option.value)).toEqual(['', 'under-review', 'spam', 'invalid', 'final'])
    expect([...select.options].map(option => option.textContent)).toEqual(
      locale.index === 1 ? ['选择原因', '审查中', '垃圾信息', '无效', '已定稿'] : ['選擇原因', '審查中', '垃圾內容', '無效', '已定稿']
    )
    expect(select.value).toBe('under-review')
    expect(document.getElementById('ordinary')?.textContent).toBe('Under-review')
    t.stop()
    expect(document.getElementById('other')?.textContent).toBe("Other users can't edit or update this advisory.")
    expect(select.value).toBe('under-review')
    expect([...select.options].map(option => option.textContent)).toEqual(['Choose a reason', 'Under-review', 'Spam', 'Invalid', 'Final'])
  })

  it('公告说明保留仓库、API和Atom链接及其节点', () => {
    const t = start(
      `<p id="fork">Use a temporary private fork of <a href="/octo-org/hello-world" data-hovercard-type="repository">octo-org/hello-world</a> to collaborate on a fix.</p><p class="alt-merge-options text-small js-show-if-publishing" id="visible" hidden>Once published, this advisory will be visible at <a class="Link--inTextBlock" href="/octo-org/hello-world/security/advisories?state=published">octo-org/hello-world</a>.</p><p id="review">GitHub reviews published security advisories. Upon review, we may use this advisory to send Dependabot alerts to affected repositories and redistribute the advisory through our <a class="Link--inTextBlock" href="https://docs.github.com/v4/object/securityadvisory/">API</a> and <a class="Link--inTextBlock" href="https://docs.github.com/v3/activity/feeds/">Atom feed</a>.</p>`
    )
    const links = [...document.querySelectorAll('a')]
    const hrefs = links.map(link => link.getAttribute('href'))
    expect(document.getElementById('fork')?.textContent).toBe(
      locale.index === 1 ? '使用 octo-org/hello-world 的临时私有复刻协作修复。' : '使用 octo-org/hello-world 的臨時私人分叉協作修補程式。'
    )
    expect(document.getElementById('visible')?.textContent).toBe(
      locale.index === 1 ? '发布后，可在 octo-org/hello-world 查看此公告。' : '發布後，可在 octo-org/hello-world 檢視此公告。'
    )
    expect(document.getElementById('review')?.textContent).toBe(
      locale.index === 1
        ? 'GitHub 会审查已发布的安全公告。审查后，我们可能会使用此公告向受影响的存储库发送 Dependabot 警报，并通过我们的 API 和 Atom 订阅源 重新分发公告。'
        : 'GitHub 會審查已發布的安全性公告。審查後，我們可能會使用此公告向受影響的儲存庫傳送 Dependabot 警示，並透過我們的 API 和 Atom 摘要 重新散發公告。'
    )
    expect([...document.querySelectorAll('a')]).toEqual(links)
    expect(links.map(link => link.getAttribute('href'))).toEqual(hrefs)
    t.stop()
    expect(links[3]?.textContent).toBe('Atom feed')
  })

  it.each(['Everyone', 'Everyone with access'])('解锁确认的强调文字为%s时保留元素并完整翻译', emphasized => {
    const tail = emphasized === 'Everyone' ? ' with access' : ''
    const source = '<strong>' + emphasized + '</strong>' + tail + ' will be able to edit this advisory once more.'
    const t = start(
      '<dialog id="advisory-unlock-conversation"><h1>Are you sure you want to unlock this advisory?</h1><ul><li id="everyone">' +
        source +
        '</li><li>You can always lock this advisory again in the future.</li></ul></dialog>'
    )
    const strong = document.querySelector('#everyone strong')!
    expect(document.getElementById('everyone')?.textContent).toBe(
      locale.index === 1
        ? emphasized === 'Everyone'
          ? '所有人只要有访问权限就能再次编辑此公告。'
          : '所有具有访问权限的人都将能够再次编辑此公告。'
        : emphasized === 'Everyone'
          ? '所有人只要有存取權就能再次編輯此公告。'
          : '所有具有存取權的人都將能夠再次編輯此公告。'
    )
    expect(document.querySelector('#everyone strong')).toBe(strong)
    t.stop()
    expect(document.getElementById('everyone')?.innerHTML).toBe(source)
  })

  it('真实公告页头的评论数支持零、单数、动态计数及千分位', async () => {
    const t = start(
      '<div class="gh-header-meta TableObject border-0 pb-0"><div class="TableObject-item TableObject-item--primary ws-normal" id="header"><a class="author">octocat</a> opened <span class="text-bold user-select-contain">GHSA-abcd-1234-wxyz</span><relative-time datetime="2026-11-29T01:00:00Z">now</relative-time> · 0 comments</div></div>'
    )
    const header = document.getElementById('header')!
    const author = header.querySelector('a')!
    const id = header.querySelector('span')!
    const suffix = header.lastChild!
    expect(suffix.textContent).toBe(locale.index === 1 ? ' · 0 条评论' : ' · 0 則留言')
    suffix.textContent = ' · 1 comment'
    await settle()
    expect(suffix.textContent).toBe(locale.index === 1 ? ' · 1 条评论' : ' · 1 則留言')
    suffix.textContent = ' · 1,234 comments'
    await settle()
    expect(suffix.textContent).toBe(locale.index === 1 ? ' · 1,234 条评论' : ' · 1,234 則留言')
    expect(header.querySelector('a')).toBe(author)
    expect(author.textContent).toBe('octocat')
    expect(header.querySelector('span')).toBe(id)
    expect(id.textContent).toBe('GHSA-abcd-1234-wxyz')
    for (const source of ['· many comments', '· ,, comments']) expect(matcher.translate(source, SCOPE)).toBeUndefined()
    t.stop()
    expect(suffix.textContent).toBe(' · 1,234 comments')
  })

  it('锁定事件的原因与时间链接同译，其他事件和作者名称保留结构', async () => {
    const t = start('<div id="events"></div><strong id="unrelated">under-review</strong>')
    document.getElementById('events')!.innerHTML =
      '<div class="TimelineItem" id="event-1492800"><span class="TimelineItem-badge"><svg class="octicon octicon-lock"></svg></span><div class="TimelineItem-body" id="locked">Locked as <strong>under-review</strong> and limited editing to repository admins <a href="#event-1492800" class="Link--secondary"><relative-time datetime="2026-11-29T01:00:00Z">now</relative-time></a></div></div><div class="TimelineItem"><div class="TimelineItem-body" id="unlocked">Unlocked this advisory <a href="#event-2">now</a></div></div><div class="TimelineItem"><div class="TimelineItem-body" id="created"><a class="author" href="/octocat">octocat</a> <a class="author" href="/octocat"><img alt="@octocat"></a> created the temporary private fork <a data-hovercard-type="repository" href="/octo-org/hello-world-ghsa-abcd-1234-wxyz">octo-org/hello-world-ghsa-abcd-1234-wxyz</a> <a href="#event-3">now</a></div></div>'
    const lockReason = document.querySelector('#locked strong')!
    const timeLink = document.querySelector('#locked a')!
    await settle()
    expect(document.getElementById('locked')?.textContent).toContain(
      locale.index === 1 ? '以审查中为由锁定了此公告并限制仅存储库管理员可编辑' : '以審查中為由鎖定了此公告並限制僅儲存庫管理員可編輯'
    )
    expect(document.getElementById('unlocked')?.textContent).toContain(locale.index === 1 ? '解锁了此公告' : '已解除鎖定此公告')
    expect(document.getElementById('created')?.textContent).toContain(locale.index === 1 ? '创建了临时私有复刻' : '建立了臨時私人分叉')
    expect(document.querySelector('#locked strong')).toBe(lockReason)
    expect(document.querySelector('#locked a')).toBe(timeLink)
    expect(timeLink.getAttribute('href')).toBe('#event-1492800')
    expect(document.getElementById('unrelated')?.textContent).toBe('under-review')
    for (const [index, source] of [
      'closed this',
      'published this',
      'requested a CVE',
      'Locked and limited editing to repository admins'
    ].entries()) {
      const event = document.createElement('div')
      event.className = 'TimelineItem-body'
      event.textContent = source
      document.getElementById('events')!.append(event)
      await settle()
      expect(event.textContent).toBe(
        locale.index === 1
          ? ['关闭了此公告', '发布了此公告', '申请了 CVE', '锁定了此公告并限制仅存储库管理员可编辑'][index]
          : ['關閉了此公告', '發布了此公告', '申請了 CVE', '鎖定了此公告並限制僅儲存庫管理員可編輯'][index]
      )
    }
    t.stop()
    expect(lockReason.textContent).toBe('under-review')
    expect(document.getElementById('locked')?.textContent).toContain('Locked as under-review and limited editing to repository admins')
  })

  it('作者公告正文、模板小标题、代码和评论输入值保持原文', async () => {
    const content =
      '<h3 dir="auto">Summary</h3><h3 dir="auto">Details</h3><h3 dir="auto">Proof of concept</h3><h3 dir="auto">Impact</h3><p>Give some credit!</p><p>Under-review</p>'
    const t = start(
      `<main id="main"><div class="markdown-body comment-body p-0" id="description">${content}</div><pre id="code">Lock advisory</pre><textarea id="comment" placeholder="Add your confidential comment here...">Final</textarea></main>`
    )
    const body = document.getElementById('description')!
    const textarea = document.getElementById('comment') as HTMLTextAreaElement
    expect(body.innerHTML).toBe(content)
    expect(document.getElementById('code')?.textContent).toBe('Lock advisory')
    expect(textarea.value).toBe('Final')
    expect(textarea.getAttribute('placeholder')).toBe(locale.index === 1 ? '在此添加私密评论...' : '在此新增私人留言...')
    document
      .getElementById('main')!
      .insertAdjacentHTML('beforeend', '<div id="private-note">Confidential. Only maintainers will see this comment.</div>')
    await settle()
    expect(document.getElementById('private-note')?.textContent).toBe(
      locale.index === 1 ? '机密。仅维护者可见此评论。' : '機密。只有維護者可看到此留言。'
    )
    t.stop()
    expect(textarea.value).toBe('Final')
    expect(textarea.getAttribute('placeholder')).toBe('Add your confidential comment here...')
    expect(body.innerHTML).toBe(content)
  })
})
