import type { PageDictionary } from '../../../core/types'

/** 议题附件列表及 HTML 附件查看器；源码页签仅按原生操作标识翻译。 */
export default {
  scoped: {
    'Unable to load issue artifacts': '無法載入議題附件',
    'Retry loading artifacts': '重新載入附件',
    'More list item action bar': '更多動作',
    'Artifact actions': '附件動作',
    'HTML preview': 'HTML 預覽',
    'Expand HTML preview': '展開 HTML 預覽',
    'Collapse HTML preview': '摺疊 HTML 預覽'
  },
  contextual: [
    [
      'ul[data-component="SegmentedControl"] > li[data-component="SegmentedControl.IconButton"]:has(> button[data-telemetry-action="shared.html_preview.select_source"]) > span[data-component="Tooltip"]',
      { Source: '原始碼' }
    ]
  ]
} satisfies PageDictionary
