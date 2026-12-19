import { afterEach, describe, expect, it } from 'vitest'
import { createMatcher } from '../../../src/core/matcher'
import { createTranslator, type Translator } from '../../../src/core/translator'
import type { LocaleBundle } from '../../../src/core/types'
import baseCN from '../../../src/locales/zh-CN/common/customer-terms'
import aiCN from '../../../src/locales/zh-CN/common/customer-terms-ai'
import baseTW from '../../../src/locales/zh-TW/common/customer-terms'
import aiTW from '../../../src/locales/zh-TW/common/customer-terms-ai'

// Official SSR prose captured on 2026-12-04, including the archived notice's split link and bold headings.
const FIXTURES = [
  {
    slug: 'github-generative-ai-services-terms',
    html: '<main><react-app app-name="landing-pages" initial-path="/customer-terms/github-generative-ai-services-terms"><h1 class="Primer_Brand__Heading-module__Heading___fudyh Primer_Brand__Heading-module__Heading-font--mona-sans___0OM_a Primer_Brand__Heading-module__Heading--1___O9POI Primer_Brand__Heading-module__Heading--textWrap-balance___XJ9OD Primer_Brand__Hero-module__Hero-heading___HMve3" id="hero-section-brand-heading">GitHub Generative AI Services Terms</h1><div class="Primer_Brand__Prose-module__Prose___8WnSE Primer_Brand__Prose-module__Prose--lineLength___V5nMv Primer_Brand__Prose-module__Prose--default___G7iCy"><p>Your agreement consists of this terms module for GitHub Generative AI Services, combined with your main volume licensing agreement with us – the GitHub Customer Agreement’s General Terms, or the GitHub Corporate Terms of Service or similar legacy agreement. This combined document is the “Agreement.”</p><p>By using Generative AI Services, you agree to the General Terms unless you and GitHub already have another Agreement in place, and you agree to the Data Protection Agreement unless your Agreement with GitHub includes a different data protection agreement.</p><p>Capitalized terms not defined in this document have the meanings given to them in the Agreement.</p><p><b>1. Applicability.</b></p><p><b>A. Generally.</b> This document applies to your use of GitHub’s Generative AI Services, when purchased directly from GitHub under a volume licensing agreement.</p><p><b>B. Personal Customers.</b> If you do not purchase GitHub under a volume licensing agreement, this document does not apply to you. Your use of GitHub is instead governed by the GitHub Terms of Service, including the GitHub Terms for Additional Products and Features.</p><p><b>C. Microsoft Customers.</b> If you purchase GitHub through Microsoft, this document does not apply to you. Your use of Generative AI Services is instead governed by your Microsoft agreement’s Product Terms, including its Microsoft Product Terms for GitHub Offerings.</p><p><b>D. Earlier Terms Replaced.</b> This document replaces the Product Specific Terms for all Generative AI Services that were in effect before 5 March 2026.</p><p><b>2. Ownership of Data.</b></p><p>GitHub does not own Inputs or Outputs. You retain any ownership you already have in your Inputs.</p><p><b>3. Use of Data for Model Training.</b></p><p>GitHub will not use Inputs or Outputs to train generative AI models, unless you have given us documented instructions to do so.</p><p><b>4. Defense of Third Party Claims.</b></p><p>If your Agreement provides for the defense of third party claims, that provision will apply to your use of Generative AI Services, including to Outputs.</p><p><b>5. Acceptable Use and Shared Responsibility.</b></p><p><b>A. Acceptable Use.</b> Your use of Generative AI Services is subject to the Acceptable Use Policies, the AI Code of Conduct, and the Required Mitigations. For example, you may not input content that is unlawful or otherwise prohibited by the Acceptable Use Policies, and you may not use Generative AI Services to generate Outputs whose use you know (or reasonably should know) would be unlawful or would infringe on the rights of others.</p><p><b>B. Shared Responsibility.</b> Code samples, instructions, and templates that GitHub makes available for use with Generative AI Services are intended to assist you in accelerating your development of applications or agents for specific purposes. While GitHub is responsible for our commitments in this document, you are solely responsible for any application or agent you create using (or for use with) Generative AI Services, including complying with any legal, regulatory, or licensing requirements applicable to the resulting application or agent or its use.</p><p><b>6. Data Handling.</b></p><p>Some Generative AI Services retain Inputs and Outputs to provide the service, such as maintaining functionality in stateless environments outside the code editor. Details on data retention are provided in the product documentation for each Generative AI Service.</p><p><b>7. Optional Pre-Release Products.</b></p><p>GitHub’s Generative AI Services are under active development. From time to time, GitHub may allow you to opt in to experimental functionality or to preview experimental features or services that are not generally available. If you choose to participate in such a preview, your use of the pre-release feature or services will not be governed by this document and will instead be governed by GitHub\'s Pre-Release License Terms.</p><p><b>8. Third Party Products.</b></p><p><b>A. Generally.</b> GitHub may make products available to you through our services, such as through the GitHub Marketplace, that were not created by us or by Microsoft. If you install or use any of these third-party products, you do so at your own risk. You are solely responsible for any non-GitHub product that you install or use, and your use of any non-GitHub product will be governed by the license, service, and/or privacy terms between you and the publisher of the product (if any). GitHub does not assume any liability or responsibility for your use of non-GitHub products, including your use of third-party agent templates and code samples.</p><p><b>B. GitHub-integrated Components.</b> This section does not apply to third party products that GitHub has directly incorporated into a Generative AI Service, such as large language models made accessible by GitHub through a service’s controls.</p><p><b>9. Definitions.</b></p><p>“Acceptable Use Policies” means the GitHub Acceptable Use Policies at gh.io/aup.</p><p>“AI Code of Conduct” means the Microsoft Enterprise AI Services Code of Conduct at aka.ms/AIcode.</p><p>“Data Protection Agreement” means the GitHub Data Protection Agreement at gh.io/dpa.</p><p>“General Terms” means the GitHub Customer Agreement’s General Terms at gh.io/terms.</p><p>“Generative AI Service” means a GitHub service or feature that uses generative artificial intelligence technologies to generate Outputs.</p><p>“Input” means the data that you provide to a Generative AI Service. In product documentation, Inputs may also be identified as “Prompts.”</p><p>“Output” means the code, functions, and other output returned to you by a Generative AI Service. In product documentation, Outputs may also be identified as “Responses” or “Suggestions.”</p><p>“Pre-Release License Terms” means the GitHub Pre-Release License Terms at gh.io/preview-terms.</p><p>“Required Mitigations” means the Microsoft Customer Copyright Commitment Required Mitigations at aka.ms/AIfilters.</p><p>“Terms of Services” means the standard GitHub Terms of Services at gh.io/tos.</p><p>Version: March 2026</p></div></react-app></main>'
  },
  {
    slug: 'github-copilot-product-specific-terms',
    html: '<main><react-app app-name="landing-pages" initial-path="/customer-terms/github-copilot-product-specific-terms"><h1 class="Primer_Brand__Heading-module__Heading___fudyh Primer_Brand__Heading-module__Heading-font--mona-sans___0OM_a Primer_Brand__Heading-module__Heading--1___O9POI Primer_Brand__Heading-module__Heading--textWrap-balance___XJ9OD Primer_Brand__Hero-module__Hero-heading___HMve3" id="hero-section-brand-heading">GitHub Copilot Product Specific Terms</h1><div class="Primer_Brand__Prose-module__Prose___8WnSE Primer_Brand__Prose-module__Prose--lineLength___V5nMv Primer_Brand__Prose-module__Prose--default___G7iCy"><p><b>NOTE: These terms have been deprecated effective 5 March 2026. New subscriptions and renewals that occur on 5 March 2026 and later are not governed by this document, and are instead governed by the GitHub Generative AI Services Terms available at </b><a href="https://gh.io/terms" data-analytics-event="{" action="" :="" ghio="" terms="" tag="" hyperlink="" label="" terms_hyperlink_null_null="" target="_blank" rel="noopener noreferrer"><b>gh.io/terms</b></a><b>.</b></p><p>Your agreement consists of these Product Specific Terms for GitHub Copilot, combined with your main agreement with us – the GitHub Customer Agreement’s General Terms, or the GitHub Corporate Terms of Service or similar legacy agreement. This combined document is the “Agreement.”</p><p>These terms only apply to Copilot Business and Copilot Enterprise, and only when purchased directly from GitHub. If you purchase GitHub under a Microsoft agreement, these terms do not apply to you and your use of GitHub Copilot is instead governed by your Microsoft Product Terms, including the Microsoft Product Terms for GitHub Offerings. If you purchase GitHub Copilot Individual, these terms do not apply to you and your use of GitHub Copilot is instead governed by the GitHub Terms of Service, including the GitHub Privacy Statement and the GitHub Terms for Additional Products and Features.</p><p>By using GitHub Copilot, you agree to the General Terms unless you and GitHub have another Agreement in place, and you agree to the Data Protection Agreement unless your Agreement with GitHub already includes a different data protection agreement.</p><p>These terms may only be modified in a written document signed by you and GitHub. Capitalized terms not defined here have their respective meanings given in the Agreement.</p><p><b>1. Using GitHub Copilot.</b></p><p>GitHub Copilot includes tools for your code editor, as well as optional tools that can be used through a command-line interface, web browser, or mobile device. To use GitHub Copilot within your code editor, you need to install an extension to that editor.</p><p><b>2. Ownership of Suggestions and Your Code.</b></p><p>GitHub does not own Suggestions. You retain ownership of Your Code.</p><p><b>3. Responsibility for Your Code.</b></p><p>You retain all responsibility for Your Code, including Suggestions you include in Your Code or reference to develop Your Code. It is entirely your decision whether to use Suggestions generated by GitHub Copilot. If you use Suggestions, GitHub strongly recommends that you have reasonable policies and practices in place designed to prevent the use of a Suggestion in a way that may violate the rights of others. This includes, but is not limited to, using the filtering features available in GitHub Copilot.</p><p><b>4. Defense of Third Party Claims.</b></p><p>If your Agreement provides for the defense of third party claims, that provision will apply to your use of GitHub Copilot, including to the Suggestions you receive.</p><p><b>5. Acceptable Use.</b></p><p>Your use of GitHub Copilot is subject to the Acceptable Use Policies, the AI Code of Conduct, and the Required Mitigations. For example, you may not prompt GitHub Copilot with content that is unlawful or otherwise prohibited by the Acceptable Use Policies, and you may not use GitHub Copilot to generate Suggestions whose use you know (or reasonably should know) would be unlawful or would infringe on the rights of others.</p><p><b>6. Data.</b></p><p><b>A. Generally.</b> GitHub Copilot sends an encrypted Prompt from you to GitHub to provide Suggestions to you. Except as detailed below, Prompts are transmitted only to generate Suggestions in real-time, are deleted once Suggestions are generated, and are not used for any other purpose. Prompts are encrypted during transit and are not stored at rest without your permission.</p><p><b>B. When Prompts are Retained.</b> Your Prompts are retained by GitHub in the following circumstances:</p><ol><li><p>CLI and Other Tools. If you use GitHub Copilot tools that operate outside of your code editor, such as Copilot for the Command Line Interface, GitHub Copilot retains your Prompts to those tools to provide the service.</p></li><li><p>Private Language Models. If you have requested a customized private language model, GitHub Copilot retains your Prompts to fine-tune your private model.</p></li><li><p>Custom Settings. If you have configured GitHub Copilot to use alternative data handling, such as enabling interaction with third party extensions, GitHub Copilot will retain your Prompts based on that configuration.</p></li></ol><p><b>C. More Information.</b></p><p>More detailed information on how data is processed by GitHub Copilot is available at gh.io/privacy.</p><p><b>7. Support.</b></p><p>GitHub Copilot includes Support.</p><p><b>8. Optional Pre-Release Products.</b></p><p>GitHub Copilot is under active development. From time to time, GitHub may allow you to opt in to experimental functionality or to preview experimental Copilot services that are not generally available. If you choose to participate in such a preview, your use of pre-release software or services will not be governed by this document and will instead be governed by GitHub\'s standard pre-release license terms.</p><p><b>9. Definitions.</b></p><p>“Acceptable Use Policies” means the GitHub Acceptable Use Policies available at gh.io/aup.</p><p>“AI Code of Conduct” means the Microsoft Generative AI Services Code of Conduct at aka.ms/AIcode.</p><p>“Code” and “Your Code” both mean the code you write while using GitHub Copilot, including your modifications to a Suggestion.</p><p>“Data Protection Agreement” means the GitHub Data Protection Agreement available at gh.io/dpa.</p><p>“General Terms” means the GitHub Customer Agreement’s General Terms.</p><p>“Prompt” means the collection of code and supporting contextual information that GitHub Copilot sends to GitHub to generate Suggestions, including data you submit through a chat interface.</p><p>“Required Mitigations” means the Microsoft Customer Copyright Commitment Required Mitigations at aka.ms/AIfilters.</p><p>“Suggestions” means the code, functions, and other output returned to you by GitHub Copilot.</p><p>“Support” means GitHub’s support programs described at gh.io/about-support.</p><p>Version: October 2024</p></div></react-app></main>'
  }
] as const
const LOCALES = [
  {
    name: '简体',
    bundle: [
      ['common', baseCN],
      ['common', aiCN]
    ] as LocaleBundle,
    title: '客户协议 · GitHub',
    definitions: '9. 定义。'
  },
  {
    name: '繁体',
    bundle: [
      ['common', baseTW],
      ['common', aiTW]
    ] as LocaleBundle,
    title: '客戶合約 · GitHub',
    definitions: '9. 定義。'
  }
]
let translator: Translator | undefined
afterEach(() => {
  translator?.stop()
  translator = undefined
  document.body.innerHTML = ''
  document.title = ''
  history.replaceState({}, '', '/')
})

