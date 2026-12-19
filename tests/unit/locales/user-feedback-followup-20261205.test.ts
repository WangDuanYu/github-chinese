import { describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import type { Matcher } from '../../../src/core/matcher'
import type { PageKey } from '../../../src/core/types'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const locales: {
  name: string
  matcher: Matcher
  pages: PageKey[]
  hits: [string, string][]
}[] = [
  {
    name: '简体中文',
    matcher: createMatcher(zhCN),
    pages: ['common', 'dashboard', 'profile'],
    hits: [
      ['a repository', '一个存储库'],
      ['merged 2 commits', '合并了 2 个提交'],
      ['merged 1 commit', '合并了 1 个提交'],
      ["I'm not interested in merged pull requests from setube", '对来自 setube 的已合并拉取请求不感兴趣'],
      ["I'm not interested in sean-ws", '对 sean-ws 不感兴趣'],
      ["I'm not interested in followed users from setube", '对来自 setube 的已关注用户不感兴趣'],
      ["I'm not interested in private to public repositories from setube", '对来自 setube 的专用转公开存储库不感兴趣'],
      ['I want to see fewer merged pull requests', '减少已合并拉取请求动态'],
      ['I want to see fewer private to public repositories', '减少专用转公开存储库动态'],
      ["I'm not interested in created repositories from setube", '对来自 setube 的已创建存储库不感兴趣'],
      ['I want to see fewer created repositories', '减少已创建存储库动态'],
      ['I want to see fewer followed users', '减少关注用户动态'],
      [
        'Dismissed a request from setube/vue-idle-xiuxian. Thank you for the feedback!',
        '已忽略来自 setube/vue-idle-xiuxian 的请求。感谢反馈！'
      ],
      ['Dismissed a user from sean-ws. Thank you for the feedback!', '已从动态中移除用户 sean-ws。感谢反馈！'],
      ['Name must include at least one alphanumeric character.', '名称必须至少包含一个字母或数字。'],
      ['Validation failed', '验证失败'],
      ['Verifying...', '验证中...'],
      ['Deleted "1".', '已删除“1”。'],
      [
        "This will remove janestreet/agent_skills from the 1 list that it's been added to.",
        '此操作会将 janestreet/agent_skills 从其所在的 1 个列表中删除。'
      ],
      ['After today', '今天结束后'],
      ['After this week', '本周结束后'],
      ['After a month', '一个月后'],
      ['Set status', '设置状态'],
      ['1 person reacted with thumbs up', '有 1 人做出了点赞反应'],
      ['12 people reacted with thumbs up', '有 12 人做出了点赞反应'],
      ['Your status has been updated.', '你的状态已更新。'],
      ['Your status has been cleared.', '你的状态已清除。'],
      ['smile emoji', 'smile 表情符号']
    ]
  },
  {
    name: '繁體中文',
    matcher: createMatcher(zhTW),
    pages: ['common', 'dashboard', 'profile'],
    hits: [
      ['a repository', '一個儲存庫'],
      ['merged 2 commits', '合併了 2 個提交'],
      ['merged 1 commit', '合併了 1 個提交'],
      ["I'm not interested in merged pull requests from setube", '對來自 setube 的已合併拉取請求不感興趣'],
      ["I'm not interested in sean-ws", '對 sean-ws 不感興趣'],
      ["I'm not interested in followed users from setube", '對來自 setube 的已追蹤使用者不感興趣'],
      ["I'm not interested in private to public repositories from setube", '對來自 setube 的專用轉公開儲存庫不感興趣'],
      ['I want to see fewer merged pull requests', '減少已合併拉取請求動態'],
      ['I want to see fewer private to public repositories', '減少專用轉公開儲存庫動態'],
      ["I'm not interested in created repositories from setube", '對來自 setube 的已建立儲存庫不感興趣'],
      ['I want to see fewer created repositories', '減少已建立儲存庫動態'],
      ['I want to see fewer followed users', '減少追蹤使用者動態'],
      [
        'Dismissed a request from setube/vue-idle-xiuxian. Thank you for the feedback!',
        '已忽略來自 setube/vue-idle-xiuxian 的請求。感謝你的意見回饋！'
      ],
      ['Dismissed a user from sean-ws. Thank you for the feedback!', '已從動態中移除使用者 sean-ws。感謝你的意見回饋！'],
      ['Name must include at least one alphanumeric character.', '名稱至少須包含一個英文字母或數字。'],
      ['Validation failed', '驗證失敗'],
      ['Verifying...', '驗證中...'],
      ['Deleted "1".', '已刪除「1」。'],
      [
        "This will remove janestreet/agent_skills from the 1 list that it's been added to.",
        '這會將 janestreet/agent_skills 從其所在的 1 個清單中移除。'
      ],
      ['After today', '今天結束後'],
      ['After this week', '本週結束後'],
      ['After a month', '一個月後'],
      ['Set status', '設定狀態'],
      ['1 person reacted with thumbs up', '有 1 人做出「讚」表情回應'],
      ['12 people reacted with thumbs up', '有 12 人做出「讚」表情回應'],
      ['Your status has been updated.', '你的狀態已更新。'],
      ['Your status has been cleared.', '你的狀態已清除。'],
      ['smile emoji', 'smile 表情符號']
    ]
  }
]

describe.each(locales)('$name 本轮反馈词条', ({ matcher, pages, hits }) => {
  for (const [source, expected] of hits) {
    it('翻译反馈条目', () => {
      expect(matcher.translate(source, pages)).toBe(expected)
    })
  }
  it('不会在选择器之外翻译表情短名', () => {
    expect(matcher.translate('heart', pages)).toBeUndefined()
    expect(matcher.translate('Confused', pages)).toBeUndefined()
  })
})
