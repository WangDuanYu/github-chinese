import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const FIXED = [
  ['Red orange gradient background', '红橙渐变背景', '紅橙漸層背景'],
  ['Blue mint gradient background', '蓝色与薄荷绿渐变背景', '藍色與薄荷綠漸層背景'],
  ['Blue purple gradient background', '蓝紫渐变背景', '藍紫漸層背景'],
  ['Pink blue gradient background', '粉蓝渐变背景', '粉藍漸層背景'],
  ['Purple coral gradient background', '紫色与珊瑚色渐变背景', '紫色與珊瑚色漸層背景'],
  [
    'Selecting this will lock the discussion from comments, but still allow users to provide emoji reactions.',
    '选择此项将禁止评论此讨论，但仍允许用户添加表情反应。',
    '選取此項將禁止在此討論留言，但仍允許使用者加入表情反應。'
  ],
  ['Change to posted as admin', '更改为以管理员身份发布', '改為以管理員身分發布'],
  ['Change to original author', '更改为原作者', '改為原作者'],
  [
    'This will mark the discussion as posted as an admin and change the author to Admin.',
    '这会将此讨论标记为以管理员身份发布，并将作者显示为“管理员”。',
    '這會將此討論標示為以管理員身分發布，並將作者顯示為「管理員」。'
  ],
  [
    'This will reveal the original author of the discussion to all users.',
    '这会向所有用户显示此讨论的原作者。',
    '這會向所有使用者顯示此討論的原作者。'
  ],
  [
    'Repository admins will be able to see the original author, but all other users will see Admin.',
    '存储库管理员可以查看原作者，但其他所有用户只会看到“管理员”。',
    '儲存庫管理員可以查看原作者，但其他所有使用者只會看到「管理員」。'
  ],
  ['Do you wish to continue?', '是否继续？', '是否繼續？'],
  ['New label name...', '新标签名称...', '新標籤名稱...'],
  ['Optional description', '可选描述', '選填描述'],
  [
    'Hex colors should only contain numbers and letters from a-f.',
    '十六进制颜色只能包含数字和字母 a-f。',
    '十六進位色碼只能包含數字和字母 a-f。'
  ],
  ['Choose from default colors:', '从默认颜色中选择：', '從預設顏色中選擇：'],
  ['Get a new color', '获取新颜色', '取得新顏色'],
  ['Create new label', '创建新标签', '建立新標籤'],
  ['Low Quality', '低质量', '低品質'],
  ['This comment was marked as low quality.', '此评论已被标记为低质量。', '此留言已標示為低品質。'],
  ['This comment was marked as disruptive content.', '此评论已被标记为干扰性内容。', '此留言已標示為干擾性內容。']
] as const