describe.each(LOCALES)('AI 客户条款（$name）', locale => {
  it.each(FIXTURES)('$slug 的全部官方段落、链接分段和编号标题翻译并可还原', fixture => {
    history.replaceState({}, '', '/customer-terms/' + fixture.slug)
    document.title = 'Customer agreements · GitHub'
    document.body.innerHTML =
      fixture.html + '<div class="markdown-body" id="user"><p>A. Generally.</p></div><code id="code">9. Definitions.</code>'
    const body = document.querySelector('main')!
    const nodes: Text[] = []
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.textContent?.trim()) nodes.push(node as Text)
    const sources = nodes.map(node => node.data)
    const elements = Array.from(body.querySelectorAll('*'))
    const links = Array.from(body.querySelectorAll('a'), link => [link, link.getAttribute('href')])
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    expect(document.title).toBe(locale.title)
    for (const [index, node] of nodes.entries()) {
      const source = sources[index]!.trim()
      if (source === 'gh.io/terms' || source === '.') expect(node.data).toBe(sources[index])
      else expect(node.data, source).not.toBe(sources[index])
    }
    expect(body.textContent).toContain(locale.definitions)
    expect(Array.from(body.querySelectorAll('*'))).toEqual(elements)
    expect(Array.from(body.querySelectorAll('a'), link => [link, link.getAttribute('href')])).toEqual(links)
    expect(document.getElementById('user')!.textContent).toBe('A. Generally.')
    expect(document.getElementById('code')!.textContent).toBe('9. Definitions.')
    translator.stop()
    expect(document.title).toBe('Customer agreements · GitHub')
    expect(nodes.map(node => node.data)).toEqual(sources)
  })

  it('晚于初次加载的条款与上下文小标题翻译，其他网站内容保留原文', () => {
    const fixture = FIXTURES[0]
    history.replaceState({}, '', '/customer-terms/' + fixture.slug)
    document.body.innerHTML = '<main></main><b id="outside">A. Generally.</b>'
    translator = createTranslator({ host: window, matcher: createMatcher(locale.bundle) })
    translator.start()
    document.querySelector('main')!.innerHTML = fixture.html
    translator.flush()
    expect(document.querySelector('h1')!.textContent).toMatch(/生成式 AI/)
    expect(document.querySelector('react-app')!.textContent).toContain(locale.definitions)
    expect(document.getElementById('outside')!.textContent).toBe('A. Generally.')
  })
})
