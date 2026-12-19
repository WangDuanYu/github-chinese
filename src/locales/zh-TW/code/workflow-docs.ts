import type { PageDictionary } from '../../../core/types'

/** 工作流编辑器的官方指南，仅处理说明，代码示例仍由引擎忽略。 */
export default {
  static: { 'Help panel navigation': '說明面板導覽' },
  inline: [
    ['Set your workflow to run on push events to the {} and {} branches', '將工作流程設為在向 {} 和 {} 分支推送時執行'],
    ['Set your workflow to run on {} events that target the {} branch', '將工作流程設為在發生 {} 事件且目標為 {} 分支時執行']
  ],
  contextual: [
    [
      '[data-testid="editor-side-panel"] > .markdown-body[class*="ServerSideDocumentation-"][class*="VerifiedHTMLBox"]',
      {
        'Getting started with a workflow': '工作流程入門',
        'To help you get started, this guide shows you some basic examples. For the full GitHub Actions documentation on workflows, see "':
          '本指南透過一些基本範例協助你入門。完整的 GitHub Actions 工作流程文件請參閱「',
        'Configuring workflows': '設定工作流程',
        '."': '。」',
        'Customizing when workflow runs are triggered': '自訂工作流程執行的觸發時機',
        'Set your workflow to run on push events to the': '將工作流程設為在向',
        and: '和',
        branches: '分支推送時執行',
        'Set your workflow to run on': '將工作流程設為在發生',
        'events that target the': '事件且目標為',
        branch: '分支時執行',
        'Set your workflow to run every day of the week from Monday to Friday at 2:00 UTC': '將工作流程設為在每週一至週五的 UTC 2:00 執行',
        'For more information, see "': '更多資訊請參閱「',
        'Events that trigger workflows': '觸發工作流程的事件',
        'Manually running a workflow': '手動執行工作流程',
        'To manually run a workflow, you can configure your workflow to use the': '若要手動執行工作流程，可以將工作流程設定為使用',
        'event. This enables a "Run workflow" button on the Actions tab.': '事件。這會在「Actions」索引標籤中啟用「執行工作流程」按鈕。',
        'Running your jobs on different operating systems': '在不同作業系統上執行作業',
        'GitHub Actions provides hosted runners for Linux, Windows, and macOS.':
          'GitHub Actions 為 Linux、Windows 和 macOS 提供託管執行器。',
        'To set the operating system for your job, specify the operating system using': '若要為作業設定作業系統，請使用以下欄位指定',
        'The available virtual machine types are:': '可用的虛擬機器類型包括：',
        ', or': '，或',
        'Virtual environments for GitHub Actions': 'GitHub Actions 的虛擬環境',
        'Using an action': '使用動作',
        'Actions are reusable units of code that can be built and distributed by anyone on GitHub. You can find a variety of actions in':
          '動作是可重複使用的程式碼單元，任何人都可以在 GitHub 上建置和散佈。你可以在以下位置找到各種動作',
        ', and also in the official': '，以及官方的',
        'Actions repository': 'Actions 儲存庫',
        'To use an action, you must specify the repository that contains the action. We also recommend that you specify a Git tag to ensure you are using a released version of the action.':
          '若要使用動作，必須指定包含該動作的儲存庫。我們也建議指定 Git 標籤，以確保使用該動作的已發佈版本。',
        'Workflow syntax for GitHub Actions': 'GitHub Actions 的工作流程語法',
        'Running a command': '執行命令',
        "You can run commands on the job's virtual machine.": '你可以在作業的虛擬機器上執行命令。',
        'Running a job across a matrix of operating systems and runtime versions': '使用作業系統和執行階段版本矩陣執行作業',
        'You can automatically run a job across a set of different values, such as different versions of code libraries or operating systems.':
          '你可以針對一組不同的值自動執行作業，例如程式碼程式庫或作業系統的不同版本。',
        'For example, this job uses a matrix strategy to run across 3 versions of Node and 3 operating systems:':
          '例如，此作業使用矩陣策略在 3 個 Node 版本和 3 個作業系統上執行：',
        'Running steps or jobs conditionally': '依條件執行步驟或作業',
        'GitHub Actions supports conditions on steps and jobs using data present in your workflow context.':
          'GitHub Actions 支援使用工作流程上下文中的資料為步驟和作業設定條件。',
        'For example, to run a step only as part of a push and not in a pull_request, you can specify a condition in the':
          '例如，若要僅在 push 而非 pull_request 中執行某個步驟，可以在以下欄位中指定條件',
        'property based on the event name:': '根據事件名稱判斷：',
        'Contexts and expression syntax for GitHub Actions': 'GitHub Actions 的上下文和運算式語法'
      }
    ]
  ]
} satisfies PageDictionary
