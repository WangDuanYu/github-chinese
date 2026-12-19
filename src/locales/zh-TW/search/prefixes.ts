import type { PageDictionary } from '../../../core/types'

/** 搜尋首頁的前綴速查對話框：官方說明使用 Markdown 容器，查詢範例首欄由引擎保留原文。 */
export default {
  static: {
    'Search cheat sheet': '搜尋速查表',
    'GitHub’s search supports a variety of different operations. Here’s a quick cheat sheet for some of the common searches.':
      'GitHub 搜尋支援多種操作。以下速查表列出了一些常見搜尋用法。',
    'For more information, visit our': '更多資訊請參閱',
    'search help section': '搜尋說明',
    'Basic search': '基本搜尋',
    'This search': '搜尋範例',
    'Finds repositories with…': '搜尋結果…',
    'Find cat repositories with greater than 100 stars.': '尋找星號數超過 100 的 cat 儲存庫。',
    'Get all repositories from the user defunkt.': '尋找使用者 defunkt 的所有儲存庫。',
    'Find all tom users in "San Francisco, CA".': '尋找位於「San Francisco, CA」且名為 tom 的所有使用者。',
    'Find all instances of join in code with coffee extension.': '尋找副檔名為 coffee 的程式碼中所有 join。',
    'Excludes all results containing cat.': '排除所有包含 cat 的結果。',
    'Repository search': '儲存庫搜尋',
    'Repository search looks through the projects you have access to on GitHub. You can also filter the results:':
      '儲存庫搜尋會尋找你有權存取的 GitHub 專案。你還可以篩選結果：',
    'Pugs repositories pushed to since Jan 28, 2013.': '尋找自 2013 年 1 月 28 日以來有推送的 Pugs 儲存庫。',
    'Find all node.js repositories with less than 200 forks.': '尋找分叉數少於 200 的所有 node.js 儲存庫。',
    'Find jquery repositories between the sizes 1024 and 4089 kB.': '尋找大小介於 1024 到 4089 KB 之間的 jquery 儲存庫。',
    'Repository search includes forks of gitx.': '搜尋儲存庫時包含 gitx 的分叉。',
    'Repository search returns only forks of gitx.': '搜尋儲存庫時僅傳回 gitx 的分叉。',
    'Code search looks through the files hosted on GitHub. You can also filter the results:':
      '程式碼搜尋會尋找託管在 GitHub 上的檔案。你還可以篩選結果：',
    'Find all instances of install in code from the repository charles/privaterepo.':
      '尋找 charles/privaterepo 儲存庫程式碼中所有 install。',
    'Find references to shogun from all public heroku repositories.': '尋找所有 heroku 公開儲存庫中對 shogun 的參照。',
    'Find all instances of system in code of file size greater than 1000kbs.': '尋找檔案大小超過 1000 KB 的程式碼中所有 system。',
    'Find all examples in the path /docs/.': '尋找路徑 /docs/ 下的所有範例。',
    'Search replace in the source code of forks.': '在分叉的原始程式碼中搜尋 replace。',
    'Issue search': '議題搜尋',
    'Issue search looks through issues and pull requests on GitHub. You can also filter the results:':
      '議題搜尋會尋找 GitHub 上的議題和提取請求。你還可以篩選結果：',
    'Finds issues…': '議題搜尋結果…',
    'Encoding issues across the Heroku organization.': '尋找整個 Heroku 組織中的 Encoding 議題。',
    'Find cat issues that are open.': '尋找未解決的 cat 議題。',
    'Issues with more than 42 comments.': '尋找留言數超過 42 的議題。',
    'Hard issues labeled as a bug.': '尋找帶有 bug 標籤的 Hard 議題。',
    'All issues authored by mojombo.': '尋找 mojombo 建立的所有議題。',
    'All issues mentioning tpope.': '尋找所有提及 tpope 的議題。',
    'All issues assigned to rtomayko.': '尋找所有指派給 rtomayko 的議題。',
    'Created since the beginning of 2013.': '尋找自 2013 年初以來建立的議題。',
    'Last updated before 2013.': '尋找最後更新於 2013 年之前的議題。',
    'User search': '使用者搜尋',
    'User search finds users with an account on GitHub. You can also filter the results:':
      '使用者搜尋會尋找擁有 GitHub 帳戶的使用者。你還可以篩選結果：',
    'Find users with the full name "Linus Torvalds".': '尋找全名為「Linus Torvalds」的使用者。',
    'Find all chris users with followers between 100 and 200.': '尋找追蹤者數介於 100 到 200 之間且名為 chris 的所有使用者。',
    'Find all ryan users with more than 10 repositories.': '尋找儲存庫數超過 10 且名為 ryan 的所有使用者。'
  },
  ignore: [
    // 速查表首欄是可複製的原始查詢，不能按通用介面詞典改寫。
    '[role="dialog"][data-component="Dialog"] [data-component="Dialog.Body"] > .markdown-body[class*="dialogBody__"] table > tbody > tr > td:first-child'
  ]
} satisfies PageDictionary
