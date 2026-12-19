import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { detectPages } from '../../../src/core/page'
import { createTranslator, type Translator } from '../../../src/core/translator'
import { zhCN } from '../../../src/locales/zh-CN'
import { zhTW } from '../../../src/locales/zh-TW'
import { settle } from '../core/helpers'

const CASES = [
  {
    id: 829,
    title: 'Inclusion of Functionality from Untrusted Control Sphere',
    description:
      'The product imports, requires, or includes executable functionality (such as a library) from a source that is outside of the intended control sphere.',
    cn: ['引入来自不可信控制域的功能', '产品从预期控制域之外的来源导入、加载或包含可执行功能（例如库）。'],
    tw: ['引入來自不受信任控制範圍的功能', '產品從預期控制範圍之外的來源匯入、載入或包含可執行功能（例如函式庫）。']
  },
  {
    id: 346,
    title: 'Origin Validation Error',
    description: 'The product does not properly verify that the source of data or communication is valid.',
    cn: ['来源验证错误', '产品未正确验证数据或通信的来源是否有效。'],
    tw: ['來源驗證錯誤', '產品未正確驗證資料或通訊的來源是否有效。']
  },
  {
    id: 441,
    title: 'Unintended Proxy or Intermediary',
    description:
      "The product receives a request, message, or directive from an upstream component, but the product does not sufficiently preserve the original source of the request before forwarding the request to an external actor that is outside of the product's control sphere.",
    cn: [
      '非预期的代理或中介',
      '产品接收来自上游组件的请求、消息或指令，但在将请求转发给产品控制域之外的外部参与方之前，未充分保留请求的原始来源。'
    ],
    tw: [
      '非預期的代理或中介',
      '產品接收來自上游元件的請求、訊息或指令，但在將請求轉送給產品控制範圍之外的外部參與者之前，未充分保留請求的原始來源。'
    ]
  },
  {
    id: 250,
    title: 'Execution with Unnecessary Privileges',
    description:
      'The product performs an operation at a privilege level that is higher than the minimum level required, which creates new weaknesses or amplifies the consequences of other weaknesses.',
    cn: ['以不必要的权限执行', '产品执行操作时使用的权限级别高于所需的最低级别，从而产生新的弱点或加重其他弱点的后果。'],
    tw: ['以不必要的權限執行', '產品執行操作時使用的權限層級高於所需的最低層級，因而產生新的弱點或加重其他弱點的後果。']
  },
  {
    id: 400,
    title: 'Uncontrolled Resource Consumption',
    description: 'The product does not properly control the allocation and maintenance of a limited resource.',
    cn: ['不受控制的资源消耗', '产品未正确控制有限资源的分配和维护。'],
    tw: ['未受控的資源耗用', '產品未妥善控制有限資源的配置與維護。']
  },
  {
    id: 312,
    title: 'Cleartext Storage of Sensitive Information',
    description:
      'The product stores sensitive information in cleartext within a resource that might be accessible to another control sphere.',
    cn: ['敏感信息的明文存储', '产品将敏感信息以明文形式存储在可能被其他控制域访问的资源中。'],
    tw: ['敏感資訊的明文儲存', '產品將敏感資訊以明文形式儲存在其他控制範圍可能存取的資源中。']
  }
] as const

type Weakness = (typeof CASES)[number]

/** 从已登录的 Dependabot 页面展开 CWE 后取到的元数据结构；不依赖 React 哈希类名。 */
function cardBody(weakness: Weakness): string {
  return `<div data-component="Stack" class="tmp-px-3 tmp-pb-2">
    <h4 class="text-small"><a href="https://cwe.mitre.org/data/definitions/${weakness.id}.html" class="Link--inTextBlock Link Link--muted">${weakness.title}</a></h4>
    <span data-view-component="true">${weakness.description}</span>
  </div>`
}

function card(weakness: Weakness): string {
  return `<details data-component="AlertMetadataDetails" class="rounded-2" open>
    <summary><span>CWE-${weakness.id}</span></summary>${cardBody(weakness)}
  </details>`
}

