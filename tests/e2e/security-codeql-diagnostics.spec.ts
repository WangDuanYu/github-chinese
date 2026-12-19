import {
  BUILD_MODES_HREF,
  CODEQL_DIAGNOSTICS_HTML,
  CODEQL_DIAGNOSTICS_PATH,
  DEPENDENCY_DESCRIPTION,
  GRADLE_PLUGIN,
  ORIGIN_DESCRIPTION,
  ORIGIN_TITLE,
  QUALITY_TITLE,
  qualityHtml
} from '../fixtures/security-codeql-diagnostics-20261129'
import { expect, offlineTest as test } from './fixtures'

const URL = 'https://github.com' + CODEQL_DIAGNOSTICS_PATH

test('CodeQL 标准诊断在简繁、双语和动态重绘中保留指标及技术标识，停用后完整还原', async ({ page, extension }) => {
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(URL, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: CODEQL_DIAGNOSTICS_HTML }))
  await page.goto(URL)
  await expect.poll(async () => (await extension.status(page.url()))?.pages).toEqual(['common', 'repository', 'security'])
  await expect(page.locator('#quality-title')).toHaveText('Java 分析质量较低')
  await expect(page.locator('#query-suite-label')).toHaveText('查询套件')
  await expect(page.locator('#quality-description')).not.toContainText('Scanning Java code completed successfully')
  await expect(page.locator('#quality-description')).not.toContainText('Ideally these metrics')
  await expect(page.locator('#graph-description')).not.toContainText('precise dependency information will be unavailable')
  await expect(page.locator('#gradle-plugin')).toHaveText(GRADLE_PLUGIN)
  await expect(page.locator('#autobuild')).toHaveText('autobuild')
  await expect(page.locator('#manual')).toHaveText('manual')
  await expect(page.locator('#build-modes')).toHaveAttribute('href', BUILD_MODES_HREF)
  await expect(page.locator('#configuration-label')).toHaveText('language:java-kotlin')
  await expect(page.locator('#configuration-value')).toHaveText('/language:java-kotlin')
  await expect(page.locator('#query-suite-value')).toHaveText('security-extended')
  await expect(page.locator('#extension-value')).toHaveText('codeql/java-queries (1.12.2)')
  await expect(page.locator('#show-more')).not.toContainText('more')
  await expect(page.locator('#show-less')).not.toContainText('less')
  await expect(page.locator('#loading-files')).not.toContainText('Loading scanned files')
  // 保存节点身份，设置切换不能替换代码、链接或按钮。
  await page.evaluate(() => {
    const probe = window as Window & { __diagnosticNodes?: Element[] }
    probe.__diagnosticNodes = ['autobuild', 'manual', 'gradle-plugin', 'build-modes', 'show-diagnostics'].map(id =>
      document.getElementById(id)!
    )
  })
  await extension.setSettings({ bilingual: true, bilingualStyle: 'inline', updateCheck: false })
  await expect(page.locator('#quality-title')).toContainText('Java 分析质量较低')
  await expect(page.locator('#quality-title')).toContainText(QUALITY_TITLE)
  await expect(page.locator('#autobuild')).toHaveText('autobuild')
  expect(
    await page.evaluate(() => {
      const probe = window as Window & { __diagnosticNodes?: Element[] }
      return probe.__diagnosticNodes?.every(node => document.getElementById(node.id) === node)
    })
  ).toBe(true)

  await extension.setSettings({ language: 'zh-TW', bilingual: false, updateCheck: false })
  await expect(page.locator('#quality-title')).toHaveText('Java 分析品質偏低')
  await expect(page.locator('#query-suite-label')).toHaveText('查詢套件')
  await page.evaluate(
    html => {
      document.getElementById('quality-description')!.innerHTML = html
      document.getElementById('show-more')!.hidden = true
      document.getElementById('show-less')!.hidden = false
    },
    qualityHtml('72.5', '90', '81.25', '95')
  )
  await expect(page.locator('#quality-description')).not.toContainText('Scanning Java code completed successfully')
  const percentages = await page
    .locator('#quality-description')
    .evaluate(element => element.textContent!.match(/\d+(?:\.\d+)?\s*%/g)?.map(value => value.replace(/\s/g, '')))
  expect(percentages).toEqual(['72.5%', '90%', '81.25%', '95%'])
  await expect(page.locator('#show-less')).toBeVisible()
  await expect(page.locator('#show-less')).not.toHaveText('less')
  await expect(page.locator('#raw-log')).toHaveText(QUALITY_TITLE + '\n' + DEPENDENCY_DESCRIPTION)
  await expect(page.locator('#user-body')).toHaveText(QUALITY_TITLE + DEPENDENCY_DESCRIPTION + ORIGIN_DESCRIPTION)
  await expect(page.locator('#ordinary-title')).toHaveText(QUALITY_TITLE)
  await expect(page.locator('#custom-description')).toHaveText('Unrecognized custom log output.')

  await extension.setSettings({ translation: false, updateCheck: false })
  await expect(page.locator('#quality-title')).toHaveText(QUALITY_TITLE)
  await expect(page.locator('#dependency-description')).toHaveText(DEPENDENCY_DESCRIPTION)
  expect(await page.locator('#quality-description').innerHTML()).toBe(qualityHtml('72.5', '90', '81.25', '95'))
  await expect(page.locator('#show-more')).toHaveText('2 more')
  await expect(page.locator('#show-less')).toHaveText('less')
  await expect(page.locator('#build-modes')).toHaveAttribute('href', BUILD_MODES_HREF)
  await page.evaluate(() => {
    delete (window as Window & { __diagnosticNodes?: Element[] }).__diagnosticNodes
  })
})

