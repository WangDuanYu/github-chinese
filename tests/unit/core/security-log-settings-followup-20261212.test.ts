import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from './helpers'

const FIELDS = [
  ['actor_type', 'user', '参与者类型', '參與者類型'],
  ['business_id', '<em>nil</em>', '企业 ID', '企業 ID'],
  ['current_value', 'high', '当前值', '目前值'],
  ['previous_value', 'auto', '原值', '先前值'],
  ['repository', '<em>nil</em>', '存储库', '儲存庫'],
  ['repository_id', '000123', '存储库 ID', '儲存庫 ID'],
  ['explanation', 'high', '说明', '說明'],
  ['repositories_removed', '[123,456]', '移除的存储库', '移除的儲存庫'],
  ['repositories_removed_names', '["private/public"]', '移除的存储库名称', '移除的儲存庫名稱'],
  ['repository_selection', 'selected', '存储库选择范围', '儲存庫選取範圍'],
  ['topic', 'github.repositories.v1.Deleted', '主题', '主題'],
  ['request_category', 'other', '请求类别', '要求類別'],
  ['application_client_id', 'Iv1.test123', '应用客户端 ID', '應用程式用戶端 ID'],
  ['emoji', ':house:', '表情符号', '表情符號'],
  ['limited_availability', 'false', '忙碌状态', '忙碌狀態'],
  ['message', 'public', '消息', '訊息'],
  ['limit', '7', '限额', '限額'],
  ['policy', 'NONE', '策略', '原則'],
  ['updated_patterns', '["private/**"]', '已更新模式', '已更新模式'],
  ['updated_github_owned_allowed', 'true', '已更新允许 GitHub 所有的操作', '已更新允許 GitHub 擁有的動作'],
  ['updated_verified_allowed', 'false', '已更新允许已验证的操作', '已更新允許已驗證的動作'],
  ['updated_access_policy', 'true', '已更新访问策略', '已更新存取原則'],
  ['invitee', 'private', '受邀者', '受邀者'],
  ['inviter', 'high', '邀请者', '邀請者'],
  ['ruleset_conditions_updated', '{"include":["~DEFAULT_BRANCH"]}', '已更新的规则集条件', '已更新的規則集條件'],
  ['ruleset_enforcement', 'disabled', '规则集实施状态', '規則集強制執行狀態'],
  ['ruleset_id', '28740210', '规则集 ID', '規則集 ID'],
  ['ruleset_name', 'public', '规则集名称', '規則集名稱'],
  ['ruleset_source_type', 'Repository', '规则集来源类型', '規則集來源類型'],
  ['previous_visibility', 'private', '原可见性', '先前可見度'],
  ['repositories_added', '[789]', '添加的存储库', '新增的儲存庫'],
  ['repositories_added_names', '["user/selected"]', '添加的存储库名称', '新增的儲存庫名稱']
] as const

function entry(contents: string, id: string) {
  return `<div class="audit-log-details-cont"><div class="actor-and-action">setube</div><div id="${id}">${contents}</div></div>`
}
function row(key: string, value: string) {
  return `<tr data-key="${key}"><th>${key}</th><td>${value}</td></tr>`
}
function table(contents: string) {
  return `<table class="entry-details-table"><tbody>${contents}</tbody></table>`
}
const repo = '<a href="/private/public">private/public</a>'
const context = (text: string) => `<span class="context">${text}</span>`