describe.each([
  { name: '简体', bundle: zhCN, expected: 'cn' as const },
  { name: '繁体', bundle: zhTW, expected: 'tw' as const }
])('安全告警 CWE 标准弱点说明：$name', locale => {
  const matcher = createMatcher(locale.bundle)
  let translator: Translator | undefined

  afterEach(() => {
    translator?.stop()
    translator = undefined
    document.body.innerHTML = ''
  })

  function start(path = 'security/dependabot/1'): void {
    const pages = detectPages(new URL(`https://github.com/octo-org/hello-world/${path}`))
    translator = createTranslator({ matcher, host: window, resolvePages: () => pages })
    translator.start()
  }

  it.each(['dependabot/1', 'code-scanning/1'])('%s 真实卡片中译出六类名称和说明，保留编号、链接与原节点', route => {
    document.body.innerHTML = CASES.map(card).join('')
    const links = [...document.querySelectorAll('h4 a')]
    const descriptions = [...document.querySelectorAll('div > span')]
    start(`security/${route}`)

    CASES.forEach((weakness, index) => {
      expect(links[index]?.textContent).toBe(weakness[locale.expected][0])
      expect(descriptions[index]?.textContent).toBe(weakness[locale.expected][1])
      expect(links[index]?.getAttribute('href')).toBe(`https://cwe.mitre.org/data/definitions/${weakness.id}.html`)
      expect(document.querySelectorAll('h4 a')[index]).toBe(links[index])
      expect(document.querySelectorAll('summary')[index]?.textContent).toBe(`CWE-${weakness.id}`)
    })

    translator?.stop()
    CASES.forEach((weakness, index) => {
      expect(links[index]?.textContent).toBe(weakness.title)
      expect(descriptions[index]?.textContent).toBe(weakness.description)
    })
  })

  it('同形文字只在官方名称链接和说明段落翻译', () => {
    const weakness = CASES[0]
    document.body.innerHTML = `${card(weakness)}
      <p id="outside-title">${weakness.title}</p>
      <span id="outside-description" data-view-component="true">${weakness.description}</span>
      <a id="outside-link" href="https://cwe.mitre.org/data/definitions/829.html">${weakness.title}</a>
      <details data-component="AlertMetadataDetails">
        <h4><a id="unrelated-link" href="https://example.com/data/definitions/829.html">${weakness.title}</a></h4>
        <div><span id="unrelated-description" data-view-component="true">${weakness.description}</span></div>
      </details>`
    start()

    expect(document.querySelector('h4 a')?.textContent).toBe(weakness[locale.expected][0])
    for (const id of ['outside-title', 'outside-link', 'unrelated-link']) {
      expect(document.getElementById(id)?.textContent).toBe(weakness.title)
    }
    for (const id of ['outside-description', 'unrelated-description']) {
      expect(document.getElementById(id)?.textContent).toBe(weakness.description)
    }
  })

  it('公告正文、评论、代码与显式忽略内容即使复制官方卡片结构也保持原文', () => {
    const content = CASES.map(card).join('')
    document.body.innerHTML = `<div class="markdown-body">${content}</div>
      <div class="comment-body">${content}</div>
      <pre>${content}</pre><code>${content}</code>
      <div class="blob-code-inner">${content}</div>
      <div translate="no">${content}</div>`
    const original = document.body.innerHTML
    start()
    expect(document.body.innerHTML).toBe(original)
  })

  it('其他页面不启用弱点词表，即使卡片结构相同也不译', () => {
    document.body.innerHTML = CASES.map(card).join('')
    const original = document.body.innerHTML
    start('issues/1')
    expect(document.body.innerHTML).toBe(original)
  })

  it('展开卡片替换 include-fragment 后翻译新内容，停用后还原最新内容', async () => {
    const weakness = CASES[0]
    document.body.innerHTML = `<details data-component="AlertMetadataDetails"><summary>CWE-${weakness.id}</summary>
      <include-fragment src="/octo-org/hello-world/security/cwes/829">Loading CWE…</include-fragment>
    </details>`
    start()
    const fragment = document.querySelector('include-fragment')!
    fragment.insertAdjacentHTML('afterend', cardBody(weakness))
    fragment.remove()
    await settle()

    expect(document.querySelector('h4 a')?.textContent).toBe(weakness[locale.expected][0])
    expect(document.querySelector('div > span')?.textContent).toBe(weakness[locale.expected][1])
    translator?.stop()
    expect(document.querySelector('h4 a')?.textContent).toBe(weakness.title)
    expect(document.querySelector('div > span')?.textContent).toBe(weakness.description)
  })

  it('切换简繁时基于英文原文重译，关闭后恢复标准说明', () => {
    document.body.innerHTML = CASES.map(card).join('')
    start()
    const expected = locale.expected === 'cn' ? 'tw' : 'cn'
    translator?.setLocale(createMatcher(locale.expected === 'cn' ? zhTW : zhCN), expected === 'cn' ? 'zh-CN' : 'zh-TW')

    CASES.forEach((weakness, index) => {
      expect(document.querySelectorAll('h4 a')[index]?.textContent).toBe(weakness[expected][0])
      expect(document.querySelectorAll('div > span')[index]?.textContent).toBe(weakness[expected][1])
    })
    translator?.stop()
    CASES.forEach((weakness, index) => {
      expect(document.querySelectorAll('h4 a')[index]?.textContent).toBe(weakness.title)
      expect(document.querySelectorAll('div > span')[index]?.textContent).toBe(weakness.description)
    })
  })
})
