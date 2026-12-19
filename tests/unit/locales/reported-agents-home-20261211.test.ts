import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import type { LocaleBundle } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const cases: { language: string; entries: LocaleBundle; translations: [string, string][] }[] = [
  {
    language: 'zh-CN',
    entries: zhCN,
    translations: [
      ['to access more models.', '以使用更多模型。'],
      ['to use Actions', '以使用操作'],
      ['Compute', '计算资源'],
      [
        'Included compute is shared by eligible GitHub-hosted runners and Sandbox, and resets monthly.',
        '包含的计算资源由符合条件的 GitHub 托管运行器和沙盒共享，并按月重置。'
      ],
      ['$0.77 used / $12.00 included', '已用 $0.77 / 包含 $12.00'],
      ['Make a project easier to understand and use', '让项目更容易理解和使用'],
      ['Play pong', '玩乒乓球'],
      ['Play a classic Pong game in your browser', '在浏览器中玩经典乒乓球游戏'],
      ['There are no open sessions', '没有打开的会话'],
      [
        'Let agents work independently in the background to complete tasks, and then monitor their progress.',
        '让智能体在后台独立完成任务，然后监控其进度。'
      ],
      ['No authors found', '没有找到作者'],
      ['There are no closed sessions', '没有已关闭的会话']
    ]
  },
  {
    language: 'zh-TW',
    entries: zhTW,
    translations: [
      ['to access more models.', '以使用更多模型。'],
      ['to use Actions', '以使用動作'],
      ['Compute', '運算資源'],
      [
        'Included compute is shared by eligible GitHub-hosted runners and Sandbox, and resets monthly.',
        '符合資格的 GitHub 託管執行器和沙箱會共用內含的運算資源，並且每月重設。'
      ],
      ['$0.77 used / $12.00 included', '已使用 $0.77 / 內含 $12.00'],
      ['Make a project easier to understand and use', '讓專案更容易理解和使用'],
      ['Play pong', '玩乒乓球'],
      ['Play a classic Pong game in your browser', '在瀏覽器中玩經典乒乓球遊戲'],
      ['There are no open sessions', '沒有開啟的工作階段'],
      [
        'Let agents work independently in the background to complete tasks, and then monitor their progress.',
        '讓代理在背景中獨立完成工作，然後監控其進度。'
      ],
      ['No authors found', '找不到作者'],
      ['There are no closed sessions', '沒有已關閉的工作階段']
    ]
  }
]

describe.each(cases)('$language /agents 智能体首页文案', ({ entries, translations }) => {
  const matcher = createMatcher(entries)

  it.each(translations)('%s → %s', (source, expected) => {
    expect(matcher.translate(source, ['common', 'copilot'])).toBe(expected)
  })

  it('额度金额允许数字变化，且不匹配不完整内容', () => {
    expect(matcher.translate('$1,234.56 used / $9,876.00 included', ['common', 'copilot'])).toBe(
      entries === zhCN ? '已用 $1,234.56 / 包含 $9,876.00' : '已使用 $1,234.56 / 內含 $9,876.00'
    )
    expect(matcher.translate('$1.00 used / included', ['common', 'copilot'])).toBeUndefined()
  })
})
