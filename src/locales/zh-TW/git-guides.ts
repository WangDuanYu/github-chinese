import type { PageDictionary } from '../../core/types'

/** Git 指南系列页面的双语词典，正文只在 /git-guides 路径下生效。 */
export default {
  scoped: {
    'Git Guide': 'Git 指南',
    'Install Git': '安裝 Git',
    'Git Init': 'Git 初始化',
    'Git Clone': 'Git 複製',
    'Git Add': 'Git 添加',
    'Git Commit': 'Git 提交',
    'Git Remote': 'Git 遠端儲存庫',
    'Git Status': 'Git 狀態',
    'Git Pull': 'Git 拉取',
    'Git Push': 'Git 推送',
    'Git Guides': 'Git 指南',
    'Git Guides - install git': 'Git 指南 - 安裝 Git'
  },
  regexp: [[/^Git Guides - (git (?:init|clone|add|commit|remote|status|pull|push))$/, 'Git 指南 - $1']],
  inline: [
    ['You can see all of the options with {} in {}.', '若要查看 {} 的所有選項，請參閱 {}。'],
    ['You can see all of the many options with {} in {}.', '若要查看 {} 的所有選項，請參閱 {}。'],
    ['Git packages are available using {}.', '可透過 {} 安裝 Git 套件。'],
    ['open source as a part of the {} repository', '作為 {} 儲存庫的一部分以開源方式提供'],
    [
      "{}: Always a good idea, this command shows you what branch you're on, what files are in the working or staging directory, and any other important information.",
      '{}：隨時執行都是好習慣。此命令會顯示目前所在分支、工作目錄或暫存區中的檔案，以及其他重要資訊。'
    ],
    [
      '{}: This shows the existing branches in your local repository. You can also use {} to create a branch from your current location, or {} to see all branches, both the local ones on your machine, and the remote tracking branches stored from the last {} or {} from the remote.',
      '{}：顯示本地儲存庫中的現有分支。你也可以使用 {} 從目前位置建立分支，或使用 {} 查看所有分支，包括電腦上的本機分支，以及上次從遠端執行 {} 或 {} 時儲存的遠端追蹤分支。'
    ],
    ['{}: Switches to the specified branch and updates the working directory.', '{}：切換至指定分支並更新工作目錄。'],
    [
      '{}: Snapshots the file in preparation for versioning, adding it to the staging area.',
      '{}：為檔案建立快照並加入暫存區，以便後續納入版本控制。'
    ],
    ['{}: Records file snapshots permanently in the version history.', '{}：將檔案快照永久記錄在版本歷史中。'],
    [
      '{}: Updates your current local working branch with all new commits from the corresponding remote branch on GitHub. {} is a combination of {} and {}.',
      '{}：使用 GitHub 上對應遠端分支的所有新提交更新目前的本機工作分支。{} 結合了 {} 和 {}。'
    ],
    ['{}: Uploads all local branch commits to the remote.', '{}：將本機分支的所有提交上傳至遠端。'],
    ['{}: Browse and inspect the evolution of project files.', '{}：瀏覽並檢視專案檔案的演變歷程。'],
    ['{}: Show the associated remote repositories and their stored name, like {}.', '{}：顯示關聯的遠端儲存庫及其儲存名稱，例如 {}。'],
    ["By default, {} only pushes the branch that you've currently checked out to.", '根據預設，{} 只會推送目前已檢出的分支。'],
    ['Merge into {}', '合併到 {}'],
    [
      'Open the windows command prompt (or {} if you selected not to use the standard Git Windows Command Prompt during the Git installation).',
      '開啟 Windows 命令提示符（如果安裝 Git 時選擇不使用標準命令提示符，則開啟 {}）。'
    ],
    [
      "Most versions of MacOS will already have {} installed, and you can activate it through the terminal with {}. However, if you don't have Git installed for whatever reason, you can install the latest version of Git using one of several popular methods as listed below:",
      '大多數版本的 macOS 都已安裝 {}，你可以在終端機中執行 {} 來啟用它。如果因故尚未安裝 Git，可以使用下列幾種常見方法安裝最新版本：'
    ],
    [
      'Open the command prompt "terminal" and type {} to verify Git was installed.',
      '開啟命令提示字元「終端機」，輸入 {} 以確認 Git 已安裝。'
    ],
    ['Open up a terminal window and install Git using the following command: {}.', '開啟終端機視窗，並使用以下命令安裝 Git：{}。'],
    [
      'Once the command output has been completed, you can verify the installation by typing: {}.',
      '命令執行完畢後，輸入 {} 即可確認安裝結果。'
    ],
    [
      'You can install {} on Linux through the package management tool that comes with your distribution.',
      '你可以透過 Linux 發行版內建的套件管理工具安裝 {}。'
    ],
    [
      "It's a good idea to make sure you're running the latest version. To do so, Navigate to your command prompt shell and run the following command to make sure everything is up-to-date: {}.",
      '建議確認自己使用的是最新版本。請開啟命令列 Shell，並執行以下命令確保所有套件資訊皆為最新：{}。'
    ],
    ['To install Git, run the following command: {}.', '若要安裝 Git，請執行以下命令：{}。'],
    [
      'To install Git, navigate to your command prompt shell and run the following command: {}.',
      '若要安裝 Git，請開啟命令列 Shell 並執行以下命令：{}。'
    ],
    ['{} turns any directory into a Git repository.', '{} 可以將任意目錄初始化為 Git 儲存庫。'],
    ['What Does {} Do?', '{} 有什麼作用？'],
    [
      '{} is one way to start a new project with Git. To start a repository, use either {} or {} – not both.',
      '{} 是使用 Git 開始新專案的一種方式。要建立儲存庫，請使用 {} 或 {}，不要同時使用兩者。'
    ],
    [
      "To initialize a repository, Git creates a hidden directory called {}. That directory stores all of the objects and refs that Git uses and creates as a part of your project's history. This hidden {} directory is what separates a regular directory from a Git repository.",
      '初始化儲存庫時，Git 會建立名為 {} 的隱藏目錄。此目錄會儲存 Git 使用的所有物件和參照，並記錄專案歷史；這個隱藏的 {} 目錄正是一般目錄與 Git 儲存庫的區別。'
    ],
    ['How to Use {}', '如何使用 {}'],
    ['Common usages and options for {}', '{} 的常見用法和選項'],
    ['{}: Transform the current directory into a Git repository', '{}：將目前目錄轉換為 Git 儲存庫'],
    ['{}: Transform a directory in the current path into a Git repository', '{}：將目前路徑中的指定目錄轉換為 Git 儲存庫'],
    [
      "{}: Create a new bare repository (a repository to be used as a remote repository only, that won't contain active development)",
      '{}：建立新的裸儲存庫（僅供作為遠端儲存庫使用，不包含實際開發工作）'
    ],
    ['Examples of {}', '{} 示例'],
    [
      "Starting a new project can be confusing. Sometimes, it's unclear if you should use {}, {}, or both.",
      '開始新專案時，有時會讓人困惑，不確定應該使用 {}、{}，還是兩者都用。'
    ],
    [
      "Your project may already exist locally, but it doesn't have Git yet. {} is probably the right choice for you. This is only run once, even if other collaborators share the project.",
      '你的專案可能已經存在於本地，但尚未使用 Git。此時 {} 通常是合適的選擇。即使其他協作者也參與專案，此操作也只需執行一次。'
    ],
    [
      'Then, add the remote URL to your local git repository with {}. This stores the remote URL under a more human-friendly name, {}.',
      '接著，使用 {} 將遠端 URL 加入本機 Git 儲存庫。這會以更容易辨識的名稱 {} 儲存遠端 URL。'
    ],
    [
      'Shape your history into at least one commit by using {} to stage the existing files, and {} to make the snapshot.',
      '使用 {} 暫存現有檔案，再使用 {} 建立快照，讓歷史記錄至少包含一筆提交。'
    ],
    [
      'Once you have at least one commit, you can push to the remote and set up the tracking relationship for good with {}.',
      '至少建立一筆提交後，就可以推送至遠端，並使用 {} 設定追蹤關係。'
    ],
    [
      'The {} command is used to create a copy of a specific repository or branch within a repository.',
      '{} 命令用於複製指定儲存庫，或儲存庫中的特定分支。'
    ],
    ['later use {} to share your branch with the remote repository', '之後使用 {} 將分支分享至遠端儲存庫'],
    ['{}: Clone only a single branch', '{}：只複製單一分支'],
    [
      '{}: Instead of populating the working directory with all of the files in the current commit recursively, only populate the files present in the root directory. This could help with performance when cloning large repositories with many directories and sub-directories.',
      '{}：不遞迴填入目前提交中的所有檔案，只填入根目錄中的檔案。複製包含許多目錄和子目錄的大型儲存庫時，這可能有助於提升效能。'
    ],
    [
      'The {} command adds new or changed files in your working directory to the Git staging area.',
      '{} 命令會將工作目錄中的新檔案或已更改檔案新增到 Git 暫存區。'
    ],
    ['When do you use {}?', '何時使用 {}？'],
    [
      '{} selects that file, and moves it to the staging area, marking it for inclusion in the next commit. You can select all files, a directory, specific files, or even specific parts of a file for staging and commit.',
      '{} 會選取指定檔案並將它移至暫存區，標記為下一筆提交的內容。你可以選取所有檔案、某個目錄、特定檔案，甚至檔案中的特定部分來暫存和提交。'
    ],
    ['{}: Stage a specific directory or file', '{}：暫存指定目錄或檔案'],
    ['{}: Stage all files (that are not listed in the {}) in the entire repository', '{}：暫存整個儲存庫中的所有檔案（{} 所列檔案除外）'],
    ['{}: Interactively stage hunks of changes', '{}：以互動方式暫存更改區塊'],
    [
      'The safest and clearest way to use {} is by designating the specific file or directory to be staged. The syntax for this could look like:',
      '使用 {} 最安全、清楚的方式，是指定要暫存的檔案或目錄。語法如下：'
    ],
    [
      "If you're changing history and undoing commits, you should know about {}. If you get into trouble, the reflog could get you out of trouble. The reflog is a log of every commit that {} has pointed to. So, for example, if you use {} and unintentionally lose commits, you can find and access them with {}.",
      '如果要改寫歷史或撤銷提交，應該瞭解 {}。遇到問題時，reflog 可能會幫你脫困。reflog 會記錄 {} 曾指向的每一筆提交。例如，若使用 {} 時不小心遺失提交，可以透過 {} 找回並存取它們。'
    ],
    ['{} manages the set of remotes that you are tracking with your local repository.', '{} 用於管理本地儲存庫所跟蹤的遠端儲存庫。'],
    ['Common {} commands', '{} 常用命令'],
    [
      'To delete the remote tracking branches that are deleted on the remote, run {}. This is safe to do if you are using GitHub, because branches merged via pull requests can be restored.',
      '若要刪除遠端已不存在的遠端追蹤分支，請執行 {}。使用 GitHub 時可以安心執行，因為透過拉取請求合併的分支都能還原。'
    ],
    ['{} shows the current state of your Git working directory and staging area.', '{} 會顯示 Git 工作目錄和暫存區的當前狀態。'],
    [
      'A useful feature of {} is that it will provide helpful information depending on your current situation. In general, you can count on it to tell you:',
      '{} 會根據當前情況提供有用資訊。通常，它會告訴你：'
    ],
    [
      'Where {} is pointing, whether that is a branch or a commit (this is where you are "checked out" to)',
      '{} 目前指向何處，可能是分支或提交（也就是目前「檢出」的位置）'
    ],
    [
      'If your current local branch is linked to a remote branch, then {} will tell you if your local branch is behind or ahead by any commits',
      '如果目前的本機分支已連結遠端分支，{} 會告訴你本機分支落後或超前幾筆提交'
    ],
    [
      'During merge conflicts, {} will also tell you exactly which files are the source of the conflict.',
      '發生合併衝突時，{} 還會準確指出哪些檔案存在衝突。'
    ],
    ['{}: Most often used in its default form, this shows a good base of information', '{}：最常以預設形式使用，可提供豐富的基本資訊'],
    [
      '{}: Shows more "verbose" detail including the textual changes of any uncommitted files',
      '{}：顯示更詳細的資訊，包括所有未提交檔案的文字更改'
    ],
    [
      "{} updates your current local working branch and all of the remote tracking branches. It's a good idea to run {} regularly on the branches you are working on locally.",
      '{} 會更新當前本地工作分支以及所有遠端跟蹤分支。建議定期在本地正在使用的分支上執行 {}。'
    ],
    [
      "Without {}, (or the effect of it,) your local branch wouldn't have any of the updates that are present on the remote.",
      '如果不執行 {}（或執行相同效果的操作），本地分支就不會包含遠端儲存庫中的更新。'
    ],
    ['{} is the most common way to update your repository.', '{} 是更新儲存庫最常見的方式。'],
    [
      'If you do use {} instead of {}, make sure you remember to {}. Merging the remote tracking branch into your own branch ensures you will be working with any updates or changes.',
      '如果使用 {} 取代 {}，請記得接著執行 {}。將遠端追蹤分支合併至自己的分支，才能確保納入所有更新與更改。'
    ],
    [
      '{}: Update your local working branch with commits from the remote, but rewrite history so any local commits occur after all new commits coming from the remote, avoiding a merge commit.',
      '{}：使用遠端提交更新本機工作分支，並改寫歷史，讓本機提交排在遠端所有新提交之後，避免產生合併提交。'
    ],
    [
      '{}: This option allows you to force a fetch of a specific remote tracking branch when using the {} option that would otherwise not be fetched due to conflicts. To force Git to overwrite your current branch to match the remote tracking branch, read below about using {}.',
      '{}：使用 {} 選項時，如果特定遠端追蹤分支因衝突而無法抓取，此選項可強制抓取。若要強制 Git 覆寫目前分支，使其符合遠端追蹤分支，請參閱下方 {} 的說明。'
    ],
    [
      'If this happens, use {} to identify what changes are causing the problem. Either delete or commit those changes, then {} or {} again.',
      '如果發生這種情況，請使用 {} 找出造成問題的更改。刪除或提交這些更改後，再次執行 {} 或 {}。'
    ],
    ['Keeping the {} branch up to date is generally a good idea.', '通常建議讓 {} 分支保持在最新狀態。'],
    [
      'To effectively "undo" a {}, you cannot undo the {} – but you can undo the {} that changed your local working branch.',
      '若要有效「撤銷」{}，雖然無法撤銷 {}，但可以撤銷已更改本機工作分支的 {}。'
    ],
    [
      'Run {} and search for the commit that you would like to return to. Then, run {} to reset HEAD and your current branch to the SHA of the commit from before the merge.',
      '執行 {}，找出想要返回的提交。接著執行 {}，將 HEAD 和目前分支重設為合併前提交的 SHA。'
    ],
    [
      'If there have been new commits on both your local branch and the remote branch, a merge commit will be created when you {}. This recursive merge is the default merge style when there are two splits in history being brought together. But, you may want history on a branch to be only one line.',
      '如果本機分支和遠端分支都有新提交，執行 {} 時就會建立合併提交。當兩條分岔的歷史線重新合併時，預設會使用遞迴合併方式。不過，你可能希望分支的歷史記錄維持單一直線。'
    ],
    [
      'Using {} does not affect the integrity of the changes or the commits, but it does affect how history looks in the commit parent/child relationship.',
      '使用 {} 不會影響更改或提交的完整性，但會改變歷史記錄中提交的父子關係。'
    ],
    ['{} uploads all local branch commits to the corresponding remote branch.', '{} 會將本地分支的所有提交上傳到對應的遠端分支。'],
    [
      "After you make and commit changes locally, you can share them with the remote repository using {}. Pushing changes to the remote makes your commits accessible to others who you may be collaborating with. This will also update any open pull requests with the branch that you're working on.",
      '在本機修改並建立提交後，可以使用 {} 將更改分享至遠端儲存庫。推送後，協作者便能存取你的提交；你目前分支上已開啟的拉取請求也會一併更新。'
    ],
    [
      '{}: Useful when pushing a new branch, this creates an upstream tracking branch with a lasting relationship to your local branch',
      '{}：推送新分支時很有用，會建立上游追蹤分支，並與本機分支保持連結'
    ],
    ["{}: Publish tags that aren't yet in the remote repository", '{}：發布尚未存在於遠端儲存庫的標籤'],
    [
      'If you are trying to {} but are running into problems, there are a few common solutions.',
      '如果執行 {} 時遇到問題，可以嘗試以下幾種常見解決方法。'
    ],
    [
      "Check what branch you are currently on with {}. If you are working on a protected branch, like {}, you may be unable to push commits directly to the remote. If this happens to you, it's OK! You can fix this a few ways.",
      '使用 {} 檢查當前分支。如果你正在使用 {} 等受保護分支，可能無法直接向遠端推送提交。遇到這種情況也沒關係，可以通過幾種方式解決。'
    ]
  ],
  contextual: [
    [
      'main.font-mktg > .sub-nav-mktg',
      {
        'Git Guides': 'Git 指南',
        Install: '安裝',
        Init: '初始化',
        Clone: '複製',
        Add: '新增',
        Commit: '提交',
        Remote: '遠端儲存庫',
        Status: '狀態',
        Pull: '拉取',
        Push: '推送'
      }
    ],
    ['main.font-mktg', { 'Learn more on Skills': '在 Skills 上進一步了解' }],
    [
      'main > .git-guide, main > .git-guide *',
      {
        Install: '安裝',
        Init: '初始化',
        Add: '新增',
        Commit: '提交',
        Remote: '遠端儲存庫',
        Status: '狀態',
        Pull: '拉取',
        Push: '推送',
        'Git Cheat sheet': 'Git 速查表',
        'Git for Windows installer': 'Git for Windows 安裝程式',
        push: '推送',
        pull: '拉取',
        'changes to a repository and easily collaborate with others.': '儲存庫的變更，並輕鬆與他人協作。',
        'Git can handle merge conflicts, which means that': 'Git 能處理合併衝突，因此',
        "it's OK for multiple people to work on the same file at the same time": '多人可以同時處理同一個檔案',
        ". This opens up the world of development in a way that isn't possible with centralized version control. You have access to the entire project, and if you're working on a branch, you can do whatever you need to and know that your changes are safe.":
          '。這讓你能以集中式版本控制難以實現的方式開發。你可以存取整個專案，並在分支上放心修改。',
        'Speaking of branches, Git offers a lot of flexibility and opportunity for collaboration with branches.':
          '說到分支，Git 讓協作更加靈活，也提供了更多協作方式。',
        'By using branches, developers can make changes in a safe sandbox.': '開發人員可以使用分支，在隔離的環境中安全地修改檔案。',
        "If you make a mistake, it's OK! Commits are immutable, meaning they can't be changed. (":
          '出錯也沒關係！提交是不可變的，建立後就不能修改。（',
        'Note: You': '請注意，你',
        can: '可以',
        'change history, but it will create new replacement commits instead of editing the existing commits. More on that later!':
          '改寫歷史，但這樣會建立新的提交來取代現有提交。後面會詳細介紹！',
        ') This means that if you do make a mistake, even on an important branch, like': '）因此，即使你在重要分支上出了錯，例如',
        ", it's": '，也',
        'You can easily revert that change, or roll back the branch pointer to the commit where everything was fine.':
          '你可以輕鬆撤銷該變更，或將分支指標回復到出錯前的提交。',
        ". It's translated into many languages,": '。它已翻譯成多種語言，',
        ', and a great starting place for the fundamentals on the command line.': '，也是學習命令列基礎知識的好起點。',
        Clone: '複製',
        '(download) a repository that already exists on GitHub, including all of the files, branches, and commits.':
          '（下載）GitHub 上已有的儲存庫，包括其中的所有檔案、分支和提交。',
        "If you're looking for more GitHub-specific technical guidance, check out": '如果你需要更多 GitHub 技術指引，請參閱',
        "GitHub's help documentation": 'GitHub 說明文件',
        'or our': '或觀看我們的',
        'GitHub for Developers series': '面向開發人員的 GitHub 系列',
        'on YouTube.': '（在 YouTube 上）。',
        'Depending on your operating system, you may already have': '依作業系統而異，你的裝置可能已',
        'Git installed': '安裝 Git',
        OK: '沒關係',
        ". But, getting started means more than having the software! To get started, it's important to know the basics of how Git works. You may choose to do the actual work within a terminal, an app like GitHub Desktop, or through GitHub.com. (":
          '。不過，要開始使用 Git，除了安裝軟體，還需要了解它的基本運作原理。你可以在終端機、GitHub Desktop 等應用程式或 GitHub.com 上操作。（',
        'Note: while you can interact with Git through GitHub.com, your experience may be limited. Many local tools can give you access to the most widely used Git functionalities, though only the terminal will give you access to them all.':
          '請注意，雖然可以在 GitHub.com 上操作 Git，但可用功能可能有限。許多本機工具支援常用的 Git 功能，終端機則可使用所有功能。',
        'There are': 'Git 有',
        many: '許多',
        "ways to use Git, which doesn't necessarily make it easier! But, the fundamental Git workflow has a few main steps. You can practice all of these in the":
          '種用法，但選擇多也可能讓人難以入門。Git 的基本工作流程包含幾個主要步驟。你可以在',
        'The main branch is usually called': '主分支通常稱為',
        '. We want to work on': '。我們希望在',
        another: '另一個',
        'branch, so we can make a pull request and make changes safely. To get started, create a branch off of':
          '分支上工作，以便建立拉取請求並安全地變更程式碼。首先，從',
        '. Name it however you\'d like – but we recommend naming branches based on the function or feature that will be the focus of this branch. One person may have several branches, and one branch may have several people collaborate on it – branches are for a purpose, not a person. Wherever you currently "are" (wherever HEAD is pointing, or whatever branch you\'re currently "checked out" to) will be the parent of the branch you create. That means you can create branches from other branches, tags, or any commit! But, the most typical workflow is to create a branch from':
          '建立新分支。你可以自由命名，但建議依這個分支要實作的功能命名。一個人可以維護多個分支，多人也可以在同一個分支上協作。分支是為特定任務建立的。你目前所在的位置（HEAD 指向的位置，或目前檢出的分支）會成為新分支的起點。因此，你可以從其他分支、標籤或任意提交建立分支。最常見的做法是從',
        '– which represents the most current production code.': '建立分支，這裡存放著最新的正式環境程式碼。',
        'To start your': '要開始建立',
        commit: '提交',
        ", you need to let Git know what changes you'd like to include with": '，你需要告訴 Git 這次要包含哪些變更，方法是使用',
        "Once you've saved and staged the changes, you're ready to": '儲存並暫存變更後，就可以',
        'make the commit': '建立提交',
        with: '命令為',
        'So far, if you\'ve made a commit locally, you\'re the only one that can see it. To let others see your work and begin collaboration, you should "push" your changes using':
          '到了這一步，只有你能看到在本機建立的提交。若要讓其他人看到你的工作並開始協作，請使用下列命令推送變更',
        ". If you're pushing from a branch for the first time that you've created locally, you may need to give Git some more information.":
          '。如果是第一次推送在本機建立的分支，可能需要向 Git 提供更多資訊。',
        'tells Git to push the current branch, and create a branch on the remote that matches it with the same name – and also, create a relationship with that branch so that':
          '會讓 Git 推送目前的分支，在遠端儲存庫建立同名分支，並將兩者關聯。這樣，以後只需執行',
        'will be enough information in the future.': '即可。',
        'Sometimes, if there has been a new commit on the branch on the': '有時，如果',
        remote: '遠端',
        ", you may be blocked from pushing. Don't worry! Start with a simple": '分支上有新的提交，推送可能會失敗。不用擔心，先執行',
        'to incorporate the changes on the remote into your own local branch, resolve any conflicts or finish the merge from the remote into the local branch, and then try the push again.':
          '將遠端變更納入你的本機分支，解決衝突或完成合併後，再試一次推送。',
        "Pushing a branch, or new commits, to a remote repository is enough if a pull request already exists, but if it's the first time you're pushing that branch, you should open a new pull request. A pull request is a comparison of two branches – typically":
          '如果已有拉取請求，只需將分支或新的提交推送到遠端儲存庫。如果是第一次推送該分支，則應建立新的拉取請求。拉取請求會比較兩個分支，通常是',
        ', or the branch that the feature branch was created from, and the feature branch. This way, like branches, pull requests are scoped around a specific function or addition of work, rather than the person making the changes or the amount of time the changes will take.':
          '或其他用來建立功能分支的分支，與功能分支本身比較。因此，拉取請求和分支一樣，圍繞特定功能或工作項目展開，與誰負責變更及需要花多久無關。',
        "Once the pull request is open, then the real fun starts. It's important to recognize that pull requests aren't meant to be open when work is":
          '建立拉取請求後，真正的協作才開始。請記住，別等工作',
        finished: '完成',
        '. Pull requests should be open when work is': '了才建立拉取請求。你應該在工作剛',
        beginning: '開始',
        "! The earlier you open a pull request, the more visibility the entire team has to the work that you're doing. When you're ready for feedback, you can get it by integrating tests or requesting reviews from teammates.":
          '時建立！越早建立拉取請求，團隊就越能及時掌握你的進度。需要意見回饋時，你可以整合測試或請隊友審查。',
        'Once you and your team decide that the pull request looks good, you can merge it. By merging, you integrate the feature branch into the other branch (most typically the':
          '當你和團隊都認可拉取請求後，就可以合併了。合併會把功能分支的變更納入另一個分支（通常是',
        'branch). Then,': '分支）。接著，',
        "will be updated with your changes, and your pull request will be closed. Don't forget to delete your branch! You won't need it anymore. Remember, branches are lightweight and cheap, and you should create a new one when you need it based on the most recent commit on the":
          '會更新並納入你的變更，拉取請求也會關閉。記得刪除用完的分支。分支很輕量，建立成本很低。需要時可以根據',
        'branch.': '分支的最新提交建立新的分支。',
        'The best place to practice using Git and GitHub is the': '若要練習使用 Git 和 GitHub 最好的地方是',
        'If you already know Git and need to sign up for a GitHub account, head over to':
          '如果你已經會用 Git，只需註冊 GitHub 帳戶，請前往',
        'Contribute to this article': '參與完善本文',
        'on GitHub.': '（在 GitHub 上）。',
        'Get started with git and GitHub': '開始使用 Git 和 GitHub',
        'Review code, manage projects, and build software alongside 40 million developers.':
          '與 4,000 萬名開發人員一起審查程式碼、管理專案和建置軟體。',
        '. The output will either tell you which version of Git is installed, or it will alert you that':
          '。輸出會顯示已安裝的 Git 版本，或提示',
        "is an unknown command. If it's an unknown command, read further and find out how to install Git.":
          '是未知命令。如果看到此提示，請繼續閱讀，了解如何安裝 Git。',
        "Installing GitHub Desktop will also install the latest version of Git if you don't already have it. With GitHub Desktop, you get a command-line version of Git with a robust GUI. Regardless of if you have Git installed or not, GitHub Desktop offers a simple collaboration tool for Git. You can":
          '如果尚未安裝 Git，安裝 GitHub Desktop 時也會安裝最新版 Git。GitHub Desktop 為 Git 命令列工具提供了功能豐富的圖形介面。無論是否已經安裝 Git，你都能使用 GitHub Desktop 輕鬆協作。你可以',
        'learn more here': '在此了解詳情',
        'Navigate to the latest': '開啟最新的',
        'and download the latest version.': '並下載最新版本。',
        'Once the installer has started, follow the instructions as provided in the': '啟動安裝程式後，請依照',
        'wizard screen until the installation is complete.': '精靈中的說明完成安裝。',
        Type: '輸入',
        'to verify Git was installed.': '以確認 Git 已安裝。',
        'is a popular and recommended resource for downloading Git for Windows. The advantage of downloading Git from':
          '是下載 Windows 版 Git 的常用來源，也值得推薦。從',
        'is that your download automatically starts with the latest version of Git included with the recommended command prompt,':
          '下載時，會自動開始下載最新版 Git，並附帶推薦的命令列工具',
        '. The download source is the same': '。下載來源與',
        'as referenced in the steps above.': '（上文步驟所列）相同。',
        'GitHub integration is provided through the': '透過下列延伸模組可整合 GitHub',
        'GitHub Pull Requests and Issues extension': 'GitHub Pull Requests and Issues 延伸模組',
        "Once you've installed the": '安裝',
        ", you'll need to sign in. Follow the prompts to authenticate with GitHub and return to VS Code.":
          '後，需要登入。請依照提示透過 GitHub 驗證身分，然後返回 VS Code。',
        'Note: You can perform actions like, you can search for and clone a repository from GitHub using the Git: Clone command in the Command Palette (Ctrl+Shift+P) or by using the Clone Repository button in the Source Control view (available when you have no folder open).':
          '請注意，你可以透過命令面板（Ctrl+Shift+P）中的「Git: Clone」命令搜尋並複製 GitHub 儲存庫。尚未開啟任何資料夾時，也可以使用原始檔控制檢視中的「複製儲存庫」按鈕。',
        'Learn more here': '在此了解詳情',
        'Install Git on Mac': '在 Mac 上安裝 Git',
        'Install Git From an Installer': '使用安裝程式安裝 Git',
        'macOS Git Installer': 'macOS 版 Git 安裝程式',
        'is a popular and recommended resource for downloading Git on a Mac. The advantage of downloading Git from':
          '是下載 Mac 版 Git 的常用來源，也值得推薦。從',
        'is that your download automatically starts with the latest version of Git. The download source is the same':
          '下載時，會自動開始下載最新版 Git。下載來源與',
        'Install Git from Homebrew': '使用 Homebrew 安裝 Git',
        'is a popular package manager for macOS. If you already have Homebrew installed, you can follow the below steps to install Git:':
          '是 macOS 上常用的套件管理工具。如果你已經安裝 Homebrew，可以依照下列步驟安裝 Git：',
        'Install Git on Linux': '在 Linux 上安裝 Git',
        'Note: You can download the proper Git versions and read more about how to install on specific Linux systems, like installing Git on Ubuntu or Fedora,':
          '請注意，關於如何在 Ubuntu 或 Fedora 等特定 Linux 發行版本上安裝 Git，請參閱',
        "in git-scm's documentation": 'git-scm 文件，其中也提供對應的 Git 版本供下載',
        'Other Methods of Installing Git': '安裝 Git 的其他方法',
        'Looking to install Git via the source code?': '想從原始程式碼安裝 Git 嗎？',
        'You can see all of the options with': '若要查看所有選項請參閱',
        "git-scm's documentation": 'git-scm 文件',
        vs: '與',
        ': One Person Starting a New Repository Locally': '：在本機獨立建立新儲存庫',
        ': The Remote Already Exists': '：遠端儲存庫已存在',
        'If the repository already exists on a remote, you would choose to': '如果遠端儲存庫已經存在，應使用',
        not: '而不是',
        'If you create a remote repository first with the intent of moving your project to it later, you may have a few other steps to follow. If there are no commits in the remote repository, you can follow the steps above for':
          '如果先建立遠端儲存庫，打算稍後再將專案移入其中，可能還需要執行幾個步驟。如果遠端儲存庫還沒有提交，可以依照上文的方法執行',
        '. If there are commits and files in the remote repository but you would still like it to contain your project files,':
          '。如果遠端儲存庫已有提交和檔案，而你仍希望把專案檔案放進去，請先複製',
        "that repository. Then, move the project's files into that cloned repository.": '該儲存庫。接著，將專案檔案移入複製後的儲存庫。',
        'to create a history that makes sense for the beginning of your project. Then, your team can interact with the repository without':
          '來建立合適的專案初始歷史。之後，團隊成員也可以使用該儲存庫，無需再次執行',
        'again.': '。',
        'Existing Folder': '現有資料夾',
        'The default behavior of': '在預設情況下',
        'is to transform the current directory into a Git repository. For an existing project to become a Git repository, navigate into the targeted root directory. Then, run':
          '會將目前目錄初始化為 Git 儲存庫。若要將現有專案轉為 Git 儲存庫，請先進入專案的根目錄，再執行',
        'Or, you can create a new repository in a directory in your current path. Use': '也可以在目前路徑下的某個目錄中建立儲存庫。使用',
        'and specify which directory to turn into a Git repository.': '並指定要初始化為 Git 儲存庫的目錄。',
        'Gone Wrong': '出錯',
        'in the wrong directory': '在錯誤的目錄中執行',
        Running: '執行',
        'in the wrong place will create unintended repositories. You may have noticed strange error messages when using Git. Maybe you suspect that another parent directory is also a Git repository.':
          '時選錯目錄會建立額外的儲存庫。你可能會看到 Git 報出異常錯誤，也可能懷疑某個上層目錄也是 Git 儲存庫。',
        'To fix this, you first need to track down which directory is the unintended repository. Use':
          '若要解決此問題，請先找出被意外初始化為儲存庫的目錄。使用',
        'to see if the current directory is tracked by Git. If it is, you can either run': '檢查 Git 是否追蹤目前目錄。如果是，可以執行',
        'and look for an otherwise hidden': '查看是否存在隱藏的',
        'directory.': '目錄。',
        "If you don't see it, navigate one level up in the directory structure with": '如果沒找到，就往上進入一層目錄，使用',
        'again in combination with': '再搭配',
        '. Repeat this until you find the': '。重複操作，直到找到',
        'Once you find the': '找到',
        "directory, and you are sure that you don't want that to be a Git repository, use": '目錄後，如果確認不需要該 Git 儲存庫，請使用',
        '. This will remove the': '。這樣會移除',
        'directory, effectively un-initializing that repository. Run': '目錄，從而撤銷該儲存庫的初始化。再次執行',
        'again to confirm that Git is no longer tracking any of these files. (It could be possible that multiple layers of':
          '確認 Git 已不再追蹤這些檔案。（可能存在多層',
        'directories are present.)': '目錄。）',
        'Return to your working repository, the one that you': '回到你正在工作的儲存庫，也就是你',
        expect: '希望',
        'to be under version control. Things should be working as expected.': '納入版本控制的目錄。現在應該可以正常運作了。',
        ': Clone (download) a repository that already exists on GitHub, including all of the files, branches, and commits.':
          '：複製（下載）GitHub 上已有的儲存庫，包括所有檔案、分支和提交。',
        ': Add a remote so you can collaborate with others on a newly initialized repository.':
          '：新增一個遠端儲存庫，便於與他人協作開發剛初始化的儲存庫。',
        ': When pushing a branch for the first time, this type of push will configure the relationship between the remote and your local repository so that you can use':
          '：第一次推送分支時，此命令會建立本機儲存庫與遠端儲存庫的追蹤關係，日後使用',
        'with no additional options in the future.': '時無需再指定選項。',
        'test and deploy as needed from the branch': '視需要從該分支測試和部署',
        'merge into the': '合併到',
        ': Clone a repository but without the ability to edit any of the files. This includes the refs or branches. You may want to use this if you are trying to create a secondary copy of a repository on a separate remote and you want to match all of the branches. This may occur during configuration using a new remote for your Git hosting, or when using Git during automated testing.':
          '：複製一個儲存庫，但無法編輯其中的檔案，包括參照或分支。如果要在另一個遠端位置儲存副本並保持所有分支一致，可以使用此選項。例如，更換 Git 託管的遠端儲存庫或在自動化測試中使用 Git 時。',
        ': After the clone is created, initialize and clone submodules within based on the provided pathspec (or all submodules if no pathspec is given). This may be a good option if you are cloning a repository that you know to have submodules, and you will be working with those submodules as dependencies in your local development.':
          '：複製完成後，依照指定的路徑規格初始化並複製子模組。未指定路徑時，會處理所有子模組。如果儲存庫含有子模組，而且本機開發依賴這些子模組，此選項很實用。',
        'You can see all of the many options with': '若要查看所有可用選項請參閱',
        'Examples of': '範例',
        'The most common usage of cloning is to simply clone a repository. This is only done once, when you begin working on a project, and would follow the syntax of':
          '最常見的用法是直接複製整個儲存庫。這通常只在開始參與專案時執行一次，語法為',
        'A Branch': '指定分支',
        ': By default,': '：在預設情況下，',
        'will create remote tracking branches for all of the branches currently present in the remote which is being cloned. The only local branch that is created is the default branch.':
          '會為被複製儲存庫中的每個遠端分支建立遠端追蹤分支，但只為預設分支建立本機分支。',
        'But, maybe for some reason, you would like to': '不過，有時你可能想',
        only: '只',
        'get a remote tracking branch for one specific branch, or clone one branch which': '為某個分支建立遠端追蹤分支，或複製一個',
        "isn't": '並非',
        'the default branch. Both of these things happen when you use': '預設分支的分支。這兩種情況都可以使用',
        'This will create a clone that only has commits included in the current line of history. This means no other branches will be cloned. You can specify a certain branch to clone, but the default branch, usually':
          '這樣複製後只會保留目前歷史線上的提交，其他分支不會被複製。可以指定要複製的分支，預設選取預設分支，通常是',
        ', will be selected by default.': '。',
        'To clone one specific branch, use:': '若要複製某個分支，請使用：',
        'Cloning only one branch does not add any benefits unless the repository is very large and contains binary files that slow down the performance of the repository. The recommended solution is to optimize the performance of the repository before relying on single branch cloning strategies.':
          '只有當儲存庫非常大且含有拖慢操作的二進位檔案時，只複製一個分支才有益處。建議先最佳化儲存庫效能，再考慮單分支複製。',
        'With SSH': '透過 SSH',
        'Depending on how you authenticate with the remote server, you may choose to clone using SSH.':
          '依照你在遠端伺服器上的身分驗證方式，可以選擇透過 SSH 複製。',
        'If you choose to clone with SSH, you would use a specific SSH path for the repository instead of a URL. Typically, developers are authenticated with SSH from the machine level. This means that you would probably clone with HTTPS or with SSH – not a mix of both for your repositories.':
          '如果選擇透過 SSH 複製，需要使用儲存庫的 SSH 位址。通常會在開發裝置上完成 SSH 驗證，因此你的儲存庫通常會統一透過 HTTPS 或 SSH 複製。',
        ': This shows the existing branches in your local repository. You can also use': '：顯示本機儲存庫中現有的分支。你也可以使用',
        'to create a branch from your current location, or': '從目前位置建立分支，或使用',
        'to see all branches, both the local ones on your machine and the remote tracking branches stored from the last':
          '查看所有分支，包括本機分支和上次從遠端儲存庫執行',
        'from the remote.': '時記錄的遠端追蹤分支。',
        'There are some operations with': '你有時會用到',
        ', like': '相關命令，例如',
        ', that you may use occasionally.': '。',
        ': List the current remotes associated with the local repository': '：列出與本機儲存庫關聯的遠端儲存庫',
        ': Add a remote': '：新增遠端儲存庫',
        ': Remove a remote': '：移除遠端儲存庫',
        'If you try running': '如果執行',
        "in your repositories, you'll probably see something called": '，你可能會在儲存庫中看到一個名為',
        '. You may notice': '。你在 Git 的許多訊息裡都可能看到',
        'in many messages from Git.': '。',
        "is the human-friendly name for the URL that the remote repository is stored at. It's like a key-value pair, and":
          '是遠端儲存庫 URL 的易讀名稱。兩者類似於索引鍵與值的配對，',
        'is the default.': '是預設名稱。',
        "In this case, it's common to create and clone a fork. Then, the default remote would be":
          '這時，通常先建立分叉，再將它複製到本機。這份分叉的預設遠端儲存庫名為',
        ", in reference to the fork. To make it easier to pull any changes to update the local copy of the fork from the original repository, many people add the original repository as a remote also. It's typical to name this remote":
          '。為了便於從原儲存庫拉取變更、更新本機副本，許多人也會將原儲存庫新增為另一個遠端儲存庫，通常命名為',
        'Branches and the remote': '分支與遠端儲存庫',
        'Remote tracking branches': '遠端追蹤分支',
        'If you run': '如果執行',
        'in your repository, you will notice a long list of branches. The branches that (by default) appear in red are the':
          '，你會在儲存庫中看到一長串分支。預設情況下，以紅色顯示的是',
        'remote tracking branches': '遠端追蹤分支',
        '. These branches are read-only copies of the branches on the remote. These update every time you run':
          '。這些分支是遠端分支的唯讀副本，每次執行下列命令時都會更新',
        'Local working branches': '本機工作分支',
        'When you run': '執行',
        ', you will also see the local working branches. These can be linked with branches on the remote, or they could exist with no remote counterpart.':
          '時，你還會看到本機工作分支。這些分支可以與遠端分支關聯，也可以沒有對應的遠端分支。',
        'When in doubt, run': '有疑問時，執行',
        '. This is': '。這',
        always: '總是',
        'a good idea. The': '是個好辦法',
        "command only outputs information, it won't modify commits or changes in your local repository.":
          '命令只顯示資訊，不會修改本機儲存庫裡的提交或變更。',
        'If changed files are staged or not': '變更過的檔案是否已暫存',
        ': Give output in short format': '：以簡短格式顯示結果',
        'updates the remote branch with local commits. It is one of the four commands in Git that prompts interaction with the remote repository. You can also think of':
          '會用本機提交更新遠端分支。它是 Git 中與遠端儲存庫互動的四個命令之一。也可以把',
        as: '理解為',
        update: '更新',
        publish: '發佈',
        'By default,': '預設情況下，',
        'only updates the corresponding branch on the remote. So, if you are checked out to the':
          '只更新對應的遠端分支。例如，如果你已檢出',
        'branch when you execute': '分支那麼執行',
        ', then only the': '時，只會更新遠端儲存庫的',
        "branch will be updated. It's always a good idea to use": '分支。建議先用',
        'to see what branch you are on before pushing to the remote.': '確認目前分支，然後再推送到遠端儲存庫。',
        "As best practice, it's important to run the": '建議執行',
        'command before you push any new changes to the remote branch. This will update your local branch with any new changes that may have been pushed to the remote from other contributors. Pulling before you push can reduce the amount of merge conflicts you create on GitHub – allowing you to resolve them locally before pushing your changes to the remote branch.':
          '後再向遠端分支推送變更。它會將其他協作者推送到遠端的變更同步到本機分支。先拉取再推送有助於減少 GitHub 上的合併衝突，讓你可以在本機解決衝突。',
        ': Force a push that would otherwise be blocked, usually because it will delete or overwrite existing commits':
          '：強制執行原本會被阻擋的推送。這通常會刪除或覆寫既有提交',
        '(Use with caution!)': '（請謹慎使用！）',
        ': Push all branches': '：推送所有分支',
        'Create and checkout to a new branch from your current commit:': '從目前提交建立新分支，並切換到該分支：',
        'Then, push the new branch up to the remote:': '然後，將新分支推送到遠端儲存庫：',
        'Accidentally committed to the wrong branch': '誤提交到其他分支',
        'Checkout to the branch that you intended to commit to:': '切換到原本要提交的分支：',
        'Merge the commits from the branch that you': '把你',
        did: '實際',
        'accidentally commit to:': '誤提交到的分支中的提交合併過來：',
        'Push your changes to the remote:': '將變更推送到遠端儲存庫：',
        'Fix the other branch by checking out to that branch, finding what commit it': '再修正另一個分支。切換到該分支，找出它',
        should: '應該',
        'be pointed to, and using': '指向的提交，然後使用',
        'to correct the branch pointer': '修正分支指標',
        'is an important command – without it, no': '是一條重要命令。沒有它，任何',
        'would ever do anything. Sometimes,': '都不會生效。有時，',
        'can have a reputation for being an unnecessary step in development. But in reality,': '被認為是開發中的多餘步驟。實際上，',
        'is an important and powerful tool.': '是一項重要且強大的工具。',
        'allows you to shape history without changing how you work.': '讓你無需改變工作方式，就能整理提交歷史。',
        "As you're working, you change and save a file, or multiple files. Then, before you commit, you must":
          '工作時，你會修改並儲存一個或多個檔案。在提交之前，你必須執行',
        '. This step allows you to choose what you are going to commit. Commits should be logical, atomic units of change – but not everyone works that way. Maybe you are making changes to files that':
          '。這一步讓你選擇要提交的內容。每次提交應是一組完整、不可再分的邏輯變更，但人們未必都按這種方式工作。你可能正在修改一些本身',
        "aren't": '並不構成',
        'logical or atomic units of change.': '獨立邏輯單元的檔案。',
        'allows you to systematically shape your commits and your history anyway.': '仍能協助你有條理地組織每次提交和提交歷史。',
        'What Does Git Add Do?': 'git add 有什麼作用？',
        'This means if you': '也就是說如果你使用',
        'a deleted file the': '處理已刪除的檔案那麼',
        deletion: '這次刪除',
        'is staged for commit. The language of "add" when you\'re actually "deleting" can be confusing. If you think or use':
          '會被暫存以便提交。實際在刪除檔案，卻用了「新增」命令，容易讓人困惑。若改用',
        'in place of': '來代替',
        ', the reality of what is happening may be more clear.': '，就更容易理解實際發生了什麼。',
        "go together hand in hand. They don't work when they aren't used together. And, they both work best when used thinking of their joint functionality.":
          '需要搭配使用，才能發揮各自的作用。理解它們如何協作，能更好地使用這兩個命令。',
        'usually fits into the workflow in the following steps:': '通常按以下步驟納入工作流程：',
        'Add the files or segments of code that should be included in the next commit:': '暫存應納入下一次提交的檔案或程式碼片段：',
        'But,': '不過，',
        'could also be used like:': '也可以這樣使用：',
        'Add only one file, or one part of the changed file:': '只暫存一個檔案，或已修改檔案的一部分：',
        'Commit the first set of changes:': '提交第一組變更：',
        'Add another file, or another part of the changed file:': '暫存另一個檔案，或已修改檔案的另一部分：',
        'Commit the second set of changes:': '提交第二組變更：',
        '(Repeat as necessary)': '（按需重複）',
        'All Files': '所有檔案',
        'Poorly thought out history': '缺乏規劃的提交歷史',
        'Accidentally staging and committing files': '意外暫存和提交檔案',
        "By using an option to add all files at once, you may accidentally stage and commit a file. Most common flags don't add files tracked in the":
          '如果選擇一次暫存所有檔案，可能會誤將某些檔案暫存並提交。大多數常用選項都不會暫存',
        'file. But, any file not listed in the': '中列出的檔案。但任何未列入',
        'file will be staged and committed. This applies to large binary files, and files containing sensitive information like passwords or authentication tokens.':
          '的檔案都會被暫存並提交，其中可能包括大型二進位檔案，以及包含密碼或驗證權杖等敏感資訊的檔案。',
        'Deciding to stage all files': '何時暫存所有檔案',
        "If the time is right to stage all files, there are several commands that you can choose from. As always, it's very important to know what you are staging and committing.":
          '需要暫存所有檔案時，可以從多個命令中選擇。無論如何，都應確認自己要暫存和提交的內容。',
        ': stages all files, including new, modified, and deleted files, including files in the current directory':
          '：暫存所有新增、修改和刪除的檔案，包括目前目錄中的檔案',
        'in higher directories that still belong to the same git repository': '同一 Git 儲存庫的上層目錄中的檔案',
        ': adds the entire directory recursively, including files whose names begin with a dot':
          '：遞迴暫存整個目錄，包括名稱以點號開頭的檔案',
        ': stages modified and deleted files only, NOT new files': '：只暫存修改和刪除的檔案，略過新檔案',
        Command: '命令',
        'New files': '新檔案',
        'Modified files': '已修改的檔案',
        'Deleted files': '已刪除的檔案',
        'Files with names beginning with a dot': '名稱以點號開頭的檔案',
        'Current directory': '目前目錄',
        'Higher directories': '上層目錄',
        'A Folder or Specific File': '指定資料夾或檔案',
        ': Stage all changes to all files within a directory titled': '：暫存指定目錄內所有檔案的變更。目錄名稱為',
        ': Stage all changes within the': '：暫存',
        file: '檔案中的所有變更',
        'Undo Added Files': '取消檔案暫存',
        'Before undoing a': '取消',
        ', you should first be sure that you won\'t lose any work. There\'s no way to "revert" an add in the same way you can revert a commit, but you can move the files out of the staging area.':
          '前，請先確認不會遺失工作成果。你無法像撤銷提交那樣取消一次暫存，但可以將檔案移出暫存區。',
        'For example, if you have a staged file, and then you make more changes to that file in your working directory. Now, the versions in your working directory and your staging area are different. If you take action to remove the changed version of the file from the staging area, the changes that were in your working directory':
          '例如，你先暫存了某個檔案，然後又在工作目錄中繼續修改它。此時，工作目錄和暫存區中的版本不同。如果將該檔案的修改版本移出暫存區，先前已在工作目錄中修改',
        'but not': '但尚未',
        'staged will be overwritten.': '暫存的變更將被覆寫。',
        'To avoid this, first stage all changes, then unstage them together, or commit the changes and reset back before the commit happened.':
          '為避免這種情況，請先暫存所有變更，再一併取消暫存，或先提交變更，再重設到該次提交之前。',
        Using: '使用',
        'to undo': '取消',
        'is a flexible and powerful command. One of its many use cases is to move changes': '是一個靈活而強大的命令。它的用途之一是將變更',
        out: '移出',
        'of the staging area. To do this, use the "mixed" level of reset, which is the default.':
          '暫存區。為此，請使用預設的 mixed 重設模式。',
        "To move staged changes from the staging area to the working directory without affecting committed history, first make sure that you don't have any additional changes to the files in question as mentioned above. Then, type":
          '要在保留提交歷史的情況下，將變更從暫存區移回工作目錄，請先按前文所述確認相關檔案沒有其他變更，再輸入',
        '(aka': '（也可以用',
        ': Records file snapshots permanently in version history.': '：將檔案快照永久記錄在版本歷史中。',
        'creates a commit, which is like a snapshot of your repository. These commits are snapshots of your entire repository at specific times. You should make new commits often, based around logical units of change. Over time, commits should tell a story of the history of your repository and how it came to be the way that it currently is. Commits include lots of metadata in addition to the contents and message, like the author, timestamp, and more.':
          '會建立一次提交，相當於為儲存庫拍下一張快照。每次提交都會記錄整個儲存庫在某個時間點的狀態。應經常提交，以一組相關變更為單位逐步記錄。久而久之，這些提交應能說明儲存庫如何演變成現在的樣子。除了變更內容和提交訊息，提交還會記錄作者、時間戳記等中繼資料。',
        "By using commits, you're able to craft history intentionally and safely. You can make commits to different branches, and specify exactly what changes you want to include. Commits are created on the branch that you've currently checked out to (wherever HEAD is pointing) so it's always a good idea to run":
          '有條理地提交，可以安全地組織專案歷史。你可以向不同的分支提交，並準確指定每次要包含的變更。提交會記錄在目前檢出的分支上，也就是 HEAD 所指的位置，因此最好在提交前執行',
        "before making a commit, to check that you're checked out to the branch that you intend to be. Before you commit, you will need to stage any new changes that you'd like to include in the commit using":
          '，確認目前分支就是你打算提交的分支。提交前，還需要暫存要納入的新變更，方法是使用',
        "Commits have two phases to help you craft commits properly. Commits should be logical, atomic units of change that represent a specific idea. But, not all humans work that way. You may get carried away and end up solving two or three problems before you remember to commit! That's OK – Git can handle that. Once you're ready to craft your commits, you'll use":
          '提交分為兩個階段，以便有條理地組織變更。每次提交應是一組完整、不可再分的邏輯變更，表達一個明確的意圖。但實際工作時，你可能一口氣解決了兩三個問題才想起提交。沒關係，Git 可以處理。準備組織這些提交時，就可以使用',
        'to specify the files that you\'d like to "stage" for commit. Without adding any files, the command':
          '，指定要暫存以便提交的檔案。如果沒有暫存任何檔案，命令',
        "won't work. Git only looks to the staging area to find out what to commit. Staging, or adding, files, is possible through the command line, and also possible with most Git interfaces like GitHub Desktop by selecting the lines or files that you'd like to stage.":
          '將不會生效。Git 只根據暫存區中的內容來決定要提交什麼。你既可以在命令列暫存檔案，也可以在 GitHub Desktop 等 Git 介面裡選擇要暫存的行或檔案。',
        'You can also use a handy command,': '還可以用一個方便的命令',
        ", to walk through the changes and separate them, even if they're in the same file.":
          '，逐一查看並拆分變更，即使它們都在同一個檔案中。',
        'How to Use Git Commit': '如何使用 git commit',
        'Common usages and options for Git Commit': 'git commit 的常見用法和選項',
        ": This starts the commit process, but since it doesn't include a": '：啟動提交流程。由於沒有指定用於附帶提交訊息的',
        "flag for the message, your default text editor will be opened for you to create the commit message. If you haven't configured anything, there's a good chance this will be VI or Vim. (To get out, press Esc, then":
          '選項，Git 會開啟預設文字編輯器，讓你撰寫提交訊息。如果從未設定過，預設編輯器很可能是 VI 或 Vim。（要離開，請按 Esc，再輸入',
        ', and then Enter. :wink:)': '，然後按 Enter。😉）',
        ': This starts the commit process, and allows you to include the commit message at the same time.':
          '：啟動提交流程，並允許同時附帶提交訊息。',
        ': In addition to including the commit message, this option allows you to skip the staging phase. The addition of':
          '：除了允許附帶提交訊息，這個用法還可以略過暫存步驟。加上',
        "will automatically stage any files that are already being tracked by Git (changes to files that you've committed before).":
          '後，Git 會自動暫存已追蹤的檔案，也就是先前提交過的檔案裡的變更。',
        ': Replaces the most recent commit with a new commit. (More on this later!)': '：取代最近的一次提交。（後面會再介紹！）',
        'To see all of the possible options you have with': '如需瞭解',
        ', check out': '的所有選項，請參閱',
        "Git's documentation": 'Git 文件',
        'How to Undo Commits in Git': '如何在 Git 中撤銷提交',
        'If you are "undoing" a commit that exists on the remote, you could create big problems for your collaborators':
          '撤銷遠端儲存庫已有的提交，可能給協作者帶來嚴重問題',
        'Undoing a commit on work that you only have locally is much safer': '撤銷僅在本機的提交要安全得多',
        'What can go wrong while changing history?': '修改提交歷史可能引發哪些問題？',
        'Changing history for collaborators can be problematic in a few ways. Imagine – You and another collaborator have the same repository, with the same history. But, they make a change that':
          '改寫協作中的專案歷史可能導致幾個問題。假設你和另一位協作者有同一個儲存庫，且歷史相同。但對方做了一項變更，',
        deletes: '刪除了',
        'the most recent commit. They continue new commits from the commit directly before that. Meanwhile, you keep working':
          '最近的提交，並從被刪除提交的前一次提交繼續建立提交。與此同時，你仍然以',
        "the commit that the collaborator tried to delete. When they push, they'll have to 'force push', which should show to them that they're changing history.":
          '對方試圖刪除的那次提交為基礎繼續工作。對方推送時，必須強制推送，這應該會提醒他們正在改寫歷史。',
        'What do you think will happen when you try to push?': '你認為接下來自己推送時會發生什麼？',
        'In dramatic cases, Git may decide that the histories are too different and the projects are no longer related. This is uncommon, but a big problem.':
          '在極端情況下，Git 可能會判定兩條歷史差異過大，兩個專案已經沒有關聯。這很少見，但後果嚴重。',
        'The most common result is that your': '最常見的結果是你的',
        'would return the "deleted" commit to a shared history. (First, you would':
          '會讓「已刪除」的提交重新出現在共享歷史中。（如果你們在同一分支工作，你需要先執行',
        'if you were working on the same branch, and then merge, but the results would be the same.) This means that whatever was so important to delete is now back in the repository. A password, token, or large binary file may return without ever alerting you.':
          '再合併，但結果相同。）這意味著原本必須刪除的內容又回到了儲存庫。密碼、權杖或大型二進位檔案都可能悄悄回來，而你完全沒有察覺。',
        'is the safest way to change history with Git. Instead of deleting existing commits,':
          '是在 Git 中調整歷史的最安全方式。它不會刪除已有提交',
        'looks at the changes introduced in a specific commit, then applies the inverse of those changes in a new commit. It functions as an "undo commit" command, without sacrificing the integrity of your repository\'s history.':
          '會查看指定提交引入了哪些變更，再建立一次提交來反向套用這些變更。它相當於「撤銷提交」命令，同時保留儲存庫歷史的完整性。',
        "is always the recommended way to change history when it's possible": '在可行的情況下，始終是變更歷史的建議方式',
        'Sometimes, a commit includes sensitive information that actually needs to be deleted.': '有時，提交包含確實需要刪除的敏感資訊。',
        'is a very powerful command that may cause you to lose work. By resetting, you move the':
          '是一個功能強大的命令，使用時可能導致工作成果遺失。重設會將',
        'pointer and the branch pointer to another point in time – maybe making it seem like the commits in between never happened! Before using':
          '指標和分支指標移到另一個時間點，彷彿中間的提交從未發生過。使用',
        'Make sure to talk with your team about any shared commits': '請務必與團隊溝通所有涉及的共享提交',
        'Research the three types of reset to see which is right for you (--soft, --mixed, --hard)':
          '瞭解三種重設模式，並選擇適用的一種（--soft、--mixed、--hard）',
        "Commit any work that you don't want to be lost intentionally – work that is committed can be gotten back, but uncommitted work cannot":
          '提交任何希望保留的工作成果。已提交的變更可以找回，未提交的則無法復原',
        'Updating Commits With Git Commit Amend': '使用 git commit --amend 修改提交',
        While: '雖然',
        'does change history, it only changes the most recent commit on your current branch. This can be an extremely useful command for commits that:':
          '會改寫歷史，但只會修改目前分支上最近的一次提交。在下列情況下非常有用：',
        "Haven't been pushed to the remote yet": '提交尚未推送到遠端儲存庫',
        'Have a spelling error in the commit message': '提交訊息中有拼字錯誤',
        "Don't contain the changes that you'd like to contain": '提交遺漏了要包含的變更',
        'Examples of Git Commit': 'git commit 範例',
        'Related commands': '相關命令',
        'is one of the 4 remote operations within Git. Without running': '是 Git 的四種遠端操作之一。如果不執行',
        ', your local repository will never be updated with changes from the remote.': '，本機儲存庫就不會收到遠端儲存庫的更新。',
        "should be used every day you interact with a repository with a remote, at the minimum. That's why":
          '至少應在每天使用帶遠端儲存庫的專案時執行一次。因此，',
        'is one of the most used Git commands.': '是最常用的 Git 命令之一。',
        ', a combination of': '結合了',
        ", updates some parts of your local repository with changes from the remote repository. To understand what is and isn't affected by":
          '，用遠端儲存庫的變更更新本機儲存庫的一部分。若要瞭解',
        ', you need to first understand the concept of remote tracking branches. When you clone a repository, you clone one working branch,':
          '會影響哪些內容，先要理解遠端追蹤分支。複製儲存庫時，會複製一個工作分支',
        ', and all of the remote tracking branches.': '以及所有遠端追蹤分支。',
        'updates the remote tracking branches.': '會更新遠端追蹤分支。',
        'will update your current branch with any new commits on the remote tracking branch.': '會用遠端追蹤分支中的新提交更新目前分支。',
        'However, you may want to use': '不過，有時你可能想改用',
        'instead. One reason to do this may be that you expect conflicts. Conflicts can occur in this way if you have new local commits and new commits on the remote. Just like a merge conflict that would happen between two different branches, these two different lines of history could contain changes to the same parts of the same file. If you first operate':
          '。例如，你預期可能會發生衝突。若本機和遠端各有新提交，兩段不同的歷史就可能修改了同一檔案的同一處內容，就像合併兩個不同分支時一樣。如果先執行',
        ", the merge won't be initiated, and you won't be prompted to solve the conflict. This gives you the flexibility to resolve the conflict later without the need for network connectivity.":
          '，Git 不會啟動合併，也不會要求立即解決衝突。之後即使沒有網路，你也可以在方便時處理這些衝突。',
        'Another reason you may want to run': '還有一個執行',
        'is to update to all remote tracking branches before losing network connectivity. If you run':
          '的理由，是在網路中斷前更新所有遠端追蹤分支。若先執行',
        ', and then later try to run': '，再嘗試執行',
        'without any network connectivity, the': '且當時沒有網路連線，那麼',
        'portion of the': '這一步在',
        'operation will fail.': '操作中將會失敗。',
        'Common usages and options for': '常見用法和選項',
        ': Update your local working branch with commits from the remote,': '：用遠端提交更新本機工作分支，',
        'update all remote tracking branches.': '更新所有遠端追蹤分支。',
        ': Fetch': '：擷取',
        all: '所有',
        'remotes – this is handy if you are working on a fork or in another use case with multiple remotes.':
          '遠端儲存庫的更新。處理分叉或其他多個遠端儲存庫的情境時，這個選項很方便。',
        'Working on a Branch': '在分支上工作',
        "If you're already working on a branch, it is a good idea to run": '如果已經在某個分支上工作，最好先執行',
        "before starting work and introducing new commits. Even if you take a small break from development, there's a chance that one of your collaborators has made changes to your branch. This change could even come from updating your branch with new changes from":
          '再開始工作和建立新提交。即使只是短暫離開，協作者也可能已在該分支上做了變更，也可能從下列分支同步了新變更',
        'It is always a good idea to run': '最好執行',
        '– especially before': '尤其是在執行',
        '. Changes that are not committed can be overwritten during a': '之前。未提交的變更可能會在執行',
        '. Or, they can block the': '時被覆寫，也可能阻止',
        'from executing. If you have files that are changed, but not committed, and the changes on the remote also change those same parts of the same file, Git must make a choice. Since they are not committed changes, there is no possibility for a merge conflict. Git will either overwrite the changes in your working or staging directories, or the':
          '階段執行。若本機檔案有未提交的變更，遠端變更又涉及同一檔案的同一處內容，Git 就必須作出選擇。由於本機變更尚未提交，Git 無法透過合併衝突來處理。Git 可能覆寫工作目錄或暫存區中的變更，也可能導致',
        'will not complete, and you will not be able to include any of the updates from the remote.':
          '無法完成，因而無法納入遠端的任何更新。',
        Keep: '保持',
        'up to date': '為最新狀態',
        "For example, let's say you have cloned a repository. After you clone, someone merges a branch into main. Then, you'd like to create a new branch to do some work. If you create your branch off of":
          '例如，你複製了一個儲存庫。之後有人將一個分支合併到 main。你現在想建立分支處理工作。如果你從',
        before: '之前',
        operating: '執行',
        ', your branch will not have the most recent changes. You could accidentally introduce a conflict or duplicate changes. By running':
          '，你的分支就不會包含最新的變更，可能意外引入衝突或重複修改。如果先執行',
        'before you create a branch, you can be sure that you will be working with the most recent information.':
          '再建立分支，就能確保以最新內容為基礎工作。',
        'Undo A': '復原',
        'To do this, you will need to': '為此，需要執行',
        'to the commit you made': '回到',
        'you merged. You can find this commit by searching the': '合併時建立的那個提交。你可以透過搜尋下列記錄來找到該提交',
        '. The reflog is a log of every place that HEAD has pointed – every place that you have ever been checked out to. This reflog is only kept for 30 to 90 days, depending on the commit, and is only stored locally.':
          '。參照記錄記載 HEAD 曾經指向的所有位置，也就是你曾檢出過的位置。它僅儲存在本機，並依不同提交保留 30 至 90 天。',
        "(The reflog is a great reason not to delete a repository if you think you've made a mistake!)":
          '（如果懷疑自己操作失誤，請先查看參照記錄，保留儲存庫，以便復原工作。）',
        Force: '強制',
        'to Overwrite Local Files': '覆寫本機檔案',
        'If you have made commits locally that you regret, you may want your local branch to match the remote branch without saving any of your work. This can be done using':
          '如果後悔在本機建立了某些提交，希望本機分支與遠端分支一致，可以放棄本機修改並使用',
        '. First, make sure you have the most recent copy of that remote tracking branch by fetching.':
          '。先執行擷取操作，確保遠端追蹤分支已更新到最新狀態。',
        'ex:': '例如：',
        'Then, use': '接著使用',
        'to move the HEAD pointer and the current branch pointer to the most recent commit as it exists on that remote tracking branch.':
          '，將 HEAD 和目前分支的指標移動到該遠端追蹤分支的最新提交。',
        '_Note: You can find the remotes with': '注意：可使用',
        ', and see all available remote tracking branches with': '查看遠端儲存庫，再使用',
        'with Rebase': '並重定基底',
        'You can update your local working branch with commits from the remote, but rewrite history so any local commits occur after all new commits coming from the remote, avoiding a merge commit.':
          '你可以將遠端提交更新到本機工作分支，並改寫歷史，讓本機提交全部排在遠端的新提交之後，從而避免建立合併提交。',
        'This is done with': '使用下列命令',
        'to see all branches, both the local ones on your machine, and the remote tracking branches stored from the last':
          '查看所有分支，包括本機分支和上次執行下列命令後記錄的遠端追蹤分支',
        'Git Guide': 'Git 指南',
        'Install Git': '安裝 Git',
        'Git Init': 'Git 初始化',
        'Git Clone': 'Git 複製',
        'Git Add': 'Git 添加',
        'Git Commit': 'Git 提交',
        'Git Remote': 'Git 遠端儲存庫',
        'Git Status': 'Git 狀態',
        'Git Pull': 'Git 拉取',
        'Git Push': 'Git 推送',
        'Git Guides': 'Git 指南',
        'Quick links:': '快速連結：',
        'What is Git?': '什麼是 Git？',
        'What is Git Written in?': 'Git 是用什麼編寫的？',
        'Why Use Git?': '為什麼使用 Git？',
        Speed: '速度',
        'Merge conflicts': '合併衝突',
        'Cheap branches': '低成本分支',
        'Ease of roll back': '輕鬆復原',
        'How Do I Use Git?': '如何使用 Git？',
        'Learning Git Basics': '學習 Git 基礎知識',
        'Getting Started With the Git Workflow': '開始使用 Git 工作流',
        'Create a branch': '建立分支',
        'Make changes (and make a commit)': '修改程式碼（並建立提交）',
        'Push your changes to the remote': '將更改推送到遠端儲存庫',
        'Open a pull request': '建立拉取請求',
        Collaborate: '協作',
        'Merge into main': '合併到 main',
        'Getting Started With GitHub': 'GitHub 入門',
        'Checking for Git': '檢查是否已安裝 Git',
        'Install Git Using GitHub Desktop': '使用 GitHub Desktop 安裝 Git',
        'Install Git on Windows': '在 Windows 上安裝 Git',
        'Install Git on Windows through Visual Studio Code': '通過 Visual Studio Code 在 Windows 上安裝 Git',
        'What Does git init Do?': 'git init 有什麼作用？',
        'How to Use git init': '如何使用 git init',
        'Common usages and options for git init': 'git init 的常見用法和選項',
        'Examples of git init': 'git init 示例',
        'What Does git clone Do?': 'git clone 有什麼作用？',
        'How to Use git clone': '如何使用 git clone',
        'Common usages and options for git clone': 'git clone 的常見用法和選項',
        'When do you use git add?': '何時使用 git add？',
        'How to Use git add': '如何使用 git add',
        'Common usages and options for git add': 'git add 的常見用法和選項',
        'Examples of git add': 'git add 示例',
        'How Git Commit Works': 'Git Commit 的工作方式',
        'Committing in two phases': '分兩個階段建立提交',
        'Commits shape history': '提交塑造專案歷史',
        'What does Git remote do?': 'Git Remote 有什麼作用？',
        'Common git remote commands': 'git remote 常用命令',
        'What is origin?': '什麼是 origin？',
        'What is upstream?': '什麼是 upstream？',
        'Communicating with the remote': '與遠端儲存庫通訊',
        'What Does git status Do?': 'git status 有什麼作用？',
        'How to Use git status': '如何使用 git status',
        'Common usages and options for git status': 'git status 的常見用法和選項',
        'Related Terms': '相關術語',
        'What Does git pull Do?': 'git pull 有什麼作用？',
        'git pull and git fetch': 'git pull 與 git fetch',
        'How to Use git pull': '如何使用 git pull',
        'What Does git push Do?': 'git push 有什麼作用？',
        'How to Use git push': '如何使用 git push',
        'Why can’t I push?': '為什麼無法推送？',
        "Why can't I push?": '為什麼無法推送？',
        'Check your branch': '檢查當前分支',
        'Work was not yet on any branch': '更改尚未位於任何分支上',
        'How to install Git on any OS': '如何在任何作業系統上安裝 Git',
        'Sign up': '註冊',
        'Everything you need to know about Git, from getting started to advanced commands and workflows.':
          '這裡介紹 Git 的基礎知識、高階命令和工作流，幫助你全面瞭解 Git。',
        "Git is a distributed version control software. Version control is a way to save changes over time without overwriting previous versions. Being distributed means that every developer working with a Git repository has a copy of that entire repository – every commit, every branch, every file. If you're used to working with centralized version control systems, this is a big difference!":
          'Git 是一種分散式版本控制軟體。版本控制可以隨著時間儲存更改，而不會覆蓋以前的版本。分散式意味著每位使用 Git 儲存庫的開發者都會擁有整個儲存庫的副本，包括每次提交、每個分支和每個檔案。如果你習慣使用集中式版本控制系統，這會是很大的不同！',
        "Whether or not you've worked with version control before, there are a few things you should know before getting started with Git:":
          '無論你以前是否使用過版本控制，在開始使用 Git 之前，都應該瞭解以下幾點：',
        "Branches are lightweight and cheap, so it's OK to have many of them": '分支輕量且建立成本低，因此可以放心建立多個分支',
        'Git repositories can be connected, so you can work on one locally on your own machine, and connect it to a shared repository. This way, you can':
          'Git 儲存庫可以彼此連線，因此你可以在自己的計算機上本地工作，並連線到共享儲存庫。這樣你就可以',
        "The tools that make up the core Git distribution are written in C, Shell, Perl, and Tcl. You can find Git's source code on GitHub under":
          'Git 核心發行版中的工具由 C、Shell、Perl 和 Tcl 編寫。你可以在 GitHub 上找到 Git 的原始碼',
        "Version control is very important – without it, you risk losing your work. With Git, you can make a \"commit\", or a save point, as often as you'd like. You can also go back to previous commits. This takes the pressure off of you while you're working. Commit often and commit early, and you'll never have that gut-sinking feeling of overwriting or losing changes.":
          '版本控制非常重要，否則你可能會丟失工作成果。使用 Git，你可以隨時建立「提交」，也就是一個儲存點，還可以回到之前的提交。這能減輕工作時的壓力。儘早並經常提交，就不必擔心覆蓋或丟失更改。',
        'There are many version control systems out there – but Git has some major advantages.':
          '目前有許多版本控制系統，而 Git 有幾個主要優勢。',
        'Speaking of branches, Git offers a lot of flexibility and opportunity for collaboration with branches. By using branches, developers can make changes in a safe sandbox.':
          '說到分支，Git 為協作提供了很大的彈性。開發者可以透過分支在安全的隔離環境中修改程式碼。',
        'Instead of only committing code that is 100% sure to succeed, developers can commit code that might still need help. Then, they can push that code to the remote and get fast feedback from integrated tests or peer review.':
          '開發者不必只提交百分之百確定可用的程式碼，也可以提交仍需完善的程式碼，再將其推送到遠端儲存庫，透過整合測試或同儕審查快速取得意見回饋。',
        'Without sharing the code through branches, this would never be possible.': '如果不通過分支共享程式碼，這些協作就無法實現。',
        "If you make a mistake, it's OK! Commits are immutable, meaning they can't be changed. (Note: You can change history, but it will create new replacement commits instead of editing the existing commits. More on that later!) This means that if you do make a mistake, even on an important branch, like main, it's OK. You can easily revert that change, or roll back the branch pointer to the commit where everything was fine.":
          '即使出錯也沒關係！提交是不可變的，不能直接修改。（注意：你可以改寫歷史，但這會建立新的替代提交，而不是編輯已有提交，後文會詳細介紹。）因此，即使你在 main 這樣的重要分支上出錯，也可以輕鬆撤銷更改，或將分支指標回退到一切正常的提交。',
        "The benefits of this can't be overstated. Not only does it create a safer environment for the project and code, but it fosters a development environment where developers can be braver, trusting that Git has their back.":
          '這項能力的好處怎麼強調都不為過。它不僅讓專案和程式碼更加安全，也讓開發者更有信心嘗試新想法，因為 Git 可以幫助他們恢復更改。',
        "If you're getting started with Git, a great place to learn the basic commands is the":
          '如果你剛開始學習 Git，可以透過以下資源瞭解基礎命令',
        "It's translated into many languages,": '該指南已翻譯成多種語言，',
        'and a great starting place for the fundamentals on the command line.': '是學習命令列基礎知識的好起點。',
        "Some of the most important and most used commands that you'll find there are:": '其中最重要、最常用的命令包括：',
        'git init turns any directory into a Git repository.': 'git init 可以將任意目錄初始化為 Git 儲存庫。',
        'git init is one way to start a new project with Git. To start a repository, use either git init or git clone – not both.':
          'git init 是使用 Git 開始新專案的一種方式。要建立儲存庫，請使用 git init 或 git clone，不要同時使用兩者。',
        "Starting a new project can be confusing. Sometimes, it's unclear if you should use git init, git clone, or both.":
          '開始新專案時，有時會讓人困惑，不確定應該使用 git init、git clone，還是兩者都用。',
        "Your project may already exist locally, but it doesn't have Git yet. git init is probably the right choice for you. This is only run once, even if other collaborators share the project.":
          '你的專案可能已經存在於本地，但尚未使用 Git。此時 git init 通常是合適的選擇。即使其他協作者也參與專案，此操作也只需執行一次。',
        'First, initialize the repository.': '首先，初始化儲存庫。',
        'Once you have initialized the repository, create a remote repository somewhere like GitHub.com.':
          '初始化儲存庫後，在 GitHub.com 等平臺上建立遠端儲存庫。',
        'If the repository already exists on a remote, you would choose to git clone and not git init.':
          '如果遠端儲存庫已經存在，應使用 git clone，而不是 git init。',
        'The git clone command is used to create a copy of a specific repository or branch within a repository.':
          'git clone 命令用於複製指定儲存庫，或儲存庫中的特定分支。',
        'Git is a distributed version control system. Maximize the advantages of a full repository on your own machine by cloning.':
          'Git 是分散式版本控制系統。將完整儲存庫複製到自己的電腦，就能充分發揮它的優勢。',
        "When you clone a repository, you don't get one file, as you may in other centralized version control systems. By cloning with Git, you get the entire repository – all files, all branches, and all commits.":
          '複製儲存庫時，取得的不是像集中式版本控制系統那樣的單一檔案，而是整個儲存庫，包括所有檔案、分支和提交。',
        'The git add command adds new or changed files in your working directory to the Git staging area.':
          'git add 命令會將工作目錄中的新檔案或已更改檔案新增到 Git 暫存區。',
        'git add is an important command – without it, no git commit would ever do anything. Sometimes, git add can have a reputation for being an unnecessary step in development. But in reality, git add is an important and powerful tool. git add allows you to shape history without changing how you work.':
          'git add 是一個重要命令——沒有它，git commit 就無法提交任何內容。有人可能覺得 git add 是開發中多餘的一步，但實際上它是一個強大而重要的工具，可以在不改變工作方式的情況下塑造專案歷史。',
        'git commit creates a commit, which is like a snapshot of your repository. These commits are snapshots of your entire repository at specific times. You should make new commits often, based around logical units of change. Over time, commits should tell a story of the history of your repository and how it came to be the way that it currently is. Commits include lots of metadata in addition to the contents and message, like the author, timestamp, and more.':
          'git commit 會建立一次提交，就像儲存庫的快照。這些提交記錄儲存庫在特定時間點的完整狀態。建議圍繞邏輯清晰的更改單元經常建立提交。隨著時間推移，提交記錄會講述儲存庫的歷史和演變過程。除了內容和提交說明，提交還包含作者、時間戳等後設資料。',
        'Commits are the building blocks of "save points" within Git\'s version control.':
          '提交是 Git 版本控制中「儲存點」的基本組成部分。',
        'There are some operations with git remote, like git remote -v, that you may use occasionally.':
          '你可能偶爾會使用 git remote -v 等 git remote 操作。',
        'But, the concept of a remote within Git is important and powers many of the other operations.':
          '不過，遠端儲存庫是 Git 中的重要概念，也是許多其他操作的基礎。',
        'git remote manages the set of remotes that you are tracking with your local repository.':
          'git remote 用於管理本地儲存庫所跟蹤的遠端儲存庫。',
        'git status shows the current state of your Git working directory and staging area.':
          'git status 會顯示 Git 工作目錄和暫存區的當前狀態。',
        "When in doubt, run git status. This is always a good idea. The git status command only outputs information, it won't modify commits or changes in your local repository.":
          '有疑問時就執行 git status，這總是個好習慣。該命令只會輸出資訊，不會修改本地儲存庫中的提交或更改。',
        'A useful feature of git status is that it will provide helpful information depending on your current situation. In general, you can count on it to tell you:':
          'git status 會根據當前情況提供有用資訊。通常，它會告訴你：',
        'During merge conflicts, git status will also tell you exactly which files are the source of the conflict.':
          '發生合併衝突時，git status 還會準確指出哪些檔案存在衝突。',
        "git pull updates your current local working branch and all of the remote tracking branches. It's a good idea to run git pull regularly on the branches you are working on locally.":
          'git pull 會更新當前本地工作分支以及所有遠端跟蹤分支。建議定期在本地正在使用的分支上執行 git pull。',
        "Without git pull, (or the effect of it,) your local branch wouldn't have any of the updates that are present on the remote.":
          '如果不執行 git pull（或執行相同效果的操作），本地分支就不會包含遠端儲存庫中的更新。',
        'git pull is the most common way to update your repository.': 'git pull 是更新儲存庫最常見的方式。',
        'git push uploads all local branch commits to the corresponding remote branch.':
          'git push 會將本地分支的所有提交上傳到對應的遠端分支。',
        'git push updates the remote branch with local commits. It is one of the four commands in Git that prompts interaction with the remote repository. You can also think of git push as update or publish.':
          'git push 會使用本地提交更新遠端分支。它是 Git 中會與遠端儲存庫互動的四個命令之一，也可以理解為更新或釋出。',
        'Git can be installed on the most common operating systems like Windows, Mac, and Linux. In fact, Git comes installed by default on most Mac and Linux machines!':
          'Git 可以安裝在 Windows、Mac 和 Linux 等常見作業系統上。事實上，大多數 Mac 和 Linux 計算機預設已安裝 Git！',
        'To see if you already have Git installed, open up your terminal application.': '要檢查是否已安裝 Git，請開啟終端應用程式。',
        'If you\'re on a Mac, look for a command prompt application called "Terminal".':
          '如果使用 Mac，請找到名為「Terminal」的命令列應用程式。',
        'If you\'re on a Windows machine, open the windows command prompt or "Git Bash".':
          '如果使用 Windows，請開啟命令提示字元或「Git Bash」。',
        "Once you've opened your terminal application, type": '開啟終端應用程式後，輸入',
        'Once the installer has started, follow the instructions as provided in the Git Setup wizard screen until the installation is complete.':
          '啟動安裝程式後，按照 Git 安裝嚮導中的說明完成安裝。',
        'Open the windows command prompt (or Git Bash if you selected not to use the standard Git Windows Command Prompt during the Git installation).':
          '開啟 Windows 命令提示符（如果安裝 Git 時選擇不使用標準命令提示符，則開啟 Git Bash）。',
        "To get started with the GitHub in VS Code, you'll need to create an account and install the GitHub Pull Requests and Issues extension.":
          '要開始在 VS Code 中使用 GitHub，需要建立帳戶並安裝 GitHub Pull Requests and Issues 擴充套件。',
        'List the current remotes associated with the local repository': '列出與本地儲存庫關聯的遠端儲存庫',
        'Add a remote': '新增遠端儲存庫',
        'Remove a remote': '移除遠端儲存庫',
        'Stage a specific directory or file': '暫存指定目錄或檔案',
        'Interactively stage hunks of changes': '以互動方式暫存更改塊',
        'Create a branch:': '建立分支：',
        'Checkout to that branch:': '切換到該分支：',
        'Change a file or files': '修改一個或多個檔案',
        'Save the file or files': '儲存檔案',
        'Commit the changes:': '提交更改：',
        'Push the changes to the remote branch:': '將更改推送到遠端分支：',
        "Check what branch you are currently on with git status. If you are working on a protected branch, like main, you may be unable to push commits directly to the remote. If this happens to you, it's OK! You can fix this a few ways.":
          '使用 git status 檢查當前分支。如果你正在使用 main 等受保護分支，可能無法直接向遠端推送提交。遇到這種情況也沒關係，可以通過幾種方式解決。',
        'Git stores changes in SHA hashes, which work by compressing text files. That makes Git a very good version control system (VCS) for software programming, but not so good for binary files like images or videos.':
          'Git 會將更改儲存在 SHA 雜湊值中，並透過壓縮文字檔運作。因此，Git 非常適合用於軟體程式設計的版本控制系統 (VCS)，但不太適合管理圖片或影片等二進位檔案。',
        'Like we mentioned above, Git uses SHA compression, which makes it very fast.': '如前所述，Git 使用 SHA 壓縮，因此速度非常快。',
        "Git can handle merge conflicts, which means that it's OK for multiple people to work on the same file at the same time. This opens up the world of development in a way that isn't possible with centralized version control. You have access to the entire project, and if you're working on a branch, you can do whatever you need to and know that your changes are safe.":
          'Git 能處理合併衝突，因此多人可以同時編輯同一個檔案。這讓開發工作不再受集中式版本控制的限制。你可以存取整個專案；在分支上工作時，也能放心修改。',
        'open source as a part of the github/training-kit repository': '作為 github/training-kit 儲存庫的一部分以開源方式提供',
        "git status: Always a good idea, this command shows you what branch you're on, what files are in the working or staging directory, and any other important information.":
          'git status：隨時執行都是好習慣。此命令會顯示目前所在分支、工作目錄或暫存區中的檔案，以及其他重要資訊。',
        'git branch: This shows the existing branches in your local repository. You can also use git branch [branch-name] to create a branch from your current location, or git branch --all to see all branches, both the local ones on your machine, and the remote tracking branches stored from the last git pull or git fetch from the remote.':
          'git branch：顯示本地儲存庫中的現有分支。你也可以使用 git branch [branch-name] 從目前位置建立分支，或使用 git branch --all 查看所有分支，包括電腦上的本機分支，以及上次從遠端執行 git pull 或 git fetch 時儲存的遠端追蹤分支。',
        'git checkout [branch-name]: Switches to the specified branch and updates the working directory.':
          'git checkout [branch-name]：切換至指定分支並更新工作目錄。',
        'git add [file]: Snapshots the file in preparation for versioning, adding it to the staging area.':
          'git add [file]：為檔案建立快照並加入暫存區，以便後續納入版本控制。',
        'git commit -m "descriptive message": Records file snapshots permanently in the version history.':
          'git commit -m "descriptive message"：將檔案快照永久記錄在版本歷史中。',
        'git pull: Updates your current local working branch with all new commits from the corresponding remote branch on GitHub. git pull is a combination of git fetch and git merge.':
          'git pull：使用 GitHub 上對應遠端分支的所有新提交更新目前的本機工作分支。git pull 結合了 git fetch 和 git merge。',
        'git push: Uploads all local branch commits to the remote.': 'git push：將本機分支的所有提交上傳至遠端。',
        'git log: Browse and inspect the evolution of project files.': 'git log：瀏覽並檢視專案檔案的演變歷程。',
        'git remote -v: Show the associated remote repositories and their stored name, like origin.':
          'git remote -v：顯示關聯的遠端儲存庫及其儲存名稱，例如 origin。',
        'Introduction to GitHub Learning Lab course': 'GitHub Learning Lab 入門課程',
        'The main branch is usually called main. We want to work on another branch, so we can make a pull request and make changes safely. To get started, create a branch off of main. Name it however you\'d like – but we recommend naming branches based on the function or feature that will be the focus of this branch. One person may have several branches, and one branch may have several people collaborate on it – branches are for a purpose, not a person. Wherever you currently "are" (wherever HEAD is pointing, or whatever branch you\'re currently "checked out" to) will be the parent of the branch you create. That means you can create branches from other branches, tags, or any commit! But, the most typical workflow is to create a branch from main – which represents the most current production code.':
          'main 分支通常就稱為 main。我們會在另一個分支上工作，以便安全地建立拉取請求並修改程式碼。首先，從 main 建立分支。分支名稱可自行決定，但建議依據分支要處理的功能或特性命名。一個人可以有多個分支，也可以由多人共同協作同一個分支——分支是為了特定用途而設，不是屬於某個人。你目前所在的位置（HEAD 指向的位置，也就是目前檢出的分支）會成為新分支的來源。因此，你可以從其他分支、標籤或任何提交建立分支！不過，最常見的做法是從代表最新正式環境程式碼的 main 建立分支。',
        'Once you\'ve created a branch, and moved the HEAD pointer to it by "checking out" to that branch, you\'re ready to get to work. Make the changes in your repository using your favorite text editor or IDE.':
          '建立分支並透過「檢出」將 HEAD 指標移至該分支後，就可以開始工作。使用你喜愛的文字編輯器或 IDE 修改儲存庫中的內容。',
        "Next, save your changes. You're ready to start the commit!": '接著儲存更改，就可以開始建立提交！',
        "So far, if you've made a commit locally, you're the only one that can see it. To let others see your work and begin collaboration, you should \"push\" your changes using git push. If you're pushing from a branch for the first time that you've created locally, you may need to give Git some more information. git push -u origin [branch-name] tells Git to push the current branch, and create a branch on the remote that matches it with the same name – and also, create a relationship with that branch so that git push will be enough information in the future.":
          '目前為止，如果你只在本機建立了提交，只有你看得到這些內容。若要讓其他人看到你的工作並開始協作，請使用 git push「推送」更改。如果是首次推送本機建立的分支，可能需要提供更多資訊。git push -u origin [branch-name] 會指示 Git 推送目前分支，並在遠端建立同名分支，同時建立追蹤關係；之後只需執行 git push 即可。',
        "By default, git push only pushes the branch that you've currently checked out to.":
          '根據預設，git push 只會推送目前已檢出的分支。',
        "Pushing a branch, or new commits, to a remote repository is enough if a pull request already exists, but if it's the first time you're pushing that branch, you should open a new pull request. A pull request is a comparison of two branches – typically main, or the branch that the feature branch was created from, and the feature branch. This way, like branches, pull requests are scoped around a specific function or addition of work, rather than the person making the changes or the amount of time the changes will take.":
          '如果拉取請求已存在，只要將分支或新提交推送至遠端儲存庫即可；如果是首次推送該分支，則應建立新的拉取請求。拉取請求會比較兩個分支，通常是 main（或功能分支的來源分支）與功能分支。如此一來，拉取請求就像分支一樣，以特定功能或新增工作為範圍，而不是以修改者或所需時間為範圍。',
        "Pull requests are the powerhouse of GitHub. Integrated tests can automatically run on pull requests, giving you immediate feedback on your code. Peers can give detailed code reviews, letting you know if there are changes to make, or if it's ready to go.":
          '拉取請求是 GitHub 協作的核心。整合測試可在拉取請求上自動執行，讓你立即取得程式碼的回饋。同事也能詳細審查程式碼，指出需要修改之處，或確認內容已準備就緒。',
        'Make sure you start your pull requests off with the right information. Put yourself in the shoes of your teammates, or even of your future self. Include information about what this change relates to, what prompted it, what is already done, what is left to do, and any specific asks for help or reviews. Include links to relevant work or conversations. Pull request templates can help make this process easy by automating the starting content of the body of pull requests.':
          '建立拉取請求時，請提供適當資訊。試著站在隊友或未來自己的角度思考，說明這項更改的相關內容、原因、已完成和待處理事項，以及需要協助或審查的具體要求，並附上相關工作或討論的連結。拉取請求範本可自動填入內文起始內容，讓流程更輕鬆。',
        "Once the pull request is open, then the real fun starts. It's important to recognize that pull requests aren't meant to be open when work is finished. Pull requests should be open when work is beginning! The earlier you open a pull request, the more visibility the entire team has to the work that you're doing. When you're ready for feedback, you can get it by integrating tests or requesting reviews from teammates.":
          '拉取請求開啟後，真正有趣的協作才開始。請記住，拉取請求不是等工作完成後才開啟，而是工作一開始就可以開啟！越早開啟，團隊就越能掌握你的工作進度。準備好取得回饋時，可以整合測試或請隊友審查。',
        "It's very likely that you will want to make more changes to your work. That's great! To do that, make more commits on the same branch. Once the new commits are present on the remote, the pull request will update and show the most recent version of your work.":
          '你很可能還會想繼續修改，這完全沒問題！只要在同一分支上建立更多提交即可。新提交推送至遠端後，拉取請求便會更新並顯示最新版本。',
        "Once you and your team decide that the pull request looks good, you can merge it. By merging, you integrate the feature branch into the other branch (most typically the main branch). Then, main will be updated with your changes, and your pull request will be closed. Don't forget to delete your branch! You won't need it anymore. Remember, branches are lightweight and cheap, and you should create a new one when you need it based on the most recent commit on the main branch.":
          '你和團隊確認拉取請求沒有問題後，就可以合併它。合併會將功能分支整合到另一個分支（通常是 main）。接著，main 會包含你的更改，而拉取請求也會關閉。別忘了刪除不再需要的分支！分支輕量且建立成本低；下次需要時，請從 main 最新的提交建立新分支。',
        'If you choose not to merge the pull request, you can also close pull requests with unmerged changes.':
          '如果決定不合併拉取請求，也可以直接關閉尚未合併更改的拉取請求。',
        "If you're wondering where Git ends and GitHub begins, you're not alone. They are tied closely together to make working with them both a seamless experience. While Git takes care of the underlying version control, GitHub is the collaboration platform built on top of it. GitHub is the place for pull requests, comments, reviews, integrated tests, and so much more. Most developers work locally to develop and use GitHub for collaboration. That ranges from using GitHub to host the shared remote repository to working with colleagues and capitalizing on features like protected branches, code review, GitHub Actions, and more.":
          '如果你想知道 Git 和 GitHub 各自負責什麼，你並不孤單。兩者緊密結合，讓工作流程更加順暢。Git 負責底層版本控制，GitHub 則是在此基礎上建構的協作平台。拉取請求、留言、審查、整合測試等功能都能在 GitHub 上完成。多數開發者會在本機開發，並使用 GitHub 協作；既可以用它託管共享遠端儲存庫，也可以與同事合作並運用受保護分支、程式碼審查和 GitHub Actions 等功能。',
        'Learn new skills by completing fun, realistic projects in your very own GitHub repository.':
          '在自己的 GitHub 儲存庫中完成有趣且貼近實務的專案，學習新技能。',
        "Once you've opened your terminal application, type git version. The output will either tell you which version of Git is installed, or it will alert you that git is an unknown command. If it's an unknown command, read further and find out how to install Git.":
          '開啟終端應用程式後，輸入 git version。輸出結果會顯示已安裝的 Git 版本；如果系統提示這是未知命令，請繼續閱讀以瞭解如何安裝 Git。',
        "Most versions of MacOS will already have Git installed, and you can activate it through the terminal with git version. However, if you don't have Git installed for whatever reason, you can install the latest version of Git using one of several popular methods as listed below:":
          '大多數版本的 macOS 都已安裝 Git，你可以在終端機中執行 git version 來啟用它。如果因故尚未安裝 Git，可以使用下列幾種常見方法安裝最新版本：',
        'Once the installer has started, follow the instructions as provided until the installation is complete.':
          '安裝程式啟動後，依照畫面指示完成安裝。',
        'Open the command prompt "terminal" and type git version to verify Git was installed.':
          '開啟命令提示字元「終端機」，輸入 git version 以確認 Git 已安裝。',
        'Open up a terminal window and install Git using the following command: brew install git.':
          '開啟終端機視窗，並使用以下命令安裝 Git：brew install git。',
        'Once the command output has been completed, you can verify the installation by typing: git version.':
          '命令執行完畢後，輸入 git version 即可確認安裝結果。',
        'Fun fact: Git was originally developed to version the Linux operating system! So, it only makes sense that it is easy to configure to run on Linux.':
          '小知識：Git 最初是為 Linux 作業系統的版本控制而開發的！因此，在 Linux 上設定 Git 自然也很簡單。',
        'You can install Git on Linux through the package management tool that comes with your distribution.':
          '你可以透過 Linux 發行版內建的套件管理工具安裝 Git。',
        "It's a good idea to make sure you're running the latest version. To do so, Navigate to your command prompt shell and run the following command to make sure everything is up-to-date: sudo apt-get update.":
          '建議確認自己使用的是最新版本。請開啟命令列 Shell，並執行以下命令確保所有套件資訊皆為最新：sudo apt-get update。',
        'To install Git, run the following command: sudo apt-get install git-all.':
          '若要安裝 Git，請執行以下命令：sudo apt-get install git-all。',
        'To install Git, navigate to your command prompt shell and run the following command: sudo dnf install git-all.':
          '若要安裝 Git，請開啟命令列 Shell 並執行以下命令：sudo dnf install git-all。',
        "To initialize a repository, Git creates a hidden directory called .git. That directory stores all of the objects and refs that Git uses and creates as a part of your project's history. This hidden .git directory is what separates a regular directory from a Git repository.":
          '初始化儲存庫時，Git 會建立名為 .git 的隱藏目錄。此目錄會儲存 Git 使用的所有物件和參照，並記錄專案歷史；這個隱藏的 .git 目錄正是一般目錄與 Git 儲存庫的區別。',
        'git init: Transform the current directory into a Git repository': 'git init：將目前目錄轉換為 Git 儲存庫',
        'git init <directory>: Transform a directory in the current path into a Git repository':
          'git init <directory>：將目前路徑中的指定目錄轉換為 Git 儲存庫',
        "git init --bare: Create a new bare repository (a repository to be used as a remote repository only, that won't contain active development)":
          'git init --bare：建立新的裸儲存庫（僅供作為遠端儲存庫使用，不包含實際開發工作）',
        'Then, add the remote URL to your local git repository with git remote add origin <URL>. This stores the remote URL under a more human-friendly name, origin.':
          '接著，使用 git remote add origin <URL> 將遠端 URL 加入本機 Git 儲存庫。這會以更容易辨識的名稱 origin 儲存遠端 URL。',
        'Shape your history into at least one commit by using git add to stage the existing files, and git commit to make the snapshot.':
          '使用 git add 暫存現有檔案，再使用 git commit 建立快照，讓歷史記錄至少包含一筆提交。',
        'Once you have at least one commit, you can push to the remote and set up the tracking relationship for good with git push -u origin main.':
          '至少建立一筆提交後，就可以推送至遠端，並使用 git push -u origin main 設定追蹤關係。',
        "Cloning a repository is typically only done once, at the beginning of your interaction with a project. Once a repository already exists on a remote, like on GitHub, then you would clone that repository so you could interact with it locally. Once you have cloned a repository, you won't need to clone it again to do regular development.":
          '通常只會在開始參與專案時複製一次儲存庫。遠端（例如 GitHub）已有儲存庫時，你可以先複製它，再於本機操作。複製完成後，日常開發不必再次複製。',
        'The ability to work with the entire repository means that all developers can work more freely. Without being limited by which files you can work on, you can work on a feature branch to make changes safely. Then, you can:':
          '能夠使用整個儲存庫，代表所有開發者都能更自由地工作。你不受可編輯檔案的限制，可以在功能分支上安全地修改，接著可以：',
        'later use git push to share your branch with the remote repository': '之後使用 git push 將分支分享至遠端儲存庫',
        'open a pull request to compare the changes with your collaborators': '開啟拉取請求與協作者比較更改內容',
        'git clone --mirror: Clone a repository but without the ability to edit any of the files. This includes the refs or branches. You may want to use this if you are trying to create a secondary copy of a repository on a separate remote and you want to match all of the branches. This may occur during configuration using a new remote for your Git hosting, or when using Git during automated testing.':
          'git clone --mirror：複製儲存庫，但無法編輯任何檔案，也包含參照或分支。如果你想在另一個遠端建立儲存庫的副本並保留所有分支，可能會用到此選項，例如設定新的 Git 託管遠端，或在自動化測試中使用 Git。',
        'git clone --single-branch: Clone only a single branch': 'git clone --single-branch：只複製單一分支',
        'git clone --sparse: Instead of populating the working directory with all of the files in the current commit recursively, only populate the files present in the root directory. This could help with performance when cloning large repositories with many directories and sub-directories.':
          'git clone --sparse：不遞迴填入目前提交中的所有檔案，只填入根目錄中的檔案。複製包含許多目錄和子目錄的大型儲存庫時，這可能有助於提升效能。',
        'git clone --recurse-submodules[=<pathspec]: After the clone is created, initialize and clone submodules within based on the provided pathspec (or all submodules if no pathspec is given). This may be a good option if you are cloning a repository that you know to have submodules, and you will be working with those submodules as dependencies in your local development.':
          'git clone --recurse-submodules[=<pathspec>]：完成複製後，依據指定的路徑規格初始化並複製其中的子模組；若未提供路徑規格，則處理所有子模組。如果儲存庫包含子模組，且你要在本機開發時將它們當作相依項目，這會是合適的選項。',
        "As you're working, you change and save a file, or multiple files. Then, before you commit, you must git add. This step allows you to choose what you are going to commit. Commits should be logical, atomic units of change – but not everyone works that way. Maybe you are making changes to files that aren't logical or atomic units of change. git add allows you to systematically shape your commits and your history anyway.":
          '工作時，你可能會修改並儲存一個或多個檔案。提交前必須執行 git add，選擇要納入提交的內容。提交應該是合乎邏輯且不可再分的更改單位，但實際工作未必總是如此。即使修改內容並非單一更改單位，仍可透過 git add 有系統地整理提交與歷史記錄。',
        'git add [filename] selects that file, and moves it to the staging area, marking it for inclusion in the next commit. You can select all files, a directory, specific files, or even specific parts of a file for staging and commit.':
          'git add [filename] 會選取指定檔案並將它移至暫存區，標記為下一筆提交的內容。你可以選取所有檔案、某個目錄、特定檔案，甚至檔案中的特定部分來暫存和提交。',
        'This means if you git add a deleted file the deletion is staged for commit. The language of "add" when you\'re actually "deleting" can be confusing. If you think or use git stage in place of git add, the reality of what is happening may be more clear.':
          '因此，對已刪除的檔案執行 git add，實際上是將刪除操作暫存以供提交。明明是在「刪除」，卻使用「新增」這個詞可能令人困惑；改用 git stage 來理解或操作，或許更容易看出實際作用。',
        'git add <path>: Stage a specific directory or file': 'git add <path>：暫存指定目錄或檔案',
        'git add -A: Stage all files (that are not listed in the .gitignore) in the entire repository':
          'git add -A：暫存整個儲存庫中的所有檔案（.gitignore 所列檔案除外）',
        'git add -p: Interactively stage hunks of changes': 'git add -p：以互動方式暫存更改區塊',
        'Staging all available files is a popular, though risky, operation. This can save time, but the risks are two-fold:':
          '一次暫存所有可用檔案很常見，但也有風險。雖然可以節省時間，仍有兩方面的隱憂：',
        'By staging all available changes, the clarity of your history will likely suffer. Being able to shape your history is one of the greatest advantages of using Git. If your commits are too large, contain unrelated changes, or are unclearly described in the commit message, you will lose the benefits of viewing and changing history.':
          '一次暫存所有更改可能會降低歷史記錄的清晰度。能夠整理歷史記錄是使用 Git 的主要優勢之一。如果提交範圍太大、包含不相關的更改，或提交訊息描述不清楚，就無法充分發揮查看和修改歷史記錄的好處。',
        "By using an option to add all files at once, you may accidentally stage and commit a file. Most common flags don't add files tracked in the .gitignore file. But, any file not listed in the .gitignore file will be staged and committed. This applies to large binary files, and files containing sensitive information like passwords or authentication tokens.":
          '使用一次新增所有檔案的選項時，可能會不小心將某些檔案暫存並提交。大多數常用選項不會加入 .gitignore 所追蹤的檔案，但未列在 .gitignore 中的檔案都會被暫存並提交，其中可能包括大型二進位檔，或含有密碼、驗證權杖等敏感資訊的檔案。',
        'The safest and clearest way to use git add is by designating the specific file or directory to be staged. The syntax for this could look like:':
          '使用 git add 最安全、清楚的方式，是指定要暫存的檔案或目錄。語法如下：',
        "By using commits, you're able to craft history intentionally and safely. You can make commits to different branches, and specify exactly what changes you want to include. Commits are created on the branch that you've currently checked out to (wherever HEAD is pointing) so it's always a good idea to run git status before making a commit, to check that you're checked out to the branch that you intend to be. Before you commit, you will need to stage any new changes that you'd like to include in the commit using git add [file].":
          '透過提交，你可以有意識且安全地塑造歷史記錄。你可以在不同分支上建立提交，並明確指定要納入的更改。提交會建立在目前檢出的分支上（也就是 HEAD 指向的位置），因此提交前最好執行 git status，確認目前所在分支正是預期的分支。提交前，也必須使用 git add [file] 暫存想納入的新更改。',
        "Commits are lightweight SHA hashes, objects within Git. As long as you're working with text files, you won't need to worry about how many files you have, how big they are, or how many commits you make. Git can handle it!":
          '提交是輕量的 SHA 雜湊值，也是 Git 中的物件。只要處理的是文字檔，就不必擔心檔案數量、大小或提交次數，Git 都能應付！',
        "Commits have two phases to help you craft commits properly. Commits should be logical, atomic units of change that represent a specific idea. But, not all humans work that way. You may get carried away and end up solving two or three problems before you remember to commit! That's OK – Git can handle that. Once you're ready to craft your commits, you'll use git add <FILENAME> to specify the files that you'd like to \"stage\" for commit. Without adding any files, the command git commit won't work. Git only looks to the staging area to find out what to commit. Staging, or adding, files, is possible through the command line, and also possible with most Git interfaces like GitHub Desktop by selecting the lines or files that you'd like to stage.":
          '提交流程分為兩個階段，能幫助你妥善建立提交。提交應是代表特定想法、合乎邏輯且不可再分的更改單位，但不是每個人都能如此工作。有時你可能一口氣解決了兩三個問題才想起要提交，這也沒關係，Git 能處理。準備整理提交時，使用 git add <FILENAME> 指定要「暫存」的檔案。若沒有新增任何檔案，git commit 就無法執行。Git 只會從暫存區判斷要提交哪些內容。你可以透過命令列暫存檔案，也能在 GitHub Desktop 等 Git 介面中選取要暫存的程式碼行或檔案。',
        'Sometimes, you may need to change history. You may need to undo a commit. If you find yourself in this situation, there are a few very important things to remember:':
          '有時你可能需要修改歷史記錄或撤銷提交。遇到這種情況時，請記住以下幾點：',
        "Changing history for collaborators can be problematic in a few ways. Imagine – You and another collaborator have the same repository, with the same history. But, they make a change that deletes the most recent commit. They continue new commits from the commit directly before that. Meanwhile, you keep working with the commit that the collaborator tried to delete. When they push, they'll have to 'force push', which should show to them that they're changing history. What do you think will happen when you try to push?":
          '為協作者改寫歷史可能會造成一些問題。假設你和另一位協作者有相同的儲存庫及歷史記錄，但對方刪除了最新提交，並從前一筆提交繼續工作；你卻仍以對方試圖刪除的提交為基礎繼續工作。對方推送時必須「強制推送」，這表示歷史記錄已被改寫。那麼你接著推送時會發生什麼事呢？',
        'The most common result is that your git push would return the "deleted" commit to a shared history. (First, you would git pull if you were working on the same branch, and then merge, but the results would be the same.) This means that whatever was so important to delete is now back in the repository. A password, token, or large binary file may return without ever alerting you.':
          '最常見的結果是，git push 會讓「已刪除」的提交重新回到共享歷史記錄中。（若你們在同一分支工作，會先執行 git pull 再合併，但結果相同。）這表示原本重要到必須刪除的內容又回到儲存庫，密碼、權杖或大型二進位檔甚至可能在毫無提示的情況下重新出現。',
        'git revert is the safest way to change history with Git. Instead of deleting existing commits, git revert looks at the changes introduced in a specific commit, then applies the inverse of those changes in a new commit. It functions as an "undo commit" command, without sacrificing the integrity of your repository\'s history. git revert is always the recommended way to change history when it\'s possible.':
          'git revert 是使用 Git 修改歷史記錄最安全的方式。它不會刪除現有提交，而是找出特定提交引入的更改，並在新提交中套用相反的更改。它就像「撤銷提交」命令，不會破壞儲存庫歷史記錄的完整性。只要可行，建議一律使用 git revert 修改歷史。',
        "If you're changing history and undoing commits, you should know about git reflog. If you get into trouble, the reflog could get you out of trouble. The reflog is a log of every commit that HEAD has pointed to. So, for example, if you use git reset and unintentionally lose commits, you can find and access them with git reflog.":
          '如果要改寫歷史或撤銷提交，應該瞭解 git reflog。遇到問題時，reflog 可能會幫你脫困。reflog 會記錄 HEAD 曾指向的每一筆提交。例如，若使用 git reset 時不小心遺失提交，可以透過 git reflog 找回並存取它們。',
        "Once you've staged the files that you want to include in your commit, you're ready. Whether you commit in a tool like GitHub Desktop, or through your command line, the commit message is important. Commit messages should be short and descriptive of your change. If you are looking through your repository's history, you'll be guided by the commit messages, so they should tell a story. Commits in the command line can include the message with the following format:":
          '暫存好要納入提交的檔案後，就可以建立提交。無論使用 GitHub Desktop 等工具或命令列，提交訊息都很重要。訊息應簡短並清楚描述更改，讓瀏覽儲存庫歷史記錄的人能透過提交訊息瞭解過程。命令列提交訊息可使用以下格式：',
        'Commit messages should be present tense and directive, like the following examples:': '提交訊息應使用現在式並採取指令語氣，例如：',
        "If you'd like to include more context in your commit messages, you can also include an extended commit message.":
          '如果想在提交訊息中補充更多背景，也可以使用較長的提交訊息。',
        "If you try running git remote -v in your repositories, you'll probably see something called origin. You may notice origin in many messages from Git. origin is the human-friendly name for the URL that the remote repository is stored at. It's like a key-value pair, and origin is the default.":
          '在儲存庫中執行 git remote -v 時，你可能會看到名為 origin 的項目。Git 的許多訊息中也會出現 origin。它是遠端儲存庫 URL 的易讀名稱，類似鍵值配對，而且是預設名稱。',
        'You may need or want to work with multiple remotes for one local repository. This can be common in open source when a contributor needs to create a fork of a repository to have permission to push changes to the remote.':
          '你可能需要或想要讓一個本機儲存庫連線多個遠端。在開源專案中，貢獻者常會建立儲存庫的分叉，才能取得向遠端推送更改的權限。',
        "In this case, it's common to create and clone a fork. Then, the default remote would be origin, in reference to the fork. To make it easier to pull any changes to update the local copy of the fork from the original repository, many people add the original repository as a remote also. It's typical to name this remote upstream.":
          '此時通常會建立並複製一個分叉，然後將該分叉設為名為 origin 的預設遠端。為了方便從原始儲存庫拉取更改並更新分叉的本機副本，許多人也會將原始儲存庫加入為另一個遠端，通常命名為 upstream。',
        'There are four commands within Git that prompt communication with the remote. Unless you are using one of these four commands, all of your work is only happening locally.':
          'Git 中有四個命令會與遠端通訊。除非使用其中一個，否則所有工作都只會在本機執行。',
        'The concept of branches can be confusing once it is combined with the concept of remotes. Git keeps track of the branches that you work on locally, as well as each of the branches in every remote associated with your local repo.':
          '分支和遠端的概念結合後可能會令人困惑。Git 會追蹤你在本機工作的分支，以及本機儲存庫所關聯之每個遠端中的所有分支。',
        'If you run git branch --all in your repository, you will notice a long list of branches. The branches that (by default) appear in red are the remote tracking branches. These branches are read-only copies of the branches on the remote. These update every time you run git fetch or git pull.':
          '在儲存庫中執行 git branch --all 時，會看到一長串分支。預設以紅色顯示的分支是遠端追蹤分支，它們是遠端分支的唯讀副本，每次執行 git fetch 或 git pull 時都會更新。',
        "These don't take up much room, so it's okay that Git does this by default. But, these will stack up over time – they are not deleted automatically.":
          '這些分支不會佔用太多空間，因此 Git 預設如此處理並無妨。不過，它們會隨時間累積，不會自動刪除。',
        'To delete the remote tracking branches that are deleted on the remote, run git fetch --prune. This is safe to do if you are using GitHub, because branches merged via pull requests can be restored.':
          '若要刪除遠端已不存在的遠端追蹤分支，請執行 git fetch --prune。使用 GitHub 時可以安心執行，因為透過拉取請求合併的分支都能還原。',
        'Where HEAD is pointing, whether that is a branch or a commit (this is where you are "checked out" to)':
          'HEAD 目前指向何處，可能是分支或提交（也就是目前「檢出」的位置）',
        'If you have any changed files in your current directory that have not yet been committed': '目前目錄中是否有尚未提交的已更改檔案',
        'If your current local branch is linked to a remote branch, then git status will tell you if your local branch is behind or ahead by any commits':
          '如果目前的本機分支已連結遠端分支，git status 會告訴你本機分支落後或超前幾筆提交',
        'git status: Most often used in its default form, this shows a good base of information':
          'git status：最常以預設形式使用，可提供豐富的基本資訊',
        'git status -v: Shows more "verbose" detail including the textual changes of any uncommitted files':
          'git status -v：顯示更詳細的資訊，包括所有未提交檔案的文字更改',
        "git pull is one of the 4 remote operations within Git. Without running git pull, your local repository will never be updated with changes from the remote. git pull should be used every day you interact with a repository with a remote, at the minimum. That's why git pull is one of the most used Git commands.":
          'git pull 是 Git 中四種遠端操作之一。如果不執行 git pull，本機儲存庫就不會收到遠端更改。只要當天有操作連線遠端的儲存庫，至少應執行一次 git pull，因此它是最常用的 Git 命令之一。',
        "git pull, a combination of git fetch + git merge, updates some parts of your local repository with changes from the remote repository. To understand what is and isn't affected by git pull, you need to first understand the concept of remote tracking branches. When you clone a repository, you clone one working branch, main, and all of the remote tracking branches. git fetch updates the remote tracking branches. git merge will update your current branch with any new commits on the remote tracking branch.":
          'git pull 結合 git fetch 和 git merge，會將遠端儲存庫的更改更新至本機儲存庫的部分內容。若要瞭解 git pull 會影響哪些內容，必須先瞭解遠端追蹤分支。複製儲存庫時，你會取得一個工作分支 main，以及所有遠端追蹤分支。git fetch 會更新遠端追蹤分支；git merge 則會使用遠端追蹤分支上的新提交更新目前分支。',
        "However, you may want to use git fetch instead. One reason to do this may be that you expect conflicts. Conflicts can occur in this way if you have new local commits and new commits on the remote. Just like a merge conflict that would happen between two different branches, these two different lines of history could contain changes to the same parts of the same file. If you first operate git fetch, the merge won't be initiated, and you won't be prompted to solve the conflict. This gives you the flexibility to resolve the conflict later without the need for network connectivity.":
          '不過，你也可能想改用 git fetch，例如預期會發生衝突時。本機和遠端都有新提交，且兩條不同的歷史線修改了同一檔案的相同部分，就可能產生衝突。如果先執行 git fetch，就不會立即啟動合併，也不會要求你解決衝突。如此一來，你可以稍後再處理衝突，不必維持網路連線。',
        'Another reason you may want to run git fetch is to update to all remote tracking branches before losing network connectivity. If you run git fetch, and then later try to run git pull without any network connectivity, the git fetch portion of the git pull operation will fail.':
          '另一個執行 git fetch 的理由，是在網路中斷前更新所有遠端追蹤分支。若先執行 git fetch，之後在沒有網路時嘗試執行 git pull，其中的 git fetch 部分仍會失敗。',
        'If you do use git fetch instead of git pull, make sure you remember to git merge. Merging the remote tracking branch into your own branch ensures you will be working with any updates or changes.':
          '如果使用 git fetch 取代 git pull，請記得接著執行 git merge。將遠端追蹤分支合併至自己的分支，才能確保納入所有更新與更改。',
        'git pull --rebase: Update your local working branch with commits from the remote, but rewrite history so any local commits occur after all new commits coming from the remote, avoiding a merge commit.':
          'git pull --rebase：使用遠端提交更新本機工作分支，並改寫歷史，讓本機提交排在遠端所有新提交之後，避免產生合併提交。',
        'git pull --force: This option allows you to force a fetch of a specific remote tracking branch when using the <refspec> option that would otherwise not be fetched due to conflicts. To force Git to overwrite your current branch to match the remote tracking branch, read below about using git reset.':
          'git pull --force：使用 <refspec> 選項時，如果特定遠端追蹤分支因衝突而無法抓取，此選項可強制抓取。若要強制 Git 覆寫目前分支，使其符合遠端追蹤分支，請參閱下方 git reset 的說明。',
        'git pull --all: Fetch all remotes – this is handy if you are working on a fork or in another use case with multiple remotes.':
          'git pull --all：抓取所有遠端的內容。若你使用分叉或其他有多個遠端的情境，這個選項會很方便。',
        "If you're already working on a branch, it is a good idea to run git pull before starting work and introducing new commits. Even if you take a small break from development, there's a chance that one of your collaborators has made changes to your branch. This change could even come from updating your branch with new changes from main.":
          '如果已在某個分支上工作，開始工作並建立新提交前最好先執行 git pull。即使只是暫停開發一小段時間，協作者也可能已修改你的分支，或從 main 更新了新內容。',
        'It is always a good idea to run git status – especially before git pull. Changes that are not committed can be overwritten during a git pull. Or, they can block the git merge portion of the git pull from executing. If you have files that are changed, but not committed, and the changes on the remote also change those same parts of the same file, Git must make a choice. Since they are not committed changes, there is no possibility for a merge conflict. Git will either overwrite the changes in your working or staging directories, or the merge will not complete, and you will not be able to include any of the updates from the remote.':
          '執行 git status 一向是好習慣，尤其是在 git pull 之前。尚未提交的更改可能會在 git pull 時遭到覆寫，也可能阻止 git pull 中的 git merge 執行。如果有已修改但尚未提交的檔案，而遠端也修改了同一檔案的相同部分，Git 就必須做出選擇。由於這些更改尚未提交，無法處理合併衝突；Git 可能會覆寫工作目錄或暫存區中的更改，或讓合併無法完成，導致遠端更新無法納入。',
        'If this happens, use git status to identify what changes are causing the problem. Either delete or commit those changes, then git pull or git merge again.':
          '如果發生這種情況，請使用 git status 找出造成問題的更改。刪除或提交這些更改後，再次執行 git pull 或 git merge。',
        'Keeping the main branch up to date is generally a good idea.': '通常建議讓 main 分支保持在最新狀態。',
        'To effectively "undo" a git pull, you cannot undo the git fetch – but you can undo the git merge that changed your local working branch.':
          '若要有效「撤銷」git pull，雖然無法撤銷 git fetch，但可以撤銷已更改本機工作分支的 git merge。',
        'Run git reflog and search for the commit that you would like to return to. Then, run git reset --hard <SHA> to reset HEAD and your current branch to the SHA of the commit from before the merge.':
          '執行 git reflog，找出想要返回的提交。接著執行 git reset --hard <SHA>，將 HEAD 和目前分支重設為合併前提交的 SHA。',
        'If there have been new commits on both your local branch and the remote branch, a merge commit will be created when you git pull. This recursive merge is the default merge style when there are two splits in history being brought together. But, you may want history on a branch to be only one line.':
          '如果本機分支和遠端分支都有新提交，執行 git pull 時就會建立合併提交。當兩條分岔的歷史線重新合併時，預設會使用遞迴合併方式。不過，你可能希望分支的歷史記錄維持單一直線。',
        'Using git pull --rebase does not affect the integrity of the changes or the commits, but it does affect how history looks in the commit parent/child relationship.':
          '使用 git pull --rebase 不會影響更改或提交的完整性，但會改變歷史記錄中提交的父子關係。',
        "By default, git push only updates the corresponding branch on the remote. So, if you are checked out to the main branch when you execute git push, then only the main branch will be updated. It's always a good idea to use git status to see what branch you are on before pushing to the remote.":
          '根據預設，git push 只會更新遠端的對應分支。因此，如果執行 git push 時檢出的是 main，只有 main 會更新。推送至遠端前，最好使用 git status 確認目前所在分支。',
        "After you make and commit changes locally, you can share them with the remote repository using git push. Pushing changes to the remote makes your commits accessible to others who you may be collaborating with. This will also update any open pull requests with the branch that you're working on.":
          '在本機修改並建立提交後，可以使用 git push 將更改分享至遠端儲存庫。推送後，協作者便能存取你的提交；你目前分支上已開啟的拉取請求也會一併更新。',
        "As best practice, it's important to run the git pull command before you push any new changes to the remote branch. This will update your local branch with any new changes that may have been pushed to the remote from other contributors. Pulling before you push can reduce the amount of merge conflicts you create on GitHub – allowing you to resolve them locally before pushing your changes to the remote branch.":
          '最佳做法是在推送新更改至遠端分支前先執行 git pull，將其他貢獻者可能已推送至遠端的新更改更新到本機分支。先拉取再推送可以減少在 GitHub 上產生的合併衝突，讓你能在推送前先於本機解決衝突。',
        'git push -f: Force a push that would otherwise be blocked, usually because it will delete or overwrite existing commits (Use with caution!)':
          'git push -f：強制推送原本會被阻擋的內容，通常會刪除或覆寫現有提交（請謹慎使用！）',
        'git push -u origin [branch]: Useful when pushing a new branch, this creates an upstream tracking branch with a lasting relationship to your local branch':
          'git push -u origin [branch]：推送新分支時很有用，會建立上游追蹤分支，並與本機分支保持連結',
        "git push --tags: Publish tags that aren't yet in the remote repository": 'git push --tags：發布尚未存在於遠端儲存庫的標籤',
        'If you are trying to git push but are running into problems, there are a few common solutions.':
          '如果執行 git push 時遇到問題，可以嘗試以下幾種常見解決方法。'
      }
    ]
  ]
} satisfies PageDictionary
