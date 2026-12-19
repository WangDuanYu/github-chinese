import { tableEntries } from '../../core/table'
import type { PageDictionary } from '../../core/types'
import apps from './settings-developer/apps'
import applications from './settings-developer/applications'

/** 应用设置页 Web 钩子请求记录的原文：组织 Web 钩子页与应用设置页同属 org-settings，译法不同，由 org-apps 区分 */
export const APP_DELIVERY_KEYS: ReadonlySet<string> = new Set([
  'Recent deliveries',
  'Recent Deliveries',
  'Redeliver',
  'redelivery',
  'Redeliver payload?',
  'Yes, redeliver this payload',
  'Oops, there was an error while trying to redeliver this payload.'
])

/**
 * 组织拥有的 GitHub 应用、OAuth 应用设置页（/organizations/<组织>/settings/apps/*、applications/*）：
 * 叠加在 org-settings 之上，Web 钩子请求记录沿用个人应用设置页（settings-developer/apps）的译法
 */
export default {
  static: {
    'Registered GitHub Apps': '已註冊的 GitHub 應用程式',
    'Manage apps registered by this organization here. Apps installed on this organization, including its own apps, are managed separately under Installed GitHub Apps.':
      '在此管理由此組織註冊的應用程式。安裝在此組織上的應用程式（包括組織自己的應用程式）請在「已安裝的 GitHub 應用程式」中個別管理。',
    'Manage the access of apps installed on this organization here. Apps registered by this organization are managed separately under Registered GitHub Apps.':
      '在此管理安裝於此組織之應用程式的存取權。由此組織註冊的應用程式請在「已註冊的 GitHub 應用程式」中個別管理。',
    'The organization restricts the applications that may access its data. This application currently has limited, read-only access to this organization’s public data.':
      '此組織限制了可存取其資料的應用程式。此應用程式目前僅能以唯讀方式存取該組織的公開資料。'
  },
  scoped: {
    'This GitHub App cannot be transferred.': '無法轉移此 GitHub 應用程式。',
    'GitHub App settings': 'GitHub 應用程式設定',
    'Installations': '安裝執行個體',
    'Homepage URL must be a valid URL': '首頁網址必須是有效的網址',
    'Webhook URL is missing a scheme': 'Web 鉤子網址缺少通訊協定',
    'Name should not include any URLs': '名稱不得包含網址',
    'Profile page': '個人檔案頁面',
    'GitHub App credentials': 'GitHub 應用程式認證',
    'This action': '此動作',
    CANNOT: '無法',
    'GitHub App.': 'GitHub 應用程式。',
    'Install is prohibited': '禁止安裝',
    ...Object.fromEntries(tableEntries(apps.scoped).filter(([key]) => APP_DELIVERY_KEYS.has(key))),
    ...Object.fromEntries(tableEntries(applications.scoped)),
    by: '由'
  },
  inline: [['Install {} on this account.', '在此帳號上安裝 {}。']],
  regexp: [
    [/^(?:Install|安装|安裝) (.+?) on this account\.$/, '在此帳號上安裝 $1。'],
    [/^Name is reserved for the account @([\w-]+)$/, '此名稱已保留給帳號 @$1'],

    ...(applications.regexp ?? []),
    [/^([\w.-]+) - OAuth applications$/, '$1 - OAuth 應用程式'],
    [/^Install (.+)$/, '安裝 $1']
  ]
} satisfies PageDictionary
