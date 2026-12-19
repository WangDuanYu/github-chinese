import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN/index'
import { zhTW } from '../../../src/locales/zh-TW/index'
import { settle } from '../core/helpers'

const PREBUILD_PATH = '/octo-org/hello-world/settings/codespaces/prebuild_configurations/new'
const PREBUILD_LIST_PATH = '/octo-org/hello-world/settings/codespaces/prebuild_configurations'
const EDIT_PATH = '/octo-org/hello-world/new/main?filename=.github/workflows/codeql.yml&workflow_template=code-scanning/codeql'
const POLICIES = [
  'Choose when prebuilds run based on changes to your repository or a schedule to manage Actions usage.',
  'A prebuild will run on every push to this branch',
  'A prebuild will run when a change is detected in the prebuild configuration',
  'Prebuilds will run on a schedule'
] as const
const SAVE_PREFIX = 'There was a problem saving your prebuild configuration:'
const SAVE_ERROR = SAVE_PREFIX + " Branch can't be blank"
const DISCARD = 'You have unsaved changes. Do you want to discard them?'
const CATEGORIES = ['Code quality', 'Continuous integration', 'Deployment', 'Project management', 'Monitoring', 'Testing'] as const
const CATEGORY_CLASS = 'MarketplacePanel-module_KvMNRq_CategoryButton'

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    categories: ['代码质量', '持续集成', '部署', '项目管理', '监控', '测试'],
    search: (category: string): string => '在市场中搜索' + category + '操作',
    policies: [
      '根据存储库更改或计划选择运行预生成的时间，以管理操作使用量。',
      '每次推送到此分支时运行预生成',
      '检测到预生成配置有更改时运行预生成',
      '按计划运行预生成'
    ],
    prefix: '保存预生成配置时出错：',
    error: '保存预生成配置时出错：分支不能为空',
    discard: '有未保存的更改。是否放弃？'
  },
  {
    name: '繁体',
    bundle: zhTW,
    categories: ['程式碼品質', '持續整合', '部署', '專案管理', '監控', '測試'],
    search: (category: string): string => '在市集中搜尋' + category + '動作',
    policies: [
      '根據儲存庫變更或排程選擇執行預先建置的時間，以管理 GitHub 動作使用量。',
      '每次推送到此分支時執行預先建置',
      '偵測到預先建置設定有變更時執行預先建置',
      '依排程執行預先建置'
    ],
    prefix: '儲存預先建置設定時發生錯誤：',
    error: '儲存預先建置設定時發生錯誤：分支不能為空白',
    discard: '有未儲存的變更。要捨棄嗎？'
  }
])('工作流编辑器与预生成反馈（$name）', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined
  const text = (id: string): string => document.getElementById(id)!.textContent!

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
  })

  function start(html: string, path = PREBUILD_PATH): Translator {
    window.history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  it.each(CATEGORIES.map((source, index) => ({ source, index })))(
    '工作流侧栏市场类别与无障碍名称一致译出：$source',
    ({ source, index }) => {
      const aria = 'Search Marketplace for ' + source + ' Actions'
      const t = start(
        '<button id="category" type="button" class="' +
          CATEGORY_CLASS +
          '" aria-label="' +
          aria +
          '">' +
          source +
          '</button><pre id="category-code">' +
          source +
          '</pre><div class="markdown-body" id="category-body">' +
          source +
          '</div>',
        EDIT_PATH
      )
      expect(text('category')).toBe(locale.categories[index])
      expect(document.getElementById('category')!.getAttribute('aria-label')).toBe(locale.search(locale.categories[index]!))
      expect(text('category-code')).toBe(source)
      expect(text('category-body')).toBe(source)
      t.stop()
      expect(text('category')).toBe(source)
      expect(document.getElementById('category')!.getAttribute('aria-label')).toBe(aria)
    }
  )

  it('市场类别按钮动态改写、移出区域及停用时保留最新原文和按钮节点', async () => {
    const t = start(
      '<button id="dynamic-category" type="button" class="' +
        CATEGORY_CLASS +
        '" aria-label="Search Marketplace for Code quality Actions">Code quality</button>',
      EDIT_PATH
    )
    const button = document.getElementById('dynamic-category')!
    expect(text('dynamic-category')).toBe(locale.categories[0])
    button.textContent = 'Testing'
    button.setAttribute('aria-label', 'Search Marketplace for Testing Actions')
    await settle()
    expect(text('dynamic-category')).toBe(locale.categories[5])
    expect(button.getAttribute('aria-label')).toBe(locale.search(locale.categories[5]!))
    button.className = 'custom-button'
    await settle()
    expect(text('dynamic-category')).toBe('Testing')
    button.className = CATEGORY_CLASS
    await settle()
    expect(text('dynamic-category')).toBe(locale.categories[5])
    expect(document.getElementById('dynamic-category')).toBe(button)
    t.stop()
    expect(text('dynamic-category')).toBe('Testing')
    expect(button.getAttribute('aria-label')).toBe('Search Marketplace for Testing Actions')
  })

  it('类别同名的普通界面文字和用户自定义类别保持原文', () => {
    start(
      '<span id="outside-category">Testing</span><button id="custom-category" type="button" class="' +
        CATEGORY_CLASS +
        '">My custom category</button>',
      EDIT_PATH
    )
    expect(text('outside-category')).toBe('Testing')
    expect(text('custom-category')).toBe('My custom category')
  })

  it.each(POLICIES.map((source, index) => ({ source, index })))('预生成触发策略完整译出：$source', ({ source, index }) => {
    const t = start(
      '<p id="policy">' +
        source +
        '</p><code id="configuration">devcontainer.json</code><a class="branch-name" id="branch">' +
        source +
        '</a><input id="branch-input" value="' +
        source +
        '">'
    )
    expect(text('policy')).toBe(locale.policies[index])
    expect(text('configuration')).toBe('devcontainer.json')
    expect(text('branch')).toBe(source)
    expect((document.getElementById('branch-input') as HTMLInputElement).value).toBe(source)
    t.stop()
    expect(text('policy')).toBe(source)
  })

  it('新增错误横幅和逐段保存错误同时译出，停用后恢复最新错误', async () => {
    const t = start(
      '<div id="flash" role="alert">' +
        SAVE_ERROR +
        '</div><div id="split">' +
        SAVE_PREFIX +
        ' <strong id="reason">Branch can\'t be blank</strong></div>',
      PREBUILD_LIST_PATH
    )
    expect(text('flash')).toBe(locale.error)
    expect(text('split')).toBe(locale.error)
    expect(document.querySelector('#split strong')?.textContent).toContain('分支')
    const next = document.createElement('div')
    next.id = 'dynamic-error'
    next.textContent = SAVE_ERROR
    document.body.append(next)
    await settle()
    expect(text('dynamic-error')).toBe(locale.error)
    document.getElementById('flash')!.textContent = SAVE_ERROR
    await settle()
    expect(text('flash')).toBe(locale.error)
    t.stop()
    expect(text('flash')).toBe(SAVE_ERROR)
    expect(text('dynamic-error')).toBe(SAVE_ERROR)
    expect(text('split')).toBe(SAVE_ERROR)
  })

  it('现有放弃更改提示在编辑页面的正文与原生确认数据属性中均有词条，源代码不变', () => {
    const t = start(
      '<div role="dialog"><p id="discard">' +
        DISCARD +
        '</p><button id="cancel" data-confirm="' +
        DISCARD +
        '">Cancel changes</button></div><pre id="workflow">' +
        DISCARD +
        '</pre>',
      EDIT_PATH
    )
    expect(text('discard')).toBe(locale.discard)
    expect(document.getElementById('cancel')!.getAttribute('data-confirm')).toBe(locale.discard)
    expect(text('workflow')).toBe(DISCARD)
    t.stop()
    expect(text('discard')).toBe(DISCARD)
    expect(document.getElementById('cancel')!.getAttribute('data-confirm')).toBe(DISCARD)
  })

  it('用户正文和任意预生成失败原因不做推断翻译', () => {
    const unknown = 'There was a problem saving your prebuild configuration: Custom service responded 418'
    start(
      '<div class="markdown-body"><p id="body-policy">' +
        POLICIES[0] +
        '</p><p id="body-error">' +
        SAVE_ERROR +
        '</p></div><pre id="code-error">' +
        SAVE_ERROR +
        '</pre><p id="unknown-error">' +
        unknown +
        '</p>'
    )
    expect(text('body-policy')).toBe(POLICIES[0])
    expect(text('body-error')).toBe(SAVE_ERROR)
    expect(text('code-error')).toBe(SAVE_ERROR)
    expect(text('unknown-error')).toBe(unknown)
  })
})
