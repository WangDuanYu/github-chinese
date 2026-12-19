import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const locales = [
  {
    language: 'zh-CN',
    entries: zhCN,
    budget: '设置预算以控制最高支出。',
    overage: '启用后，超出包含使用量的云端沙盒使用量将会收费。',
    report: '举报空间内容',
    reportTitle: '向 GitHub 支持举报空间',
    copied: '链接已复制',
    chars: '个字符',
    spaces: 'GitHub Copilot 空间',
    subscribe: '订阅',
    plan: 'GitHub Copilot 专业版',
    checkout: 'GitHub Copilot 专业版结账',
    tool: '/repos/octocat/hello-world 及另外 1 个工具调用的结果',
    tools: '/repos/octocat/hello-world 及另外 12 个工具调用的结果',
    gathering: '正在收集所需信息',
    data: '正在获取数据...',
    wrap: '自动换行',
    unwrap: '取消自动换行',
    copy: '复制代码',
    preview: '正在准备预览...',
    download: '下载文件',
    unwatch: '正在后台取消关注你的存储库。这可能需要一段时间，请稍后回来查看更改。',
    trending: '热门',
    developers: '热门开发人员'
  },
  {
    language: 'zh-TW',
    entries: zhTW,
    budget: '設定預算以限制最高支出。',
    overage: '啟用後，雲端沙箱超出內含用量的部分將會收費。',
    report: '檢舉空間內容',
    reportTitle: '向 GitHub 支援檢舉空間',
    copied: '已複製連結',
    chars: '個字元',
    spaces: 'GitHub Copilot 空間',
    subscribe: '訂閱',
    plan: 'GitHub Copilot 專業版',
    checkout: 'GitHub Copilot 專業版結帳',
    tool: '/repos/octocat/hello-world 及另外 1 個工具呼叫的結果',
    tools: '/repos/octocat/hello-world 及另外 12 個工具呼叫的結果',
    gathering: '正在收集所需資訊',
    data: '正在取得資料...',
    wrap: '自動換行',
    unwrap: '取消自動換行',
    copy: '複製程式碼',
    preview: '正在準備預覽...',
    download: '下載檔案',
    unwatch: '正在背景取消關注你的儲存庫。這可能需要一些時間，請稍後回來查看變更。',
    trending: '熱門',
    developers: '熱門開發人員'
  }
] as const

let translator: Translator | undefined

function start(locale: (typeof locales)[number], path: string, html: string, title = 'GitHub'): void {
  history.replaceState({}, '', path)
  document.title = title
  document.body.innerHTML = html
  translator = createTranslator({ matcher: createMatcher(locale.entries), host: window })
  translator.start()
}

afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
  history.replaceState({}, '', '/')
})