describe.each([
  {
    name: '简体',
    bundle: zhCN,
    index: 1,
    date: '于 2026年12月2日 0:23。',
    count: '过去一天内在此存储库发起了 2 个讨论',
    label: '创建新标签“000”',
    conversion: '本讨论由议题 #26 于 2026年12月2日 0:23 转换而来。'
  },
  {
    name: '繁体',
    bundle: zhTW,
    index: 2,
    date: '於 2026年12月2日 上午 12:23。',
    count: '過去一天內在此儲存庫發起了 2 個討論',
    label: '建立新標籤「000」',
    conversion: '本討論由議題 #26 於 2026年12月2日 上午 12:23 轉換而來。'
  }
] as const)('讨论弹窗补遗（$name）', locale => {
  let translator: Translator | undefined
  const matcher = createMatcher(locale.bundle)

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.replaceChildren()
    history.replaceState({}, '', '/')
  })

  function start(): Translator {
    history.replaceState({}, '', '/octo-org/hello-world/discussions/27')
    translator = createTranslator({ matcher, host: window })
    translator.start()
    return translator
  }

  it('固定说明、背景按钮和标签表单无障碍名称译出，保留表单值及用户正文并能完整恢复', () => {
    const dialog = document.createElement('dialog')
    const targets = FIXED.map(([source]) => {
      const paragraph = document.createElement('p')
      paragraph.textContent = source
      dialog.append(paragraph)
      return paragraph
    })
    const background = document.createElement('button')
    background.setAttribute('aria-label', FIXED[0][0])
    const label = document.createElement('input')
    label.placeholder = 'New label name...'
    label.value = 'New label name...'
    const color = document.createElement('input')
    color.id = 'new-label-color'
    color.value = 'ab12cd'
    const colorLabel = document.createElement('label')
    colorLabel.htmlFor = color.id
    colorLabel.textContent = 'Color'
    const newColor = document.createElement('button')
    newColor.id = 'new-color-button'
    newColor.className = 'IssueLabel hx_IssueLabel btn-link js-new-label-color'
    newColor.setAttribute('aria-label', 'Get a new color')
    const colorTip = document.createElement('tool-tip')
    colorTip.setAttribute('for', newColor.id)
    colorTip.textContent = 'Get a new color'
    const description = document.createElement('input')
    description.placeholder = 'Optional description'
    const comment = document.createElement('div')
    comment.className = 'markdown-body'
    comment.textContent = FIXED[8][0]
    const author = document.createElement('a')
    author.className = 'author'
    author.textContent = 'Get a new color'
    const unrelatedColor = document.createElement('p')
    unrelatedColor.textContent = 'Color'
    const truncatedText = document.createElement('p')
    truncatedText.textContent = 'Colo'
    dialog.append(background, label, colorLabel, color, newColor, colorTip, description)
    document.body.append(dialog, comment, author, unrelatedColor, truncatedText)
    const original = document.body.innerHTML
    start()
    for (const [index, target] of targets.entries()) expect(target.textContent).toBe(FIXED[index]![locale.index])
    expect(background.getAttribute('aria-label')).toBe(FIXED[0][locale.index])
    expect(label.placeholder).toBe(FIXED[12][locale.index])
    expect(description.placeholder).toBe(FIXED[13][locale.index])
    expect(label.value).toBe('New label name...')
    expect(color.value).toBe('ab12cd')
    expect(colorLabel.textContent).toBe(locale.index === 1 ? '颜色' : '顏色')
    expect(newColor.getAttribute('aria-label')).toBe(FIXED[16][locale.index])
    expect(colorTip.textContent).toBe(FIXED[16][locale.index])
    expect(comment.textContent).toBe(FIXED[8][0])
    expect(author.textContent).toBe('Get a new color')
    expect(unrelatedColor.textContent).toBe('Color')
    expect(truncatedText.textContent).toBe('Colo')
    translator!.stop()
    expect(document.body.innerHTML).toBe(original)
  })

  it('迁移日期片段、动态讨论计数及新标签入口在后插入弹窗中译出并保留名称', () => {
    start()
    const dialog = document.createElement('dialog')
    dialog.innerHTML =
      '<p id=converted>on December 02, 2026 00:23.</p><p id=count>Started 2 discussions in this repository in the past day</p><button id=create>Create new label “000”</button>'
    document.body.append(dialog)
    translator!.flush()
    expect(document.getElementById('converted')?.textContent).toBe(locale.date)
    expect(document.getElementById('count')?.textContent).toBe(locale.count)
    expect(document.getElementById('create')?.textContent).toBe(locale.label)
    expect(matcher.translate('Create new label “”', ['discussions'])).toBe(locale.index === 1 ? '创建新标签“”' : '建立新標籤「」')
    const source = 'Started 1,250 discussions in this repository in the past week'
    expect(matcher.translate(source, ['common', 'repository', 'discussions'])).toContain('1,250')
    expect(matcher.translate('Create new label &quot;000&quot;', ['discussions'])).toBeUndefined()
    expect(matcher.translate('Create new labels "000"', ['discussions'])).toBeUndefined()
    expect(matcher.translate('on December 02, 2026 24:23.', ['discussions'])).toBeUndefined()
  })

  it.each([
    ['“', '”'],
    ['"', '"']
  ])('拆分标签入口 %s%s 保留空名称及后续输入的自定义名称', (open, close) => {
    const menu = document.createElement('details')
    menu.id = 'labels-select-menu'
    menu.className = 'label-select-menu'
    menu.innerHTML = `<details-menu class="select-menu-modal js-discussion-sidebar-menu"><div class="hx_rsm-content"><details class="js-new-label-modal"><summary class="select-menu-item d-block color-fg-muted js-add-label-button border-0" role="menuitem" hidden>Create new label ${open}<span class="js-new-label-name"></span>${close}</summary></details></div></details-menu>`
    document.body.append(menu)
    const summary = menu.querySelector('summary')!
    const name = menu.querySelector('.js-new-label-name')!
    const original = menu.innerHTML
    start()
    const translated = (value: string): string => (locale.index === 1 ? `创建新标签“${value}”` : `建立新標籤「${value}」`)
    expect(summary.textContent?.trim()).toBe(translated(''))
    for (const value of ['Bug', 'Low Quality', 'Get a new color', 'Create new label']) {
      name.textContent = value
      translator!.flush()
      expect(summary.textContent?.trim()).toBe(translated(value))
      expect(name.textContent).toBe(value)
      expect(menu.querySelector('.js-new-label-name')).toBe(name)
    }
    name.textContent = ''
    translator!.flush()
    translator!.stop()
    expect(menu.innerHTML).toBe(original)
  })

  it('转换提示围绕原议题链接重排句式，普通日期和用户正文不追加转换动作且能还原', () => {
    document.body.innerHTML =
      '<p class="text-small color-fg-muted mt-1" id="conversion">This discussion was converted from issue <a class="Link--inTextBlock" href="/setube/github-chinese/issues/26">#26</a> on December 02, 2026 00:23.</p><p id="date-only">on December 02, 2026 00:23.</p><div class="markdown-body">This discussion was converted from issue <a href="/setube/github-chinese/issues/26">#26</a> on December 02, 2026 00:23.</div>'
    const original = document.body.innerHTML
    const link = document.querySelector('#conversion a')!
    const body = document.querySelector('.markdown-body')!.innerHTML
    start()
    expect(document.querySelector('#conversion')?.textContent).toBe(locale.conversion)
    expect(document.querySelector('#conversion a')).toBe(link)
    expect(link.getAttribute('href')).toBe('/setube/github-chinese/issues/26')
    expect(link.textContent).toBe('#26')
    expect(document.querySelector('#date-only')?.textContent).toBe(locale.date)
    expect(document.querySelector('.markdown-body')?.innerHTML).toBe(body)
    translator!.stop()
    expect(document.body.innerHTML).toBe(original)
  })
})
