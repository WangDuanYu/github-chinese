import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PAT_SCOPE: readonly PageKey[] = ['common', 'settings']
const PULL_SCOPE: readonly PageKey[] = ['common', 'repository', 'pulls']
const DASHBOARD_SCOPE: readonly PageKey[] = ['common', 'dashboard']

const CHANGELOG_TITLES = [
  'Secret scanning reduces false positives for Slack',
  'Issue statuses and repository boards are in public preview',
  'More predictable notifications on GitHub.com',
  'Copilot code review billing will default to the organization'
] as const

const LANGUAGES = [
  {
    language: '简体',
    bundle: zhCN,
    tokenPrefix: '你的新个人访问令牌',
    tokenTail: '将立即可用。此令牌永不过期。',
    mergeMessage: '合并到 main 可没那么简单...',
    noJobs: '工作流运行已完成且没有作业',
    changelogTitles: [
      '机密扫描减少 Slack 误报',
      '议题状态和存储库看板现已开放公开预览',
      'GitHub.com 的通知更加可预测',
      'Copilot 代码审查将默认向组织计费'
    ]
  },
  {
    language: '繁体',
    bundle: zhTW,
    tokenPrefix: '你的新個人存取權杖',
    tokenTail: '可立即使用。此權杖永不到期。',
    mergeMessage: '合併到 main 可沒那麼簡單...',
    noJobs: '工作流程執行已完成且沒有作業',
    changelogTitles: [
      '機密掃描減少 Slack 誤報',
      '議題狀態和儲存庫看板現已開放公開預覽',
      'GitHub.com 的通知更加可預測',
      'Copilot 程式碼審查將預設向組織計費'
    ]
  }
] as const

describe.each(LANGUAGES)('2026-11-29 用户反馈：$language', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  function render(html: string, pages: readonly PageKey[]): void {
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  it('精细令牌创建确认：名称前后分段拼读且名称保持原样', () => {
    render(
      '<p id="token">Your new personal access token <strong>release-token-2026</strong> will be ready for use immediately. It will never expire.</p>',
      PAT_SCOPE
    )
    expect(document.querySelector('#token')?.textContent).toBe(`${locale.tokenPrefix} release-token-2026 ${locale.tokenTail}`)
    expect(document.querySelector('#token strong')?.textContent).toBe('release-token-2026')
  })

  it('PR 加载提示保留 main 与省略号样式并跳过用户评论正文', () => {
    const message = 'One does not simply merge into main...'
    render(`<span id="status" role="status">${message}</span><div class="markdown-body" id="comment">${message}</div>`, PULL_SCOPE)
    expect(document.querySelector('#status')?.textContent).toBe(locale.mergeMessage)
    expect(document.querySelector('#comment')?.textContent).toBe(message)
    expect(matcher.translate('One does not simply merge into main…', PULL_SCOPE)).toBe(locale.mergeMessage.replace('...', '…'))
  })

  it('PR 检查页：无作业的工作流运行完成提示', () => {
    render('<p role="status" id="checks">Workflow runs completed with no jobs</p>', PULL_SCOPE)
    expect(document.querySelector('#checks')?.textContent).toBe(locale.noJobs)
  })

  it('仪表板官方更新日志标题译出并保持外部链接和正文原样', () => {
    const links = CHANGELOG_TITLES.map(
      (title, index) => `<li><a id="changelog-${index}" href="https://github.blog/changelog/2026-11-29-update-${index}/">${title}</a></li>`
    ).join('')
    const comments = CHANGELOG_TITLES.map(title => `<p>${title}</p>`).join('')
    render(`<aside><h2>Latest changes</h2><ul>${links}</ul></aside><div class="markdown-body">${comments}</div>`, DASHBOARD_SCOPE)
    CHANGELOG_TITLES.forEach((title, index) => {
      const link = document.querySelector(`#changelog-${index}`)
      expect(link?.textContent).toBe(locale.changelogTitles[index])
      expect(link?.getAttribute('href')).toBe(`https://github.blog/changelog/2026-11-29-update-${index}/`)
      expect(document.querySelectorAll('.markdown-body p')[index]?.textContent).toBe(title)
    })
  })
})
