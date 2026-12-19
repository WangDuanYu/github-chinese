import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { $, settle } from '../core/helpers'

const RULESET_PATH = '/setube/fluffy-giggle/settings/rules/28740210'
const POLICY_PATH = '/setube/miniature-octo-fishstick/settings/actions/rules/22824'

function deleteControl(source: string, id = 'delete-label', telemetry = 'settings.actor_list.remove'): string {
  const buttonId = id === 'delete-label' ? 'delete' : id + '-button'
  return (
    '<div class="d-flex flex-items-center gap-2"><button id="' +
    buttonId +
    '" data-component="IconButton" type="button" ' +
    'data-telemetry-action="' +
    telemetry +
    '" aria-labelledby="' +
    id +
    '"><svg></svg></button>' +
    '<span class="prc-TooltipV2-Tooltip-tLeuB" data-direction="s" data-component="Tooltip" aria-hidden="true" id="' +
    id +
    '" popover="auto">' +
    source +
    '</span></div>'
  )
}

describe.each([
  { name: '简体', bundle: zhCN, deployKeys: '删除部署密钥', app: '删除 Sourcery AI', apps: '应用' },
  { name: '繁体', bundle: zhTW, deployKeys: '刪除部署金鑰', app: '刪除 Sourcery AI', apps: '應用程式' }
])('规则集与操作策略的原生参与者文案（$name）', locale => {
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(html: string, path = RULESET_PATH): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle), translateTime: false })
    translator.start()
    return translator
  }

  it('部署密钥的原生删除提示翻译，保留按钮、提示关联与遥测行为', () => {
    const t = start(deleteControl('Delete Deploy keys'))
    const button = $('#delete')
    const label = $('#delete-label')
    let clicks = 0
    button.addEventListener('click', () => clicks++)
    expect(label.textContent).toBe(locale.deployKeys)
    expect(button.getAttribute('aria-labelledby')).toBe('delete-label')
    expect(button.getAttribute('data-telemetry-action')).toBe('settings.actor_list.remove')
    expect(label.getAttribute('popover')).toBe('auto')
    expect(label.getAttribute('data-direction')).toBe('s')
    ;(button as HTMLButtonElement).click()
    expect(clicks).toBe(1)
    expect($('#delete')).toBe(button)
    expect($('#delete-label')).toBe(label)
    t.stop()
    expect(label.textContent).toBe('Delete Deploy keys')
  })

  it('操作策略中 Sourcery AI 的提示晚插入和文本回写后继续翻译，应用名保持原样', async () => {
    const t = start('<span id="app-name" class="wb-break-word">Sourcery AI</span><div id="controls"></div>', POLICY_PATH)
    $('#controls').innerHTML = deleteControl('Delete Sourcery AI')
    await settle()
    const label = $('#delete-label')
    const text = label.firstChild!
    expect(label.textContent).toBe(locale.app)
    expect($('#app-name').textContent).toBe('Sourcery AI')
    text.textContent = 'Delete Sourcery AI'
    await settle()
    expect(label.textContent).toBe(locale.app)
    expect(label.firstChild).toBe(text)
    expect($('#delete').getAttribute('aria-labelledby')).toBe('delete-label')
    t.stop()
    expect(label.textContent).toBe('Delete Sourcery AI')
    expect($('#app-name').textContent).toBe('Sourcery AI')
  })

  it('添加参与者选择面板中的复数 Apps 分类翻译，保留应用标签、所有者和选项状态', () => {
    const t = start(
      '<ul role="listbox" data-component="ActionList"><li id="option" role="option" aria-selected="false" data-component="ActionList.Item" data-id="codecov">' +
        '<div class="prc-ActionList-ItemDescriptionWrap-TNR6R"><span id="app-name" data-component="ActionList.Item.Label">Codecov</span>' +
        '<span id="description" data-component="ActionList.Description">Apps • codecov</span></div></li></ul>'
    )
    const description = $('#description')
    expect(description.textContent).toBe(locale.apps + ' • codecov')
    expect($('#app-name').textContent).toBe('Codecov')
    expect($('#option').getAttribute('data-id')).toBe('codecov')
    expect($('#option').getAttribute('aria-selected')).toBe('false')
    t.stop()
    expect(description.textContent).toBe('Apps • codecov')
  })

  it.each([RULESET_PATH, POLICY_PATH])('原生参与者删除提示支持动态名称和内置译名：%s', path => {
    const verb = locale.name === '简体' ? '删除 ' : '刪除 '
    const t = start(deleteControl('Delete Dependabot'), path)
    const label = $('#delete-label')
    expect(label.textContent).toBe(verb + 'Dependabot')
    for (const name of ['Copilot cloud agent', 'Copilot CLI', 'Unknown App', 'A custom team']) {
      label.firstChild!.textContent = 'Delete ' + name
      t.flush()
      expect(label.textContent).toBe(
        name === 'Copilot cloud agent' ? verb + (locale.name === '简体' ? 'Copilot 云端智能体' : 'Copilot 雲端代理') : verb + name
      )
    }
    $('#delete').setAttribute('aria-labelledby', 'other-label')
    t.flush()
    expect(label.textContent).toBe('Delete A custom team')
    $('#delete').setAttribute('aria-labelledby', 'delete-label')
    t.flush()
    expect(label.textContent).toBe(verb + 'A custom team')
    t.stop()
    expect(label.textContent).toBe('Delete A custom team')
  })

  it('已选参与者的分类说明晚插入并改变所有者时继续翻译，应用名与动态所有者保持原文', async () => {
    const t = start('<div id="actors"></div>')
    $('#actors').innerHTML =
      '<div class="ml-2 d-flex flex-items-center gap-2"><span id="app-name" class="wb-break-word">Codecov</span>' +
      '<span id="description" class="f6 fgColor-muted">Apps • codecov</span></div>'
    await settle()
    const description = $('#description')
    const text = description.firstChild!
    expect(description.textContent).toBe(locale.apps + ' • codecov')
    text.textContent = 'Apps • Write'
    await settle()
    expect(description.textContent).toBe(locale.apps + ' • Write')
    expect(description.firstChild).toBe(text)
    expect($('#app-name').textContent).toBe('Codecov')
    t.stop()
    expect(description.textContent).toBe('Apps • Write')
    expect($('#app-name').textContent).toBe('Codecov')
  })

  it('同文出现在用户正文、代码或输入中保持原文，其他删除提示不会被泛化处理', () => {
    start(
      '<div class="markdown-body" id="body">Apps • codecov' +
        deleteControl('Delete Deploy keys', 'user-delete-label') +
        '</div>' +
        '<pre id="code">Apps • codecov</pre><input id="input" value="Delete Sourcery AI">' +
        '<span id="plain">Delete Sourcery AI</span>' +
        deleteControl('Delete Sourcery AI', 'other-delete-label', 'settings.other.remove') +
        deleteControl('Delete Unknown App', 'unknown-delete-label')
    )
    expect($('#body').firstChild!.textContent).toBe('Apps • codecov')
    expect($('#user-delete-label').textContent).toBe('Delete Deploy keys')
    expect($('#code').textContent).toBe('Apps • codecov')
    expect(($('#input') as HTMLInputElement).value).toBe('Delete Sourcery AI')
    expect($('#plain').textContent).toBe('Delete Sourcery AI')
    expect($('#other-delete-label').textContent).toBe('Delete Sourcery AI')
    expect($('#unknown-delete-label').textContent).toBe((locale.name === '简体' ? '删除 ' : '刪除 ') + 'Unknown App')
  })
})
