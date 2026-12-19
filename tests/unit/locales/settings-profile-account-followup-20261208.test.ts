import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const PRIVATE_NOTICE = 'Visitors will now see your public and anonymized private contributions. Your profile is now private.'
const INVALID_USERNAME =
  "Username can't be blank, is too long (maximum is 39 characters), and may only contain alphanumeric characters or single hyphens, and cannot begin or end with a hyphen"

describe.each([
  { name: '简体', bundle: zhCN, traditional: false },
  { name: '繁体', bundle: zhTW, traditional: true }
])('个人资料和账号设置补报（$name）', ({ bundle, traditional }) => {
  const originalUrl = location.href
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
    history.replaceState({}, '', originalUrl)
  })

  function start(path: string, html: string): Translator {
    history.replaceState({}, '', path)
    document.body.innerHTML = html
    translator = createTranslator({ matcher: createMatcher(bundle), host: window })
    translator.start()
    return translator
  }

  it('动态保存提示支持合并消息和节点复用，正文不随提示翻译', () => {
    const t = start(
      '/settings/profile',
      '<div id="js-flash-container"><div class="flash"><div id="notice" class="js-flash-alert" role="alert"></div></div></div>' +
        '<article class="markdown-body" id="bio">' +
        PRIVATE_NOTICE +
        '</article>'
    )
    const notice = document.getElementById('notice')!
    notice.textContent = PRIVATE_NOTICE
    t.flush()
    expect(notice.textContent).toBe(
      traditional
        ? '訪客現在會看到你的公開貢獻和匿名化的私人貢獻。你的個人檔案現已設為私人。'
        : '访客现在会看到你的公开贡献和匿名化的私密贡献。你的个人资料现已设为私密。'
    )
    const text = notice.firstChild!
    text.textContent = 'Your profile is now public.'
    t.flush()
    expect(notice.textContent).toBe(traditional ? '你的個人檔案現已設為公開。' : '你的个人资料现已设为公开。')
    text.textContent = 'Your profile is now private.'
    t.flush()
    expect(notice.textContent).toBe(traditional ? '你的個人檔案現已設為私人。' : '你的个人资料现已设为私密。')
    expect(document.getElementById('bio')!.textContent).toBe(PRIVATE_NOTICE)
    t.stop()
    expect(notice.textContent).toBe('Your profile is now private.')
  })

  it('晚插入的邀请弹窗跨用户名节点翻译，保留账号和邀请链接', () => {
    const t = start('/settings/admin', '<div id="portal"></div>')
    document.getElementById('portal')!.innerHTML =
      '<dialog open><h1 class="Overlay-title">Share invitation link</h1>' +
      '<p id="hint" class="tmp-mb-3">This link will only work for <strong id="successor">@setube</strong>.</p>' +
      '<input id="invitation" readonly value="https://github.com/account/successor/invite/example"></dialog>'
    t.flush()
    const hint = document.getElementById('hint')!
    const successor = document.getElementById('successor')!
    expect(document.querySelector('.Overlay-title')!.textContent).toBe(traditional ? '分享邀請連結' : '分享邀请链接')
    expect(hint.textContent).toBe(traditional ? '此連結僅適用於 @setube。' : '此链接仅对 @setube 有效。')
    expect(successor.textContent).toBe('@setube')
    successor.textContent = '@octocat'
    t.flush()
    expect(hint.textContent).toBe(traditional ? '此連結僅適用於 @octocat。' : '此链接仅对 @octocat 有效。')
    expect((document.getElementById('invitation') as HTMLInputElement).value).toBe('https://github.com/account/successor/invite/example')
    t.stop()
    expect(hint.textContent).toBe('This link will only work for @octocat.')
  })

  it('用户名校验区域动态切换错误，不修改正在输入的用户名', () => {
    const t = start(
      '/settings/admin',
      '<primer-text-field><auto-check><input id="login" name="login" value="octocat"></auto-check>' +
        '<div id="error" class="FormControl-inlineValidation" role="alert"></div></primer-text-field>'
    )
    const error = document.getElementById('error')!
    for (const [source, expected] of [
      [
        INVALID_USERNAME,
        traditional
          ? '使用者名稱不得為空白，長度不得超過 39 個字元，且只能包含英數字元或單一連字號，不能以連字號開頭或結尾'
          : '用户名不能为空，长度不能超过 39 个字符，且只能包含字母数字字符或单个连字符，不能以连字符开头或结尾'
      ],
      ['Username must be different.', traditional ? '新使用者名稱必須與目前的使用者名稱不同。' : '新用户名必须与当前用户名不同。'],
      ['Username is not available', traditional ? '使用者名稱無法使用' : '用户名不可用']
    ]) {
      error.textContent = source!
      t.flush()
      expect(error.textContent).toBe(expected)
      expect((document.getElementById('login') as HTMLInputElement).value).toBe('octocat')
    }
    t.stop()
    expect(error.textContent).toBe('Username is not available')
  })
})
