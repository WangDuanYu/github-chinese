import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'

const pages = [
  {
    path: '/git-guides',
    source: 'Everything you need to know about Git, from getting started to advanced commands and workflows.',
    cn: '这里介绍 Git 的基础知识、高级命令和工作流，帮助你全面了解 Git。'
  },
  {
    path: '/git-guides/install-git',
    source:
      'Git can be installed on the most common operating systems like Windows, Mac, and Linux. In fact, Git comes installed by default on most Mac and Linux machines!',
    cn: 'Git 可以安装在 Windows、Mac 和 Linux 等常见操作系统上。事实上，大多数 Mac 和 Linux 计算机默认已安装 Git！'
  },
  {
    path: '/git-guides/git-init',
    source: 'git init turns any directory into a Git repository.',
    cn: 'git init 可以将任意目录初始化为 Git 仓库。'
  },
  {
    path: '/git-guides/git-clone',
    source: 'The git clone command is used to create a copy of a specific repository or branch within a repository.',
    cn: 'git clone 命令用于复制指定仓库，或仓库中的特定分支。'
  },
  {
    path: '/git-guides/git-add',
    source: 'The git add command adds new or changed files in your working directory to the Git staging area.',
    cn: 'git add 命令会将工作目录中的新文件或已更改文件添加到 Git 暂存区。'
  },
  {
    path: '/git-guides/git-commit',
    source: 'Commits are the building blocks of "save points" within Git\u0027s version control.',
    cn: '提交是 Git 版本控制中“保存点”的基本组成部分。'
  },
  {
    path: '/git-guides/git-remote',
    source: 'git remote manages the set of remotes that you are tracking with your local repository.',
    cn: 'git remote 用于管理本地仓库所跟踪的远程仓库。'
  },
  {
    path: '/git-guides/git-status',
    source: 'git status shows the current state of your Git working directory and staging area.',
    cn: 'git status 会显示 Git 工作目录和暂存区的当前状态。'
  },
  {
    path: '/git-guides/git-pull',
    source: 'git pull is the most common way to update your repository.',
    cn: 'git pull 是更新仓库最常见的方式。'
  },
  {
    path: '/git-guides/git-push',
    source: 'git push uploads all local branch commits to the corresponding remote branch.',
    cn: 'git push 会将本地分支的所有提交上传到对应的远程分支。'
  }
] as const

let translator: Translator | undefined
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
  history.replaceState(null, '', '/')
})

describe.each([
  { name: '简体中文', bundle: zhCN, variant: 'cn' },
  { name: '繁體中文', bundle: zhTW, variant: 'tw' }
] as const)('$name Git 指南系列', locale => {
  it('覆盖指南首页和九个命令或安装页面，并将词条限制在 Git 指南路径', () => {
    for (const page of pages) {
      history.replaceState(null, '', page.path)
      const command = page.path.split('/')[2]?.replace('-', ' ')
      document.title = command ? 'Git Guides - ' + command + ' · GitHub' : 'Git · GitHub'
      document.body.innerHTML =
        '<main class="font-mktg"><div class="markdown-body git-guide" data-hpc><p id="inside">' +
        page.source +
        '</p><pre><code id="command">' +
        page.source +
        '</code></pre></div></main>' +
        '<div class="markdown-body" id="outside">' +
        page.source +
        '</div>'
      translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
      translator.start()
      const translated = document.querySelector('#inside')?.textContent ?? ''
      if (locale.variant === 'cn') expect(translated, page.path).toBe(page.cn)
      else {
        expect(translated, page.path).not.toBe(page.source)
        expect(translated, page.path).toMatch(/[㐀-鿿]/)
      }
      expect(document.querySelector('#outside')?.textContent, page.path).toBe(page.source)
      expect(document.querySelector('#command')?.textContent, page.path).toBe(page.source)
      expect(document.title, page.path).toBe(
        'Git 指南' +
          (command ? ' - ' + (command === 'install git' ? (locale.variant === 'cn' ? '安装 Git' : '安裝 Git') : command) : '') +
          ' · GitHub'
      )
      translator.stop()
      translator = undefined
      document.body.innerHTML = ''
    }
    expect(pages).toHaveLength(10)
  })

  it('翻译命令与链接之间的说明，保留行内命令和链接目标', () => {
    history.replaceState(null, '', '/git-guides/git-init')
    document.body.innerHTML = `<main class="font-mktg"><div class="markdown-body git-guide" data-hpc>
      <p>You can see all of the options with <code>git init</code> in <a href="https://git-scm.com/docs/git-init">git-scm's documentation</a>.</p>
    </div></main>`
    const command = document.querySelector('code')
    const link = document.querySelector('a')
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()

    expect(document.querySelector('p')?.textContent).toBe(
      locale.variant === 'cn'
        ? '若要查看 git init 的所有选项，请参阅 git-scm 文档。'
        : '若要查看 git init 的所有選項，請參閱 git-scm 文件。'
    )
    expect(document.querySelector('code')).toBe(command)
    expect(command?.textContent).toBe('git init')
    expect(document.querySelector('a')).toBe(link)
    expect(link?.getAttribute('href')).toBe('https://git-scm.com/docs/git-init')
  })

  it('只在 Git 指南页翻译顶部菜单和页面末尾的 Skills 链接', () => {
    history.replaceState(null, '', '/git-guides/git-init')
    document.body.innerHTML = [
      '<main class="font-mktg">',
      '<div class="sub-nav-mktg"><a class="sub-nav-title-link" href="/git-guides">Git Guides</a>',
      '<div id="sub-nav-dropdown" class="sub-nav-mktg-links">',
      '<a class="sub-nav-mktg-link" href="/git-guides/git-init">Init</a>',
      '<a class="sub-nav-mktg-link" href="/git-guides/git-clone">Clone</a>',
      '<a class="sub-nav-mktg-link" href="/git-guides/git-remote">Remote</a>',
      '<a class="sub-nav-mktg-link" href="/git-guides/git-pull">Pull</a>',
      '<a class="sub-nav-mktg-link" href="/git-guides/git-push">Push</a>',
      '</div></div>',
      '<div class="markdown-body git-guide" data-hpc><p>Git guide content.</p></div>',
      '<footer><a id="skills" href="https://skills.github.com/">Learn more on Skills</a></footer>',
      '</main><a id="outside">Learn more on Skills</a>'
    ].join('')
    const links = [...document.querySelectorAll('main a')].map(link => link.getAttribute('href'))
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()

    const labels = [...document.querySelectorAll('.sub-nav-mktg a')].map(link => link.textContent)
    expect(labels).toEqual(
      locale.variant === 'cn'
        ? ['Git 指南', '初始化', '克隆', '远程仓库', '拉取', '推送']
        : ['Git 指南', '初始化', '複製', '遠端儲存庫', '拉取', '推送']
    )
    expect(document.querySelector('#skills')?.textContent).toBe(
      locale.variant === 'cn' ? '在 Skills 上了解更多' : '在 Skills 上進一步了解'
    )
    expect(document.querySelector('#outside')?.textContent).toBe('Learn more on Skills')
    expect([...document.querySelectorAll('main a')].map(link => link.getAttribute('href'))).toEqual(links)
  })
})