describe.each(locales)('$language Copilot 补充反馈与热门用语', locale => {
  it('空间新增来源弹窗与来源计数翻译', () => {
    start(
      locale,
      '/copilot/spaces/1962257451/1',
      '<button id="add">Add via GitHub URL</button>' +
        '<p id="help">Paste the URLs of the GitHub content you want to add. You can include issues and pull requests.</p>' +
        '<button id="another">Add another</button><button id="remove">Remove url</button>' +
        '<p id="repo">Select a repository to add to this space.</p><span id="count">2 sources</span>'
    )
    expect(document.querySelector('#add')?.textContent).toContain(
      locale.language === 'zh-CN' ? '通过 GitHub URL 添加' : '透過 GitHub URL 新增'
    )
    expect(document.querySelector('#help')?.textContent).toContain(
      locale.language === 'zh-CN' ? '粘贴要添加的 GitHub 内容 URL' : '貼上要新增的 GitHub 內容 URL'
    )
    expect(document.querySelector('#another')?.textContent).toBe(locale.language === 'zh-CN' ? '再添加一个' : '再新增一個')
    expect(document.querySelector('#remove')?.textContent).toBe(locale.language === 'zh-CN' ? '移除 URL' : '移除 URL')
    expect(document.querySelector('#repo')?.textContent).toBe(
      locale.language === 'zh-CN' ? '选择要添加到此空间的存储库。' : '選取要新增至此空間的儲存庫。'
    )
    expect(document.querySelector('#count')?.textContent).toBe(locale.language === 'zh-CN' ? '2 个来源' : '2 個來源')
  })

  it('URL 弹窗中的跨 span 提示按整句翻译，异步加载后保留节点并能还原', async () => {
    const source = 'Paste the URLs of the GitHub content you want to add. You can include issues and pull requests.'
    const split = 'Paste the URLs of the GitHub content <span>you want to add. You can include issues and pull requests.</span>'
    start(
      locale,
      '/copilot/spaces/1962257451/1',
      `<div class="markdown-body" id="user-content"><div role="dialog"><div data-component="Dialog.Body"><p>${split}</p><button data-telemetry-action="copilot.url_dialog.add_another">Add another</button></div></div></div><div role="dialog" id="unrelated"><div data-component="Dialog.Body"><p>${split}</p></div></div>`
    )
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    dialog.innerHTML = `<div data-component="Dialog.Body"><p id="help">${split}</p><input value="https://github.com/setube/ogame-vue-ts/issues/61"><button data-telemetry-action="copilot.url_dialog.add_another">Add another</button></div>`
    const help = dialog.querySelector('p')!
    const tail = help.querySelector('span')!
    document.body.append(dialog)
    await settle()
    expect(help.textContent).toBe(
      locale.language === 'zh-CN'
        ? '粘贴要添加的 GitHub 内容 URL。你可以包含议题和拉取请求。'
        : '貼上要新增的 GitHub 內容 URL。你可以包含議題和拉取請求。'
    )
    expect(help.querySelector('span')).toBe(tail)
    expect(dialog.querySelector('input')?.value).toBe('https://github.com/setube/ogame-vue-ts/issues/61')
    expect(document.querySelector('#user-content p')?.textContent).toBe(source)
    expect(document.querySelector('#unrelated p')?.textContent).toBe(source)
    translator!.stop()
    expect(help.innerHTML).toBe(split)
    expect(help.querySelector('span')).toBe(tail)
  })

  it('总使用率的文字和无障碍提示支持动态整数及小数，保留数值和用户内容', async () => {
    const source = 'Total percent used: 2%'
    start(
      locale,
      '/copilot/spaces/1962257451/1',
      `<span role="progressbar" aria-label="${source}" aria-valuenow="2" aria-valuemin="0" aria-valuemax="100" id="usage"></span><span id="usage-text">${source}</span><div class="markdown-body" id="body">${source}</div><pre id="code">${source}</pre>`
    )
    const usage = document.getElementById('usage')!
    const usageText = document.getElementById('usage-text')!
    const prefix = locale.language === 'zh-CN' ? '总使用率：' : '總使用率：'
    expect(usage.getAttribute('aria-label')).toBe(`${prefix}2%`)
    expect(usageText.textContent).toBe(`${prefix}2%`)
    for (const value of ['0', '2.5', '100']) {
      usage.setAttribute('aria-label', `Total percent used: ${value}%`)
      usage.setAttribute('aria-valuenow', value)
      usageText.textContent = `Total percent used: ${value}%`
      await settle()
      expect(usage.getAttribute('aria-label')).toBe(`${prefix}${value}%`)
      expect(usage.getAttribute('aria-valuenow')).toBe(value)
      expect(usageText.textContent).toBe(`${prefix}${value}%`)
    }
    expect(document.getElementById('body')?.textContent).toBe(source)
    expect(document.getElementById('code')?.textContent).toBe(source)
    const matcher = createMatcher(locale.entries)
    expect(matcher.translate(source, ['common', 'repository'])).toBeUndefined()
    translator!.stop()
    expect(usage.getAttribute('aria-label')).toBe('Total percent used: 100%')
    expect(usageText.textContent).toBe('Total percent used: 100%')
  })

  it('空间列表管理新空间名称翻译', () => {
    start(locale, '/copilot/spaces', '<button id="manage">Manage New Space 1</button>')
    expect(document.querySelector('#manage')?.textContent).toBe(locale.language === 'zh-CN' ? '管理新建空间 1' : '管理新增空間 1')
  })

  it('空间列表管理名称拆分节点仍可翻译', () => {
    start(locale, '/copilot/spaces', '<button id="manage"><span>Manage </span><span>New Space 1</span></button>')
    expect(document.querySelector('#manage')?.textContent).toBe(locale.language === 'zh-CN' ? '管理 新建空间 1' : '管理 新增空間 1')
  })

  it('沙盒超额说明与预算链接分开翻译，保留链接并可恢复', () => {
    const source = 'When enabled, you will be charged for Cloud Sandbox usage that exceeds your included usage.'
    start(
      locale,
      '/settings/copilot/features',
      '<div class="color-fg-muted">  ' +
        source +
        '\n<a id="budget" href="/settings/billing/budgets" class="Link--inTextBlock Link">Set a budget to control your maximum spend.</a>\n</div>'
    )
    expect(document.querySelector('div')?.textContent).toContain(locale.overage)
    expect(document.querySelector('#budget')?.textContent).toBe(locale.budget)
    expect(document.querySelector('#budget')?.getAttribute('href')).toBe('/settings/billing/budgets')
    translator!.stop()
    expect(document.querySelector('div')?.textContent).toContain(source)
    expect(document.querySelector('#budget')?.textContent).toBe('Set a budget to control your maximum spend.')
  })

  it('空间的举报弹窗、管理与字符计数可动态翻译并恢复', async () => {
    start(
      locale,
      '/copilot/spaces/123/1',
      '<button id="manage"><span>Manage </span><span>2</span></button>' +
        '<span id="report" data-component="Tooltip">Report space content</span>' +
        '<div class="markdown-body"><p id="user-content">Report space content</p></div>'
    )
    expect(document.querySelector('#manage')?.textContent).toContain('管理')
    expect(document.querySelector('#report')?.textContent).toBe(locale.report)
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    dialog.innerHTML =
      '<h1 data-component="Dialog.Title">Report Space to GitHub Support</h1>' +
      '<span id="link" role="status">Link copied</span><span>30 </span><span id="chars">characters</span>' +
      '<span id="count" data-component="FormControl.Caption">0 / 4,000 characters</span>'
    document.body.append(dialog)
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(dialog.querySelector('h1')?.textContent).toBe(locale.reportTitle)
    expect(document.querySelector('#link')?.textContent).toBe(locale.copied)
    expect(document.querySelector('#chars')?.textContent).toBe(locale.chars)
    expect(document.querySelector('#count')?.textContent).toBe('0 / 4,000 ' + locale.chars)
    expect(document.querySelector('#user-content')?.textContent).toBe('Report space content')
    translator!.stop()
    expect(dialog.querySelector('h1')?.textContent).toBe('Report Space to GitHub Support')
    expect(document.querySelector('#chars')?.textContent).toBe('characters')
    expect(document.querySelector('#count')?.textContent).toBe('0 / 4,000 characters')
  })

  it('空间标题经 React 更新后仍翻译固定产品名，保留用户空间名', async () => {
    start(locale, '/copilot/spaces/123/1', '<main></main>', 'My Space · Spaces · GitHub Copilot')
    expect(document.title).toBe('My Space · ' + (locale.language === 'zh-CN' ? '空间' : '空間') + ' · GitHub Copilot')
    document.title = 'My Space · GitHub Copilot Spaces'
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(document.title).toBe('My Space · ' + locale.spaces)
    translator!.stop()
    expect(document.title).toBe('My Space · GitHub Copilot Spaces')
  })

  it('专业版结账页的拆分标题和浏览器标题均翻译', () => {
    start(
      locale,
      '/github-copilot/pro/signup',
      '<h1>\n Subscribe to <span style="white-space: nowrap;">GitHub Copilot Pro</span>\n</h1>',
      'GitHub Copilot Pro Checkout'
    )
    expect(document.querySelector('h1')?.textContent).toContain(locale.subscribe)
    expect(document.querySelector('h1')?.textContent).toContain(locale.plan)
    expect(document.title).toBe(locale.checkout)
    translator!.stop()
    expect(document.title).toBe('GitHub Copilot Pro Checkout')
  })

  it('工具状态和代码操作翻译，API 路径、Markdown 内容及代码原样保留', () => {
    start(
      locale,
      '/copilot/c/00000000-0000-4000-8000-000000000001',
      '<button data-telemetry-action="copilot.tool_group.toggle"><span id="tool">Results of /repos/octocat/hello-world and 1 other tool call</span></button>' +
        '<span id="data">Getting data...</span><span id="gather">Gathering what I need....</span>' +
        '<div class="toolbar"><button id="wrap">Wrap</button><button id="unwrap">Unwrap</button><button id="copy">Copy code</button></div>' +
        '<span id="preview">Preparing your preview...</span><a id="download" download="sample.md" href="blob:sample">Download file</a>' +
        '<pre id="code"><code>Wrap\nCopy code\nResults of /repos/octocat/hello-world and 1 other tool call</code></pre>' +
        '<div class="markdown-body"><p id="answer">Getting data...</p></div>'
    )
    expect(document.querySelector('#tool')?.textContent).toBe(locale.tool)
    expect(document.querySelector('#data')?.textContent).toBe(locale.data)
    expect(document.querySelector('#gather')?.textContent).toBe(locale.gathering + '....')
    expect(document.querySelector('#wrap')?.textContent).toBe(locale.wrap)
    expect(document.querySelector('#unwrap')?.textContent).toBe(locale.unwrap)
    expect(document.querySelector('#copy')?.textContent).toBe(locale.copy)
    expect(document.querySelector('#preview')?.textContent).toBe(locale.preview)
    expect(document.querySelector('#download')?.textContent).toBe(locale.download)
    expect(document.querySelector('#download')?.getAttribute('href')).toBe('blob:sample')
    expect(document.querySelector('#code')?.textContent).toBe(
      'Wrap\nCopy code\nResults of /repos/octocat/hello-world and 1 other tool call'
    )
    expect(document.querySelector('#answer')?.textContent).toBe('Getting data...')
  })

  it('新工具结果和省略号规则只整段匹配，保留路径和数量', () => {
    const matcher = createMatcher(locale.entries)
    expect(matcher.translate('Results of /repos/octocat/hello-world and 12 other tool calls', ['common', 'copilot'])).toBe(locale.tools)
    expect(matcher.translate('Gathering what I need...', ['common', 'copilot'])).toBe(locale.gathering + '...')
    for (const text of [
      'Results of /repos/octocat/hello-world and several other tool calls',
      'Results of /repos/octocat/hello-world and 1 other tool call extra',
      'Gathering what I need.',
      'Gathering what I need.....',
      '0 / 4,000 characters more',
      'zero / 4,000 characters',
      'prefix Gathering what I need....'
    ]) {
      expect(matcher.translate(text, ['common', 'copilot']), text).toBeUndefined()
    }
  })

  it('任务自动生成的计划内容保持原文', () => {
    const steps = [
      'Inspect current checkout and recent commits',
      'Verify commit-message workflow implementation',
      'Report Agent Merge outcome',
      'Confirm published merge commit and clean worktree',
      'Finalize merge commit with resolved checksums',
      'Review merged changes before committing',
      'Run pipeline configuration tests',
      'Verify conflict resolution and merge state',
      'Compare dependency versions on both merge sides'
    ]
    start(
      locale,
      '/octocat/hello-world/tasks/00000000-0000-4000-8000-000000000001',
      '<ol>' + steps.map(s => '<li>' + s + '</li>').join('') + '</ol>'
    )
    const expected =
      locale.language === 'zh-CN'
        ? [
            '检查当前检出内容和最近的提交',
            '验证提交消息工作流实现',
            '报告智能体合并结果',
            '确认已发布的合并提交和干净的工作树',
            '使用已解决的校验和完成合并提交',
            '提交前审查已合并的更改',
            '运行流水线配置测试',
            '验证冲突解决情况和合并状态',
            '比较合并两侧的依赖版本'
          ]
        : [
            '檢查目前簽出的內容和最近的提交',
            '驗證提交訊息工作流程實作',
            '回報智能體合併結果',
            '確認已發佈的合併提交和乾淨的工作樹',
            '使用已解決的校驗和完成合併提交',
            '提交前審查已合併的變更',
            '執行管線設定測試',
            '驗證衝突解決情況和合併狀態',
            '比較合併兩側的相依版本'
          ]
    expect([...document.querySelectorAll('li')].map(e => e.textContent)).toEqual(expected)
  })

  it('后台取消关注提示翻译，评论中的同一句保留', () => {
    const text =
      "We're unwatching your repositories in the background. This could take a while, so please check back later to see your changes."
    start(locale, '/watching', '<div class="flash" role="status">' + text + '</div><div class="markdown-body">' + text + '</div>')
    expect(document.querySelector('.flash')?.textContent).toBe(locale.unwatch)
    expect(document.querySelector('.markdown-body')?.textContent).toBe(text)
  })

  it('Trending 栏目和开发人员榜使用热门，指标的 trend 保留原义', () => {
    start(locale, '/trending/developers', '<h1>Trending</h1><nav>Trending developers</nav>')
    expect(document.querySelector('h1')?.textContent).toBe(locale.trending)
    expect(document.querySelector('nav')?.textContent).toBe(locale.developers)
    const matcher = createMatcher(locale.entries)
    expect(
      matcher.translate('Weekly trend for median time taken between opening and merging PRs.', ['common', 'repository', 'insights'])
    ).toMatch(/趋势|趨勢/)
  })
})
