import type { PageDictionary } from '../../../core/types'
import { BULLET_PERMISSIONS } from '../org-settings/roles'

// 角色编辑器与移除按钮共用权限名；其他名称可能是用户输入，不能整段套用。
const permissions: Readonly<Record<string, string>> = {
  'View usage, budgets, cost centers, and payment information, and download GitHub Enterprise Server licenses for the enterprise':
    '查看企業用量、預算、成本中心和付款資訊，並下載 GitHub 企業伺服器授權',
  'Manage usage, budgets, cost centers, and payment information for the enterprise': '管理企業用量、預算、成本中心和付款資訊',
  'Edit enterprise license policy': '編輯企業授權政策',
  'Edit enterprise-level package firewall policy': '編輯企業級套件防火牆政策',
  'View enterprise license policy': '查看企業授權政策',
  'View enterprise AI controls': '查看企業 AI 控管設定',
  'View Enterprise Copilot Metrics': '查看企業 Copilot 指標',
  'View Enterprise Copilot Usage Records': '查看企業 Copilot 使用記錄',
  'Manage enterprise AI controls': '管理企業 AI 控管設定',
  'Create enterprise organizations': '在企業中建立組織',
  'Edit organization custom properties values at the enterprise level': '在企業層級編輯組織自訂屬性值',
  'Manage organization custom properties schema at the enterprise level': '在企業層級管理組織自訂屬性結構描述',
  'Read enterprise audit logs': '讀取企業稽核記錄',
  'Read organization custom properties schema and values at the enterprise level': '在企業層級讀取組織自訂屬性結構描述和值',
  'Remove an organization from the enterprise': '從企業中移除組織',
  'Add and remove enterprise admins': '新增及移除企業管理員',
  'Add and remove enterprise members and other non-admin roles': '新增及移除企業成員和其他非管理員角色',
  'View enterprise admins': '查看企業管理員',
  'View enterprise credentials': '查看企業認證',
  'View custom enterprise roles and assignments': '查看自訂企業角色及其指派情形',
  'View enterprise custom organization roles': '查看企業自訂的組織角色',
  'View enterprise members and other non-admin roles': '查看企業成員和其他非管理員角色',
  'View enterprise single sign-on configuration': '查看企業單一登入設定',
  'Manage enterprise credentials': '管理企業認證',
  'Manage enterprise custom roles and assignments': '管理企業自訂角色及其指派',
  'Manage enterprise custom organization roles': '管理企業自訂的組織角色',
  'Manage enterprise single sign-on configuration': '管理企業單一登入設定',
  'View repository Copilot cloud agent settings': '查看儲存庫 Copilot 雲端代理設定',
  'Manage repository Copilot cloud agent settings': '管理儲存庫 Copilot 雲端代理設定',
  'Manage repository agent secrets': '管理儲存庫代理機密',
  'Manage repository agent variables': '管理儲存庫代理變數',
  'Manage organization OAuth application policies': '管理組織 OAuth 應用程式政策',
  'View organization hosted compute network configurations': '查看組織代管運算網路設定',
  'View organization Copilot content exclusion rules': '查看組織 Copilot 內容排除規則',
  'View organization Copilot cloud agent settings': '查看組織 Copilot 雲端代理設定',
  'View Organization Copilot Metrics': '查看組織 Copilot 指標',
  'Manage organization Copilot content exclusion rules': '管理組織 Copilot 內容排除規則',
  'Manage organization agent secrets': '管理組織代理機密',
  'Manage organization agent variables': '管理組織代理變數',
  'Manage organization Copilot cloud agent settings': '管理組織 Copilot 雲端代理設定',
  'Edit organization custom properties values at the organization level': '在組織層級編輯組織自訂屬性值',
  'Edit repository custom properties values at the organization level': '在組織層級編輯儲存庫自訂屬性值',
  'Manage repository custom properties schema at the organization level': '在組織層級管理儲存庫自訂屬性結構描述',
  'Manage app installations for repository external custom properties at the organization level.':
    '在組織層級管理用於儲存庫外部自訂屬性的應用程式安裝。',
  'Manage organization-level license policy definition': '管理組織層級的授權政策定義',
  'Read organization custom properties values at the organization level': '在組織層級讀取組織自訂屬性值',
  'View organization-level license policy definition': '查看組織層級的授權政策定義',
  'View organization API insights': '查看組織 API 深入解析',
  'Manage organization ELM exporter secrets': '管理組織 ELM 匯出工具機密',
  'View organization credentials': '查看組織認證',
  'Manage organization credentials': '管理組織認證'
}

