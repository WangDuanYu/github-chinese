import type { PageDictionary } from '../../../core/types'
import { joinCjk } from '../helpers'
import { translateFieldName } from './fields'
import { translateOptionName } from './templates'
import { ROADMAP_SPAN_SOURCE, translateRoadmapSpan } from './views'

/** 字段排序预览、默认视图与迭代名称；不改自定义名称和表单值。 */
export default {
  contextual: [
    [
      'fieldset:has(input[type="radio"][value="GRAY"]) [role="tooltip"], [role="dialog"] [role="tooltip"], [role="dialog"] [role="option"], [role="menu"] [role="menuitemradio"], [role="listbox"] [role="option"]',
      { Gray: '灰色', Blue: '藍色', Green: '綠色', Yellow: '黃色', Orange: '橘色', Red: '紅色', Pink: '粉紅色', Purple: '紫色' }
    ],
    [
      'th, [role="columnheader"], [role="grid"], [class*="DayOfWeek"], [class*="Weekday"], [class*="Calendar"] th, [class*="Calendar"] abbr',
      { Su: '日', Mo: '一', Tu: '二', We: '三', Th: '四', Fr: '五', Sa: '六' }
    ]
  ],
  regexp: [
    [/^(.{1,100}) will be last item in the list\.$/, (_, name: string) => joinCjk(translateOptionName(name), '將成為清單中的最後一項。')],
    [/^View (\d+)$/, '檢視 $1'],
    [/^Iteration (\d+)$/, '迭代 $1'],
    [
      /^(.{1,100}) will be first item in the list\.$/,
      (_, name: string) => joinCjk(translateOptionName(name), '將成為清單中的第一個項目。')
    ],
    [
      /^(.{1,100}) will be between (.{1,100}) and (.{1,100})\.$/,
      (_, name: string, before: string, after: string) =>
        '將' +
        joinCjk(translateOptionName(name), '移至') +
        joinCjk(translateOptionName(before), '與') +
        joinCjk(translateOptionName(after), '之間。')
    ],
    [/^(.{1,100}) will not be moved\.$/, (_, name: string) => joinCjk(translateOptionName(name), '將不會移動。')],
    [
      new RegExp(`^(Iteration \\d+) (\\d+): (${ROADMAP_SPAN_SOURCE})$`),
      (_, name: string, count: string, span: string) => `${translateFieldName(name)} ${count}：${translateRoadmapSpan(span)}`
    ]
  ]
} satisfies PageDictionary
