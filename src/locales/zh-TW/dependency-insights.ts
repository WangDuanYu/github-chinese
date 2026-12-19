import type { PageDictionary } from '../../core/types'

/** 组织与个人的依赖项分析。 */
export default {
  scoped: {
    'Loading licenses...': '正在載入授權...',
    'Loading licenses…': '正在載入授權…',
    Licenses: '授權',
    'Dependency Insights': '相依項目分析',
    Low: '低',
    Moderate: '中等',
    High: '高',
    Critical: '嚴重',
    'Dependency insights': '相依性分析',
    'All results': '所有結果',
    'Open Security Advisories': '尚未解決的安全性公告',
    'Search dependencies': '搜尋相依性',
    'Could not find packages in any of the selected organizations': '在所選組織中均找不到套件',
    "Please make sure you have committed lockfiles (e.g. gemfile.lock, package-lock.json, etc.) in your repositories so we're able to understand and display your dependencies.":
      '請確認已將鎖定檔（例如 gemfile.lock、package-lock.json 等）提交至儲存庫，讓我們能辨識並顯示相依性。',
    'Filter by license': '依授權條款篩選',
    'Filter license': '篩選授權條款',
    'Most dependents': '相依專案最多',
    'Least dependents': '相依專案最少',
    'Most security advisories': '安全性公告最多',
    'Least security advisories': '安全性公告最少',
    'Loading licenses..': '正在載入授權條款..'
  },
  regexp: [
    [/^Unknown (\d+(?:\.\d+)?%)$/, '未知 $1'],
    [
      /^Filter to (Low|Moderate|High|Critical) severity vulnerabilities$/,
      (_, severity: string) =>
        `篩選嚴重性為${({ Low: '低', Moderate: '中等', High: '高', Critical: '嚴重' } as Record<string, string>)[severity]}的弱點`
    ],
    [/^Search for (.{1,300})$/, '搜尋：$1'],
    [/^(\d[\d,]*) dependenc(?:y|ies)$/, '$1 個相依性']
  ]
} satisfies PageDictionary
