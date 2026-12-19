import type { PageDictionary } from '../../../core/types'

/** 软件包防火墙、注册表配置和允许或阻止的软件包。 */
export default {
  scoped: {
    'Request a Package Firewall bypass': '要求略過套件防火牆',
    'Delete from allowed packages': '從允許的套件中刪除',
    'from allowed packages means that future installations of this package may be blocked by other firewall rules.':
      '從允許的套件中刪除後，其他防火牆規則可能會阻擋日後安裝此套件。',
    'Delete from blocked packages': '從已封鎖的套件中刪除',
    'from blocked packages means that future installations of this package may be allowed by other firewall rules.':
      '從已封鎖的套件中刪除後，其他防火牆規則可能會允許日後安裝此套件。',
    'Add blocked package': '新增要封鎖的套件',
    'Package Firewall': '套件防火牆',
    'Allowed packages': '允許的套件',
    'Package firewall': '套件防火牆',
    'Control which packages can be installed across your enterprise. Configure blocking rules, then fine-tune with package overrides.':
      '控管企業內可安裝的套件。先設定封鎖規則，再針對個別套件調整規則。',
    Targets: '目標',
    'Configure your package managers to use the firewall. Turning on policies alone does not route package installs through it.':
      '請設定套件管理員以使用防火牆。只啟用政策並不會讓套件安裝要求通過防火牆。',
    'Registry access': '套件庫存取權',
    'Learn how to configure registry access for supported ecosystems': '瞭解如何為支援的生態系統設定套件庫存取權',
    'Configuration guide': '設定指南',
    Overrides: '覆寫規則',
    'Define which packages can override firewall settings.': '指定哪些套件可以覆寫防火牆設定。',
    'Package overrides': '套件覆寫規則',
    'Advisories and malware': '安全性公告與惡意軟體',
    'Prevent dangerous packages from being installed.': '防止安裝危險套件。',
    'Block known malware': '封鎖已知的惡意軟體',
    'Prevent installation of packages flagged as malware by GitHub Advisory Database. Recommended for all enterprises.':
      '禁止安裝 GitHub 公告資料庫標示為惡意軟體的套件。建議所有企業啟用。',
    'Severity threshold': '嚴重性閾值',
    'Block packages affected by advisories at or above the selected severity level.': '封鎖受公告影響且嚴重性達到或高於所選層級的套件。',
    'Critical only': '僅重大',
    'Low or higher': '低或以上',
    'Supply chain verification': '供應鏈驗證',
    'Require packages to meet supply chain integrity checks.': '要求套件通過供應鏈完整性檢查。',
    'Block attestation downgrades': '封鎖證明降級',
    'Block package versions that drop SLSA provenance attestations when previous versions had them. This is a strong signal of supply chain compromise.':
      '若先前的套件版本附有 SLSA 來源證明，就封鎖不再提供證明的新版本。這是供應鏈可能遭入侵的重要跡象。',
    'Block newly introduced install scripts': '封鎖新增安裝指令碼的套件',
    "Block package versions that introduce preinstall, install, or postinstall lifecycle scripts when previous versions didn't have them. Install scripts execute arbitrary code and are a primary vector for supply chain attacks.":
      '如果先前的版本沒有 preinstall、install 或 postinstall 生命週期指令碼，就封鎖新增這些指令碼的版本。安裝指令碼能執行任意程式碼，是供應鏈攻擊的主要途徑。',
    'Minimum package age': '套件發佈後的最短等候時間',
    'Require packages be published for a specific number of days before they can be installed. This gives the community time to discover issues in new releases.':
      '套件發佈滿指定天數後才能安裝，讓社群有時間找出新版本的問題。',
    'Edit minimum package age': '編輯套件發佈後的最短等候時間',
    'Registry ecosystem': '套件庫生態系統',
    'Set up the package firewall as your private npm registry for this enterprise with a':
      '將套件防火牆設為此企業的私人 npm 套件庫時請使用',
    '. Keep the variable references in the configuration unchanged. Securely store tokens with':
      '。請勿變更設定中的變數參照。若要安全地儲存權杖，請使用',
    'npm config': 'npm 設定',
    'Cl / containers': '持續整合 / 容器',
    'CI / containers': '持續整合 / 容器',
    'using the provided configuration snippet.': '，請使用提供的設定片段。',
    'Copy .npmrc configuration': '複製 .npmrc 設定',
    'Update npm configuration using the provided command snippet.': '使用提供的命令片段更新 npm 設定。',
    'Copy npm config configuration': '複製 npm config 設定',
    'Review your CI job or container and make GITHUB_TOKEN available.': '檢查 CI 作業或容器，確認可使用 GITHUB_TOKEN。',
    'and the shell environment using the provided snippets.': '和 Shell 環境，請使用提供的程式碼片段。',
    'Shell environment': 'Shell 環境',
    'Copy Shell environment configuration': '複製 Shell 環境設定',
    'Packages that can bypass any blocking firewall rules.': '可繞過防火牆所有封鎖規則的套件。',
    'Allowed packages can install in your enterprise': '允許的套件可在企業中安裝',
    'Use this list to allow trusted packages.': '使用這份清單允許安裝信任的套件。',
    'Add package': '新增套件',
    'Add allowed package': '新增允許的套件',
    'Use * as a wildcard to match multiple packages.': '使用萬用字元 * 比對多個套件。',
    'Examples:': '範例：',
    'Version (optional)': '版本（選填）',
    'Leave empty to match all versions. Versions are matched literally, except * acts as a wildcard. Semver ranges are not supported.':
      '留空即可比對所有版本。除了萬用字元 *，版本會逐字比對。不支援語意化版本範圍。',
    'Package name is required': '必須填寫套件名稱',
    'Blocked packages': '已封鎖的套件',
    'Packages that are always rejected, even if they would otherwise be allowed.': '一律拒絕安裝這些套件，即使其他規則允許安裝。',
    'Blocked packages cannot be installed in your enterprise': '無法在企業中安裝已封鎖的套件',
    'Use this list to block dangerous packages.': '使用這份清單封鎖危險套件。'
  },
  inline: [
    [
      'Removing {} from allowed packages means that future installations of this package may be blocked by other firewall rules.',
      '從允許的套件中刪除 {} 後，其他防火牆規則可能會阻擋日後安裝此套件。'
    ],
    [
      'Removing {} from blocked packages means that future installations of this package may be allowed by other firewall rules.',
      '從已封鎖的套件中刪除 {} 後，其他防火牆規則可能會允許日後安裝此套件。'
    ]
  ],
  regexp: [
    [/^Delete (.+?) from blocked packages$/, '從已封鎖的套件中刪除 $1'],
    [/^Delete (.+?) from allowed packages$/, '從允許的套件中刪除 $1'],

    [/^Ecosystems: (.+)$/, '生態系統：$1'],
    [/^Set to (\d+) to disable the cooldown\. Maximum is (\d[\d,]*) days?\.$/, '設為 $1 可停用等候期。最長為 $2 天。']
  ]
} satisfies PageDictionary
