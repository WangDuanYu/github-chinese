import cnWeaknesses from '../../src/locales/zh-CN/security/weaknesses'
import twWeaknesses from '../../src/locales/zh-TW/security/weaknesses'
import { CWE_FIXTURE } from '../fixtures/security-cwe-audit-20261129'
import { expect, offlineTest as test } from './fixtures'

const REPOSITORY_PATH = '/octo-org/hello-world'
type Weakness = (typeof CWE_FIXTURE)[number]

function escapeHtml(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

/** GitHub /advisories/cwes/:id 成功响应的脱敏结构。 */
function metadataBody(weakness: Weakness): string {
  return `<div data-component="Stack"><h4><a href="https://cwe.mitre.org/data/definitions/${weakness.id}.html">${escapeHtml(weakness.title)}</a></h4>
    <span data-view-component="true">${escapeHtml(weakness.description)}</span></div>`
}

function card(weakness: Weakness, loaded: boolean): string {
  const body = loaded ? metadataBody(weakness) : `<include-fragment src="/advisories/cwes/${weakness.id}">Loading CWE…</include-fragment>`
  return `<details data-component="AlertMetadataDetails" data-cwe="${weakness.id}" open><summary>CWE-${weakness.id}</summary>${body}</details>`
}

function expectedCards(language?: 'zh-CN' | 'zh-TW') {
  const dictionary = language === 'zh-CN' ? cnWeaknesses : twWeaknesses
  const names = dictionary.contextual[0]![1] as Readonly<Record<string, string>>
  const descriptions = dictionary.contextual[1]![1] as Readonly<Record<string, string>>
  return CWE_FIXTURE.map(weakness => ({
    id: `CWE-${weakness.id}`,
    title: language ? names[weakness.title] : weakness.title,
    description: language ? descriptions[weakness.description] : weakness.description,
    href: `https://cwe.mitre.org/data/definitions/${weakness.id}.html`
  }))
}

const ORIGINAL_CARDS = expectedCards()
const TITLE_1333 = CWE_FIXTURE.find(weakness => weakness.id === 1333)!.title
const PROTECTED_CARDS = CWE_FIXTURE.map(weakness => card(weakness, true)).join('')
const HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fixture security weaknesses</title></head>
<body class="logged-in"><main>
  <section id="cwe-metadata">${CWE_FIXTURE.map(weakness => card(weakness, false)).join('')}</section>
  <details id="cwe-unavailable" data-component="AlertMetadataDetails" open><summary>CWE-275</summary>
    <include-fragment src="/advisories/cwes/275">Loading CWE…</include-fragment>
  </details>
  <div class="markdown-body" id="user-body">${PROTECTED_CARDS}<p>Error fetching details for CWE-275.</p></div>
  <pre id="user-code">${PROTECTED_CARDS}</pre>
  <div translate="no" id="explicit-optout">${PROTECTED_CARDS}</div>
  <a id="outside-cwe" href="https://cwe.mitre.org/data/definitions/1333.html">${TITLE_1333}</a>
</main></body></html>`

for (const kind of ['dependabot', 'code-scanning'] as const) {
  test(`${kind} 的全量 72 个 CWE 懒加载、简繁切换和停用还原，保留编号链接与用户正文`, async ({ page, extension }) => {
    const url = `https://github.com${REPOSITORY_PATH}/security/${kind}/1`
    const requested = new Set<number>()
    await extension.setSettings({ language: 'zh-CN', updateCheck: false })
    await page.route(url, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: HTML }))
    await page.route('https://github.com/advisories/cwes/*', route => {
      const id = Number(new URL(route.request().url()).pathname.split('/').at(-1))
      requested.add(id)
      const weakness = CWE_FIXTURE.find(entry => entry.id === id)
      return route.fulfill({
        status: weakness ? 200 : 404,
        contentType: 'text/html; charset=utf-8',
        body: weakness ? metadataBody(weakness) : 'Not Found'
      })
    })
    await page.goto(url)
    await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])
    await expect(page.locator('#cwe-metadata > details')).toHaveCount(72)
    await expect(page.locator('#cwe-metadata include-fragment')).toHaveCount(72)

    const readCards = (selector = '#cwe-metadata > details') =>
      page.locator(selector).evaluateAll(cards =>
        cards.map(element => ({
          id: element.querySelector('summary')!.textContent,
          title: element.querySelector('h4 a')?.textContent,
          description: element.querySelector('div > span')?.textContent,
          href: element.querySelector('h4 a')?.getAttribute('href')
        }))
      )
    const expectProtected = async (): Promise<void> => {
      for (const id of ['user-body', 'user-code', 'explicit-optout']) {
        expect(await readCards(`#${id} > details`)).toEqual(ORIGINAL_CARDS)
      }
      await expect(page.locator('#user-body > p')).toHaveText('Error fetching details for CWE-275.')
      await expect(page.locator('#outside-cwe')).toHaveText(TITLE_1333)
      await expect(page.locator('#outside-cwe')).toHaveAttribute('href', 'https://cwe.mitre.org/data/definitions/1333.html')
    }
    await expectProtected()

    // 通过真实异步响应替换占位 fragment，保留 275 返回 404 的实际分支。
    await page.evaluate(async () => {
      const fragments = document.querySelectorAll('#cwe-metadata include-fragment, #cwe-unavailable include-fragment')
      await Promise.all(
        Array.from(fragments, async fragment => {
          const response = await fetch(fragment.getAttribute('src')!)
          if (response.ok) {
            const template = document.createElement('template')
            template.innerHTML = await response.text()
            fragment.replaceWith(template.content)
          } else {
            const error = document.createElement('p')
            error.id = 'cwe-error'
            error.textContent = 'Error fetching details for CWE-275.'
            fragment.replaceWith(error)
          }
        })
      )
    })
    expect([...requested].sort((a, b) => a - b)).toEqual([...CWE_FIXTURE.map(entry => entry.id), 275].sort((a, b) => a - b))
    await expect(page.locator('#cwe-metadata include-fragment')).toHaveCount(0)
    await expect.poll(() => readCards()).toEqual(expectedCards('zh-CN'))
    await expect(page.locator('#cwe-error')).toHaveText('获取 CWE-275 详细信息时出错。')
    await expect(page.locator('#cwe-unavailable summary')).toHaveText('CWE-275')
    await expect(page.locator('#cwe-unavailable h4 a')).toHaveCount(0)
    await expectProtected()

    await extension.setSettings({ language: 'zh-TW', updateCheck: false })
    await expect.poll(() => readCards()).toEqual(expectedCards('zh-TW'))
    await expect(page.locator('#cwe-error')).toHaveText('擷取 CWE-275 詳細資料時發生錯誤。')
    await expect(page.locator('#cwe-unavailable summary')).toHaveText('CWE-275')
    await expectProtected()

    await extension.setSettings({ language: 'zh-TW', translation: false, updateCheck: false })
    await expect.poll(() => readCards()).toEqual(ORIGINAL_CARDS)
    await expect(page.locator('#cwe-error')).toHaveText('Error fetching details for CWE-275.')
    await expectProtected()
  })
}