test('CodeQL postMessage origin 标准标题与行内结果译出，代码和正文仍保留原文', async ({ page, extension }) => {
  const url = 'https://github.com/octo-org/hello-world/security/code-scanning/25'
  const html =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fixture origin alert</title></head><body class="logged-in"><main><react-partial partial-name="code-scanning-alert-show-header"><h1 class="text-wrap-balance"><span id="origin-title">' +
    ORIGIN_TITLE +
    '</span></h1></react-partial><div class="js-file-line-container"><table><tbody><tr><td class="blob-code-inner" id="source-code">' +
    ORIGIN_DESCRIPTION +
    '</td></tr><tr><td><aside class="code-scanning-alert-warning-message"><header><div id="origin-rule">' +
    ORIGIN_TITLE +
    '</div></header><div class="cs-message code-scanning-font-size-inherit" id="origin-description">' +
    ORIGIN_DESCRIPTION +
    '</div></aside></td></tr></tbody></table></div><div class="markdown-body" id="user-description">' +
    ORIGIN_DESCRIPTION +
    '</div></main></body></html>'
  await extension.setSettings({ language: 'zh-CN', updateCheck: false })
  await page.route(url, route => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }))
  await page.goto(url)
  await expect(page.locator('#origin-title')).toContainText('postMessage')
  await expect(page.locator('#origin-title')).toContainText(/来源|源/)
  await expect(page.locator('#origin-description')).not.toHaveText(ORIGIN_DESCRIPTION)
  await expect(page.locator('#origin-rule')).toHaveText((await page.locator('#origin-title').textContent()) ?? '')
  await expect(page.locator('#source-code')).toHaveText(ORIGIN_DESCRIPTION)
  await expect(page.locator('#user-description')).toHaveText(ORIGIN_DESCRIPTION)
  await extension.setSettings({ language: 'zh-TW', updateCheck: false })
  await expect(page.locator('#origin-title')).toContainText('postMessage')
  await expect(page.locator('#origin-description')).not.toHaveText(ORIGIN_DESCRIPTION)
  await extension.setSettings({ translation: false, updateCheck: false })
  await expect(page.locator('#origin-title')).toHaveText(ORIGIN_TITLE)
  await expect(page.locator('#origin-description')).toHaveText(ORIGIN_DESCRIPTION)
})
