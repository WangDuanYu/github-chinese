import type { ContextualRule, PageDictionary } from '../../../core/types'
import { policyDeleteLabels } from '../../shared/helpers'
import { TRIGGER_EVENTS } from '../actions/format'

/** 僅用於動作政策的事件選擇與已選項；不改工作流程原始碼、輸入值或要求參數。 */
export const EVENT_LABELS: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    Object.entries(TRIGGER_EVENTS)
      .filter(([event]) => !['dynamic', 'GitHub Pages', 'issue'].includes(event))
      .map(([event, label]) => [event.replaceAll(' ', '_'), label])
  ),
  branch_protection_rule: '分支保護規則',
  gollum: 'Wiki 更新',
  image_version: '映像版本',
  project: '專案',
  project_card: '專案卡片',
  project_column: '專案欄'
}
export const DELETE_EVENT_LABELS = policyDeleteLabels(EVENT_LABELS, '刪除')
export const EVENT_OPTIONS = Object.keys(EVENT_LABELS)
  .map(event => `[data-id="${event}"]`)
  .join(', ')
const PICKER_BUTTON = 'button[data-telemetry-action="repo.rulesets.open_values_picker"]'

// 存储库和企业的事件选择器使用相同结构，按表单区分，避免改写参与者等同名选项。
export function policyEventRules(form: string): readonly ContextualRule[] {
  const eventsList = form + ' .Box > .Box-header:has(' + PICKER_BUTTON + ') + ul'
  return [
    [
      eventsList + ' > li.Box-row:has(> button[data-telemetry-action="repo.ruleset_form.delete_option"]) > span.wb-break-word',
      EVENT_LABELS
    ],
    [
      'body:has(' +
        form +
        ' .Box > .Box-header ' +
        PICKER_BUTTON +
        ') [role="dialog"][data-component="AnchoredOverlay"] [role="listbox"][data-component="ActionList"][data-id="item-picker-root-id"][data-testid="item-picker-root"] > ' +
        'li[role="option"][data-component="ActionList.Item"]:is(' +
        EVENT_OPTIONS +
        ') [data-component="ActionList.Item.Label"]',
      EVENT_LABELS
    ],
    [
      eventsList + ' > li.Box-row > button[data-telemetry-action="repo.ruleset_form.delete_option"] ~ span[data-component="Tooltip"]',
      DELETE_EVENT_LABELS
    ]
  ]
}

export default {
  scoped: {
    'GitHub restricts': 'GitHub 預設限制公開儲存庫中的',
    'on public repositories by default. To allow the event trigger, configure an Actions policy.':
      '事件。如需允許此事件觸發程序，請設定動作政策。',
    'Policy menu': '政策選單',
    'Export policy': '匯出政策',
    'Evaluate this policy to trial policies and view insights': '評估此政策以試用政策並檢視深入解析',
    'Evaluate this policy to trial policies and viewinsights': '評估此政策以試用政策並檢視深入解析',
    'Restore the policy to this version': '將政策還原至此版本'
  },
  regexp: [
    [/^(\d+) actions polic(?:y|ies)$/, '$1 個動作政策'],
    [/^Delete include of (.+)$/, '刪除包含項目 $1'],
    [/^Delete exclude of (.+)$/, '刪除排除項目 $1']
  ],
  contextual: [
    ['[data-component="Flash"] > code', { pull_request_target: '拉取請求目標' }],
    ...policyEventRules('form[action*="/settings/actions/rules/"]')
  ],
  inline: [
    [
      'GitHub restricts {} on public repositories by default. To allow the event trigger, configure an Actions policy.',
      'GitHub 預設限制公開儲存庫中的 {} 事件。如需允許此事件觸發程序，請設定動作政策。'
    ]
  ]
} satisfies PageDictionary
