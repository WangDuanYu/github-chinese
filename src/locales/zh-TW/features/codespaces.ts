import type { PageDictionary } from '../../../core/types'

/** /features/codespaces：云开发环境介绍、上手入口与常见问题。 */
export default {
  scoped: {
    'Cloud Development Environment': '雲端開發環境',
    'GitHub Codespaces gets you up and coding faster with fully configured, secure cloud development environments native to GitHub.':
      'GitHub 程式碼空間提供設定完備、安全且原生整合於 GitHub 的雲端開發環境，讓你更快開始撰寫程式碼。',
    'Get started for free': '免費開始使用',
    'Contact Sales': '聯絡業務',
    'Code from any device': '在任何裝置上撰寫程式碼',
    'Want to code on an iPad? Go for it. Spin up Codespaces from any device with internet access. Don’t worry if your device is powerful enough—Codespaces lives in the cloud.':
      '想在 iPad 上寫程式？儘管試試。任何能連網的裝置都能啟動程式碼空間。無須擔心裝置效能，程式碼空間執行於雲端。',
    'Onboard at the speed of thought': '立即上手',
    'No more building your dev environment while you onboard. Codespaces launches instantly from any repository on GitHub with pre-configured, secure environments.':
      '加入專案時，不必再花時間建置開發環境。你可以從 GitHub 上的任何儲存庫，立即啟動預先設定好的安全程式碼空間。',
    'Fix bugs right from a pull request': '直接從提取要求修正錯誤',
    'Got a pull request detailing a bug or security issue? Open Codespaces right from the pull request without waiting for your dev environment to load.':
      '收到說明錯誤或安全性問題的提取要求？直接從提取要求開啟程式碼空間，不必等待本機開發環境載入。',
    'Everything you need to code': '滿足程式開發所需的一切',
    'Secure by design': '從設計落實安全',
    'Created with security in mind, Codespaces provides a secure development environment through its built-in capabilities and native integration with GitHub.':
      '程式碼空間從設計之初就重視安全，透過內建功能和與 GitHub 的原生整合，提供安全的開發環境。',
    'Collaborate where you code': '在程式開發環境中協作',
    'Codespaces provides a shared development environment and removes the need for complex, time consuming setups.':
      '程式碼空間提供共用的開發環境，省去複雜耗時的設定過程。',
    'Your space, your way': '你的空間，由你決定',
    'Codespaces is a home away from home for your code that feels just like your usual machine.':
      '程式碼空間為程式碼提供另一個熟悉的家，使用體驗就像你平時的電腦。',
    'Onboard faster': '更快上手',
    'Quickly spin up a codespace with only an IDE or browser and a GitHub account. With a few configuration files, you can give your developers an instant, fully configured, and secure development environment so they can start coding immediately.':
      '只需 IDE 或瀏覽器以及 GitHub 帳戶，即可快速啟動程式碼空間。透過少量設定檔，就能立即為開發者提供設定完備且安全的開發環境，讓他們立刻開始撰寫程式碼。',
    'Start coding in seconds with Codespaces': '使用程式碼空間幾秒內開始寫程式',
    'How does Codespaces work?': '程式碼空間如何運作？',
    "A codespace is a development environment that's hosted in the cloud. Customize your project for GitHub Codespaces by configuring dev container files to your repository (often known as configuration-as-code), which creates a repeatable codespace configuration for all users of your project.":
      '程式碼空間是託管於雲端的開發環境。在儲存庫中設定開發容器檔案，即可為專案自訂 GitHub 程式碼空間。這種方式通常稱為「組態即程式碼」，可為專案的所有使用者提供可重複使用的程式碼空間設定。',
    'GitHub Codespaces run on a various VM-based compute options hosted by GitHub.com, which you can configure from 2 core machines up to 32 core machines. Connect to your codespaces from the browser or locally using an IDE like Visual Studio Code or IntelliJ.':
      'GitHub 程式碼空間在 GitHub.com 託管的多種虛擬機器運算組態上執行，可選擇 2 核心到 32 核心的機器。你可以透過瀏覽器連線至程式碼空間，也可以在本機使用 Visual Studio Code 或 IntelliJ 等 IDE 連線。',
    'How do I use Codespaces?': '如何使用程式碼空間？',
    'There are a number of entry points to spin up a Codespaces environment, including:': '你可以透過多個入口啟動程式碼空間環境，包括：',
    'A template.': '使用範本。',
    'Your repository for new feature work': '從你的儲存庫開始開發新功能',
    'An open pull request to explore work-in-progress': '透過開啟的提取要求探索進行中的工作',
    "A commit in the repository's history to investigate a bug at a specific point in time":
      '從儲存庫歷程記錄中的某次提交開始，調查特定時間點的錯誤',
    'In beta, can you also use your JetBrains IDE or JupyterLab': '在測試版中，也可以使用 JetBrains IDE 或 JupyterLab',
    'Learn more about how to use Codespaces in our documentation.': '在我們的說明文件中深入瞭解程式碼空間的使用方式。',
    'Is Codespaces available for individual developers?': '個人開發者可以使用程式碼空間嗎？',
    "Codespaces is available for developers in every organization, and under the control of the organization who pays for the user's codespace. All personal (individual) GitHub.com accounts include a quota of free usage each month, which organizations can enable (see the next question) for their private and internal repositories. GitHub will provide users in the free plan 120 core hours or 60 hours of run time on a 2 core codespace, plus 15 GB of storage each month. See how it's balanced on the billing page.":
      '各組織的開發者都可以使用程式碼空間，由支付程式碼空間費用的組織管理。所有 GitHub.com 個人帳戶每月都享有免費用量額度，組織可以為其私人和內部儲存庫啟用此額度（參閱下一個問題）。免費方案使用者每月可獲得 120 核心時數，也就是 2 核心程式碼空間執行 60 小時，以及 15 GB 儲存空間。可在帳務頁面查看用量計算方式。',
    'Is Codespaces available for teams and companies?': '團隊和公司可以使用程式碼空間嗎？',
    'Codespaces is available for teams and companies, but needs to be enabled first in an organization’s settings. Teams and companies can select which repositories and users have access to Codespaces for added security and permissioning control. Learn how to enable Codespaces in an organization in our docs.':
      '團隊和公司可以使用程式碼空間，但需要先在組織設定中啟用。團隊和公司可以選擇允許哪些儲存庫和使用者使用程式碼空間，以加強安全性和權限控管。請在我們的說明文件中瞭解如何為組織啟用程式碼空間。',
    'How much does Codespaces cost?': '程式碼空間如何計費？',
    'Codespaces is free for individual use up to 60 hours a month and comes with simple, pay-as-you-go pricing after that. It’s also available for organizations with pay-as-you-go pricing and has pricing controls so any company or team can determine how much they want to spend a month. Learn more about Codespaces pricing for organizations here.':
      '個人每月可免費使用程式碼空間最多 60 小時，超過後依用量付費。組織也可依用量付費，並透過費用控管功能設定公司或團隊的每月支出。請在此深入瞭解組織的程式碼空間定價。',
    'Can I self-host Codespaces?': '可以自行託管程式碼空間嗎？',
    'Codespaces cannot be self-hosted.': '程式碼空間不支援自行託管。',
    'How do I access Codespaces with LinkedIn Learning?': '如何透過 LinkedIn Learning 使用程式碼空間？',
    'You can use Codespaces directly through LinkedIn Learning. LinkedIn Learning offers 50+ courses across six of the most popular coding languages, as well as data science and machine learning. These courses are integrated with Codespaces, so you can get hands-on practice anytime, from any machine via LinkedIn. These courses will be unlocked on LinkedIn Learning for free through Feb. 2023. Learn more about LinkedIn Learning and GitHub Codespaces here.':
      '你可以直接透過 LinkedIn Learning 使用程式碼空間。LinkedIn Learning 提供 50 多門課程，涵蓋六種熱門程式語言，以及資料科學和機器學習。這些課程整合了程式碼空間，方便你隨時透過任何電腦在 LinkedIn 上動手實作。這些課程在 LinkedIn Learning 上免費開放至 2023 年 2 月。請在此深入瞭解 LinkedIn Learning 和 GitHub 程式碼空間。',
    'How do I enable Codespaces on GitHub?': '如何在 GitHub 上啟用程式碼空間？',
    'Codespaces is on by default for developers with a GitHub free account. If you belong to an organization, there may be a policy that prevents cloning—but if you can clone a repository, you will be able to start using Codespaces. Organizations will also need to pay for, enable, and manage their Codespaces instances.':
      'GitHub 免費帳戶的開發者預設已啟用程式碼空間。如果你屬於某個組織，組織原則可能禁止複製；只要能夠複製儲存庫，就可以開始使用程式碼空間。組織還需要為其程式碼空間執行個體付費、啟用並加以管理。',
    'Is Codespaces available for students?': '學生可以使用程式碼空間嗎？',
    'Codespaces is available for free to students as part of the GitHub Student Developer Pack. Learn more about how to sign up and start using Codespaces and other GitHub products with':
      '學生可透過 GitHub 學生開發人員套件免費使用程式碼空間。關於註冊和使用程式碼空間及其他 GitHub 產品的詳細資訊，請參閱',
    'GitHub Education for students': '適用於學生的 GitHub 教育',
    'Is Codespaces available for open source maintainers?': '開源維護者可以使用程式碼空間嗎？',
    'Codespaces provides both maintainers and contributors with generous free monthly usage.':
      '程式碼空間為維護者和貢獻者提供充足的每月免費用量。'
  }
} satisfies PageDictionary