describe.each([
  { name: '简体', bundle: zhCN, cn: true },
  { name: '繁体', bundle: zhTW, cn: false }
])('安全日志分段事件与原始数据（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const originalUrl = location.href
  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState(null, '', originalUrl)
  })
  function start(html: string) {
    history.replaceState(null, '', '/settings/security-log?after=page2')
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher })
    translator.start()
    return translator
  }

  it('分段的策略、邀请、转移和可见性事件整句翻译，保留链接和动态值', () => {
    const cases = [
      [
        `Copilot review effort default changed from ${context('Adaptive')} to ${context('Max')} for the ${context(repo)} repository`,
        'Copilot'
      ],
      [`Set actions cache retention duration to ${context('37 days')}.`, locale.cn ? '缓存保留期限' : '快取保留期間'],
      [`Set actions cache storage limit to ${context('123 GB')}.`, locale.cn ? '缓存存储限额' : '快取儲存上限'],
      [`${context(`Workflow unpinned 987654321 on ${repo}`)}`, locale.cn ? '取消置顶' : '取消釘選'],
      [`${context(`Workflow pinned 440877173 on ${repo}`)}`, locale.cn ? '置顶' : '釘選'],
      [
        `Set policy to not require approval for private fork pull request workflows for ${context(repo)}.`,
        locale.cn ? '无需批准' : '無須核准'
      ],
      [
        `Updated allowed actions and workflows to local actions and workflows for ${context(repo)}`,
        locale.cn ? '本地操作和工作流' : '本機動作和工作流程'
      ],
      [
        `Updated Actions access permissions from ${context('no entities')} to all entities for ${context(repo)}`,
        locale.cn ? '所有实体' : '所有實體'
      ],
      [
        `Updated Actions access permissions from ${context('all entities')} to no entities for ${context(repo)}`,
        locale.cn ? '无实体' : '無實體'
      ],
      [`canceled invitation for ${context('<a href="/high">high</a>')} to ${context(repo)}`, locale.cn ? '取消了' : '取消了'],
      [`invited ${context('<a href="/high">high</a>')} to ${context(repo)}`, locale.cn ? '邀请了' : '邀請了'],
      [`Transferred ${context('old/repo')} to ${repo}`, locale.cn ? '转移至' : '轉移至'],
      [`Added <a href="/user">user</a> to the ${repo} repository with write permission`, locale.cn ? '写入权限' : '寫入權限'],
      [`Changed ${repo} from ${context('private')} to ${context('public')}`, locale.cn ? '可见性' : '可見度'],
      [`Unblocked ${context('a merge setting')} on the ${repo} repository`, locale.cn ? '解除了' : '解除了'],
      [`Archived the repository ${repo}`, locale.cn ? '归档' : '封存'],
      [`Unarchived the repository ${repo}`, locale.cn ? '取消归档' : '取消封存'],
      ['Cleared status<pre>:house: public</pre>', locale.cn ? '清除了状态' : '清除了狀態']
    ]
    const html = cases.map(([source], index) => entry(source!, `event-${index}`)).join('')
    history.replaceState(null, '', '/settings/security-log')
    document.body.innerHTML = html
    const links = [...document.querySelectorAll('a')]
    const hrefs = links.map(link => link.getAttribute('href'))
    const names = links.map(link => link.textContent)
    translator = createTranslator({ host: window, matcher })
    translator.start()
    cases.forEach(([, expected], index) => {
      const text = document.querySelector(`#event-${index}`)!.textContent!
      expect(text, `event-${index}`).toContain(expected)
      expect(text, `event-${index}`).not.toMatch(
        /changed from|Set actions|Workflow (?:pinned|unpinned)|Updated Actions|canceled invitation|repository with write|Unblocked|Archived|Unarchived/
      )
    })
    expect([...document.querySelectorAll('a')]).toEqual(links)
    expect(links.map(link => link.getAttribute('href'))).toEqual(hrefs)
    expect(links.map(link => link.textContent)).toEqual(names)
    expect(document.querySelector('#event-1')!.textContent).toContain('37')
    expect(document.querySelector('#event-2')!.textContent).toContain('123 GB')
    expect(document.querySelector('#event-3')!.textContent).toContain('987654321')
    expect(document.querySelector('pre')!.textContent).toBe(':house: public')
    translator.stop()
    expect(document.body.innerHTML).toBe(html)
  })

  it('详情表字段译出，仅解释明确枚举，名称、ID、列表和 JSON 保持原文', () => {
    const html = table(FIELDS.map(([key, value]) => row(key, value)).join(''))
    document.body.innerHTML = html
    const original = document.body.innerHTML
    const t = start(html)
    const enums: Record<string, string> = {
      actor_type: locale.cn ? '用户' : '使用者',
      business_id: locale.cn ? '无' : '無',
      repository: locale.cn ? '无' : '無',
      repository_selection: locale.cn ? '选定' : '選取的',
      limited_availability: '否',
      updated_github_owned_allowed: '是',
      updated_verified_allowed: '否',
      updated_access_policy: '是',
      ruleset_enforcement: locale.cn ? '已禁用' : '已停用',
      ruleset_source_type: locale.cn ? '存储库' : '儲存庫',
      previous_visibility: locale.cn ? '专用' : '私人'
    }
    for (const [key, raw, cn, tw] of FIELDS) {
      const element = document.querySelector(`[data-key="${key}"]`)!
      expect(element.querySelector('th')!.textContent).toBe(locale.cn ? cn : tw)
      expect(element.querySelector('td')!.textContent).toBe(enums[key] ?? raw)
    }
    t.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('审查力度值按事件翻译，事件异步改变后恢复其他事件的原始值', async () => {
    start(
      table(
        row('action', 'copilot.code_review_effort_default_changed') +
          row('current_value', 'high') +
          row('previous_value', 'auto') +
          row('name', 'high')
      )
    )
    const current = document.querySelector('[data-key="current_value"] td')!
    const previous = document.querySelector('[data-key="previous_value"] td')!
    const action = document.querySelector('[data-key="action"] td')!
    expect(current.textContent).toBe('最高')
    expect(previous.textContent).toBe(locale.cn ? '自适应' : '自適應')
    expect(document.querySelector('[data-key="name"] td')!.textContent).toBe('high')
    current.textContent = 'unset'
    await settle()
    expect(current.textContent).toBe(locale.cn ? '未设置' : '未設定')
    action.textContent = 'repo.custom_property_changed'
    await settle()
    expect(current.textContent).toBe('unset')
    expect(previous.textContent).toBe('auto')
  })
})