/** 企業自訂角色與權限名稱。 */
export default {
  scoped: {
    'View permissions navigation': '檢視權限導覽',
    'Action unavailable: You can only add repository permissions once a base repository role is selected.':
      '無法執行此動作。選取基本儲存庫角色後，才能新增儲存庫權限。',
    ...permissions,
    'View enterprise Al controls': permissions['View enterprise AI controls']!,
    'Manage enterprise Al controls': permissions['Manage enterprise AI controls']!,
    'Manage organization custom properties schema at the enterpriselevel':
      permissions['Manage organization custom properties schema at the enterprise level']!,
    'Read organization custom properties schema and values at theenterprise level':
      permissions['Read organization custom properties schema and values at the enterprise level']!,
    'Assign enterprise role': '指派企業角色',
    'Create a new custom enterprise role': '建立自訂企業角色',
    'Create a new custom enterprise owned org role': '建立企業擁有的自訂組織角色',
    'Group teams': '團隊分組',
    'Info about Enterprise App Manager': '關於企業應用程式管理員',
    'Unavailable: roles with repository or organization permissions can only be assigned to teams.':
      '無法使用：含有儲存庫或組織權限的角色只能指派給團隊。',
    'Info about Enterprise Open-Source License Manager': '關於企業開放原始碼授權管理員',
    'Info about Enterprise Security Manager': '關於企業安全性管理員',
    'What is this role all about?': '這個角色的用途是什麼？',
    'A short description who this role is for or what permissions it grants.': '簡要說明此角色適用於哪些人或授予哪些權限。',
    'Enterprise roles grant access to specific settings and actions in the enterprise account. To manage specific organizations or repositories, use organization or repository roles.':
      '企業角色授予企業帳號中特定設定和操作的存取權限。如要管理特定組織或儲存庫，請使用組織角色或儲存庫角色。',
    'Get started by adding permissions to this role.': '請先為這個角色新增權限。',
    'API only': '僅限 API',
    'Identity and access management': '身分與存取管理',
    'Organization roles can include repository permissions. Repository permissions are granted to all repositories in the organization.':
      '組織角色可包含儲存庫權限。這些權限適用於組織中的所有儲存庫。',
    'Organization roles can include repository permissions, which are granted to all repositories in the organization.':
      '組織角色可包含儲存庫權限，這些權限適用於組織中的所有儲存庫。',
    'Choose a repository role to inherit': '選取要繼承的儲存庫角色',
    'You can only add repository permissions once a base repository role is selected.': '選取基礎儲存庫角色後，才能新增儲存庫權限。',
    'View repository cloud agent settings': '查看儲存庫雲端代理設定',
    'Manage repository cloud agent settings': '管理儲存庫雲端代理設定',
    'Inherited from read': '繼承自讀取角色',
    'Inherited from triage': '繼承自分類角色',
    'Inherited from write': '繼承自寫入角色',
    'Inherited from maintain': '繼承自維護角色',
    'Inherited from admin': '繼承自管理員角色',
    'Inherited from 写入': '繼承自寫入角色',
    'Inherited from 寫入': '繼承自寫入角色',
    'Inherited from 管理员': '繼承自管理員角色',
    'Inherited from 管理員': '繼承自管理員角色',
    'Enterprise role management': '企業角色管理',
    'Enterprise role assignments': '企業角色指派',
    'No enterprise roles assigned': '尚未指派企業角色',
    'Enterprise roles have not been assigned to any users or teams.': '尚未將企業角色指派給任何使用者或團隊。',
    '否 enterprise roles assigned': '尚未指派企業角色',
    '企业 roles have not been assigned to any users or teams.': '尚未將企業角色指派給任何使用者或團隊。',
    '企業 roles have not been assigned to any users or teams.': '尚未將企業角色指派給任何使用者或團隊。',
    'Enterprise roles give users and enterprise teams access to specific parts of your enterprise settings.':
      '企業角色可讓使用者和企業團隊存取企業設定中的特定部分。',
    'You do not have any custom roles': '你尚無自訂角色',
    'Create custom role': '建立自訂角色',
    'Enterprise App Manager': '企業應用程式管理員',
    'Grants the ability to manage enterprise-owned integrations.': '授予管理企業擁有的整合項目的權限。',
    '• Create enterprise-owned integrations': '• 建立企業擁有的整合項目',
    'Create enterprise-owned integrations': '建立企業擁有的整合項目',
    '• Delete enterprise-owned integrations': '• 刪除企業擁有的整合項目',
    'Delete enterprise-owned integrations': '刪除企業擁有的整合項目',
    '• Edit all enterprise-owned integrations': '• 編輯所有企業擁有的整合項目',
    'Edit all enterprise-owned integrations': '編輯所有企業擁有的整合項目',
    '• View all enterprise-owned integrations': '• 查看所有企業擁有的整合項目',
    'View all enterprise-owned integrations': '查看所有企業擁有的整合項目',
    'Grants access to all organizations': '授予對所有組織的存取權限',
    'Grants the ability to manage open-source license policies for an enterprise and all its organizations.':
      '授予管理企業及其所有組織的開源授權政策的權限。',
    '• Edit enterprise license policy': '• 編輯企業授權政策',
    '• View enterprise license policy': '• 查看企業授權政策',
    'Grants the ability to manage security policies, security alerts, and security configurations for an enterprise and all its organizations.':
      '授予管理企業及其所有組織的安全性政策、安全性警報和安全性設定的權限。',
    '• Edit enterprise-level package firewall policy': '• 編輯企業級套件防火牆政策',
    '• Manage security products for the enterprise': '• 管理企業安全性產品',
    'Manage security products for the enterprise': '管理企業安全性產品',
    'Learn more about custom organization roles.': '深入瞭解組織自訂角色。',
    'Enterprise owners only': '僅限企業擁有者',
    'Choose who can invite': '選擇誰可以邀請',
    'Organization owners only': '僅限組織擁有者',
    'Repository admins allowed': '允許儲存庫管理員',
    'Repository administrators can invite outside collaborators.': '儲存庫管理員可以邀請外部協作者。',
    'Organization administrators choose whether to allow members to invite outside collaborators.':
      '由組織管理員選擇是否允許成員邀請外部協作者。',
    'Only enterprise owners can invite outside collaborators.': '只有企業擁有者可以邀請外部協作者。',
    'Only organization owners can invite outside collaborators.': '只有組織擁有者可以邀請外部協作者。'
  },
  regexp: [
    [
      /^Create a role and add permissions to it\. You can create up to (\d[\d,]*) custom roles? to fit your needs\.$/,
      '建立角色並為其新增權限。你最多可以建立 $1 個自訂角色，以滿足需要。'
    ],
    [
      /^Create a role and add permissions to it\. You can create up to (\d[\d,]*) custom roles? in your enterprise\.$/,
      '建立角色並為其新增權限。你最多可以在企業中建立 $1 個自訂角色。'
    ],
    [/^Grant an enterprise role to a user or enterprise team in (.+?)\.$/, '將企業角色指派給企業 $1 中的使用者或企業團隊。'],
    [/^Users (\d[\d,]*) of (\d[\d,]*)$/, '使用者：$1/$2'],
    [
      /^Remove: (.+)$/,
      (_, name: string) => {
        const table = Object.hasOwn(permissions, name) ? permissions : BULLET_PERMISSIONS
        return Object.hasOwn(table, name) ? '移除：' + table[name] : undefined
      }
    ]
  ]
} satisfies PageDictionary
