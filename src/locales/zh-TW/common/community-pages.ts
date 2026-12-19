import type { PageDictionary } from '../../../core/types'

/** GitHub 社群與公司介紹頁面：正文僅在各自頁面根節點中翻譯。 */
export default {
  scoped: {
    'Meet the people behind the projects you love': '認識你喜愛的專案背後的開發者',
    'GitHub Social Impact | The Social Impact team uses GitHub’s product, brand and employees to empower nonprofits and the greater social sector to make a positive & lasting contribution to the world.':
      'GitHub 社會影響力 | GitHub 社會影響力團隊運用 GitHub 的產品、品牌和員工力量，幫助非營利組織及更廣泛的社會領域為世界帶來積極而持久的貢獻。',
    'Global Diversity, Inclusion, and Belonging at GitHub': 'GitHub 的全球多元化、包容與歸屬感',
    'GitHub’s Frequently Asked Questions': 'GitHub 常見問題',
    'GitHub Sitemap': 'GitHub 網站地圖'
  },
  contextual: [
    [
      'body.readme-project main',
      {
        'The ReadME Project': 'The ReadME Project',
        'ReadME Project menu': 'ReadME Project 選單',
        'Featured stories': '精選故事',
        'Featured Article': '精選文章',
        'Coding accessibility: Software by the blind, for the blind': '無障礙程式設計：盲人開發、服務盲人的軟體',
        'The NVDA screen reader has helped empower a new generation of blind and low-vision developers':
          'NVDA 螢幕閱讀器幫助新一代失明及低視力開發者發揮所長',
        'Coding accessibility: Disability as catalyst for creativity': '無障礙程式設計：讓障礙成為創造力的催化劑',
        'Faced with accessibility barriers, developer Paul Chiou turns obstacles into innovative solutions.':
          '面對無障礙障礙，開發者 Paul Chiou 將挑戰轉化為創新解決方案。',
        'Champion accessibility to unleash untapped potential': '推動無障礙並釋放尚未充分發揮的潛力',
        'Dr. Annalu Waller on the intricate, interdependent network of support that shapes our lives.':
          'Annalu Waller 博士談塑造我們生活的複雜、相互依存的支援網路。',
        'Coding accessibility: How Della found her voice with open source AAC':
          '無障礙程式設計：Della 如何藉助開源輔助溝通技術找到自己的聲音',
        'When proprietary apps failed, Della’s brother built an app that incorporated her needs and feedback into the design.':
          '專有應用無法滿足需求後，Della 的哥哥打造了一款將她的需求和意見回饋納入設計的應用。',
        'Coding accessibility: Building autonomy with AI': '無障礙程式設計：藉助 AI 實現自主生活',
        'After bringing Braille to the digital world and creating the first screen reader for the web, Dr. Asakawa is now working on an AI-enabled suitcase to help blind people navigate the world independently.':
          '將盲文帶入數字世界並打造首款 Web 螢幕閱讀器後，淺川智惠子博士如今正在研發一款 AI 行李箱，幫助盲人獨立探索世界。',
        'Open ReadME Project Menu': '開啟 ReadME Project 選單',
        'Browse by story type': '按故事型別瀏覽',
        'Featured Articles': '精選文章',
        'Developer Stories': '開發者故事',
        Guides: '指南',
        'The ReadMe Podcast': 'The ReadME 播客',
        'Explore Topics': '探索主題',
        'See all topics': '檢視所有主題',
        'Application Security': '應用程式安全',
        'Career Development': '職業發展',
        'DevOps & Automation': '開發運維與自動化',
        Maintainer: '維護者',
        Programming: '程式設計',
        'Nominate a developer': '提名開發者',
        'Support the community': '支援社群',
        'Stories by topic': '按主題瀏覽故事',
        'The ReadME Project amplifies the voices of the developer community by telling stories about:':
          'The ReadME Project 通過講述以下主題的故事，放大開發者社群的聲音：',
        and: '以及',
        'more topics': '更多主題',
        'Community stories': '社群故事',
        'THE README PODCAST // EPISODE 31': 'THE README 播客 // 第 31 集',
        'Bridging code and community': '串聯程式碼與社群',
        'Navigating open source in a regulated environment, the crucial role of non-code contributions to open source success, and lessons from scaling projects like Kubernetes.':
          '探討在受監管環境中開展開源協作、非程式碼貢獻對開源成功的關鍵作用，以及擴充套件 Kubernetes 等專案的經驗。',
        'THE README PODCAST // EPISODE 33': 'THE README 播客 // 第 33 集',
        'Powering public goods': '為公共財注入動力',
        'Exploring developer happiness through the vibrant Laravel community and the impact of digital public goods on open source, AI models, Wikipedia, and more.':
          '透過活躍的 Laravel 社群探索開發者的幸福感，並瞭解數位公共財對開源、AI 模型、維基百科等領域的影響。',
        'Harness the power of generative AI for software development': '運用生成式 AI 的力量開發軟體',
        'Tools like GitHub Copilot and ChatGPT can change the way you build software.':
          'GitHub Copilot 和 ChatGPT 等工具可以改變你構建軟體的方式。',
        'Finish your projects': '完成你的專案',
        'Don’t let fear, or that last 10%, hold you back.': '別讓恐懼或最後那 10% 的工作阻礙你。',
        'Get your first software developer job': '獲得第一份軟體開發工作',
        'Tips, tricks, and general advice for how to get in the door in tech.': '關於如何進入科技行業的技巧、竅門和建議。',
        "We all have the potential to become who we're meant to be, even when societal and socioeconomic challenges get in our way.":
          '即使社會和經濟挑戰擋在前方，我們依然有潛力成為理想中的自己。',
        Accessibility: '無障礙',
        'See all The ReadMe Podcast': '檢視 The ReadME 播客的全部內容',
        'stories from The ReadMe Podcast': 'The ReadME 播客故事',
        'THE README PODCAST // EPISODE 32': 'THE README 播客 // 第 32 集',
        '(De)coding conventions': '（解）碼規範',
        'The evolution of TypeScript and the future of coding conventions, AI’s role in improving accessibility, and practical advice on encouraging non-code contributions.':
          '探討 TypeScript 的演進與編碼規範的未來、AI 在改善無障礙體驗方面的作用，以及鼓勵非程式碼貢獻的實用建議。',
        'THE README PODCAST // EPISODE 30': 'THE README 播客 // 第 30 集',
        'Kelsey Hightower—Present': 'Kelsey Hightower——《Present》',
        'Kelsey shares his origin story, insights on the future of Kubernetes, and advice on making complicated technology easier to understand.':
          'Kelsey 分享了他的成長經歷、對 Kubernetes 未來的見解，以及讓複雜技術更容易理解的建議。',
        'See all Featured Articles': '檢視所有精選文章',
        'stories from Featured Articles': '精選文章故事',
        'Is Laravel the happiest developer community on the planet?': 'Laravel 是全球最快樂的開發者社群嗎？',
        'How the PHP framework maintains a perpetual honeymoon period.': '瞭解這個 PHP 框架如何維持長久的新鮮感。',
        'See all Developer Stories': '檢視所有開發者故事',
        'stories from Developer Stories': '開發者故事',
        'Realizing potential with AI': '藉助 AI 發揮潛力',
        'Anton uses AI to write code and tackle more projects.': 'Anton 使用 AI 編寫程式碼、處理更多專案。',
        'From fixing computers on farms to democratizing DevOps': '從農場電腦維修到推動開發運維普及',
        'Kyler discusses her path from rural tech repair jobs to revolutionizing tech education.':
          'Kyler 分享了她從鄉村技術維修工作走向革新科技教育的歷程。',
        'Advancing inclusion with progressive enhancement': '通過漸進增強推動包容性',
        'Aaron’s journey towards progressive enhancement and inclusive design.': 'Aaron 探索漸進增強與包容性設計的歷程。',
        'Putting the African open source community on the map': '讓非洲開源社群走向世界',
        'Ruth’s dream is to show people that Africans aren’t just consumers of open source: They’re creators as well.':
          'Ruth 希望讓人們看到，非洲人不只是開源軟體的使用者，也是創造者。',
        'See all Guides': '檢視所有指南',
        'A beginner’s guide to running and managing custom CodeQL queries': '執行和管理自訂 CodeQL 查詢的入門指南',
        'Transform your code into a structured database that you can use to surface security vulnerabilities and discover new insights.':
          '將程式碼轉換為結構化資料庫，以便發現安全漏洞並取得新洞察。',
        'Scaling standards and community in your organization': '在組織中推廣標準並發展社群',
        'Learn how to implement open source community ideas to spread best practices.': '瞭解如何借鑑開源社群理念，推廣最佳實踐。',
        'Treat accessibility issues as bugs, not feature requests': '將無障礙問題視為錯誤，而非功能請求',
        'Follow Drupal’s lead: Prioritize and systematically squash accessibility bugs.':
          '借鑑 Drupal 的做法：優先處理並系統性地修復無障礙錯誤。',
        'Provisioning self-hosted GitHub Actions runners on demand': '按需配置自託管 GitHub Actions 執行器',
        'How Philips optimized their CI/CD process using GitHub Actions and self-hosted runners.':
          '瞭解 Philips 如何使用 GitHub Actions 和自託管執行器最佳化 CI/CD 流程。',
        'About The': '關於',
        'Coding is usually seen as a solitary activity, but it’s actually the world’s largest community effort led by open source maintainers, contributors, and teams. These unsung heroes put in long hours to build software, fix issues, field questions, and manage communities.':
          '程式設計通常被視為個人活動，但它實際上是由開源維護者、貢獻者和團隊共同推動的全球最大規模社群協作。這些幕後英雄投入大量時間構建軟體、修復問題、回答疑問並管理社群。',
        'The ReadME Project is part of GitHub’s ongoing effort to amplify the voices of the developer community. It’s an evolving space to engage with the community and explore the stories, challenges, technology, and culture that surround the world of open source.':
          'The ReadME Project 是 GitHub 持續放大開發者社群聲音的一部分。這個不斷發展的空間讓大家參與社群交流，探索圍繞開源世界的故事、挑戰、技術和文化。',
        'Follow us:': '關注我們：',
        'Nominate inspiring developers and projects you think we should feature in The ReadME Project.':
          '提名你認為值得在 The ReadME Project 展示的優秀開發者和專案。',
        'Recognize developers working behind the scenes and help open source projects get the resources they need.':
          '肯定幕後開發者的付出，並幫助開源專案獲得所需資源。',
        'Sign up for the newsletter': '訂閱通訊',
        'Sharpen your open source skills with tips, tools, and insights. Delivered monthly.': '通過技巧、工具和洞察提升開源技能。每月送達。'
      }
    ],
    [
      'main:has(> react-app[app-name="landing-pages"][initial-path="/social-impact"])',
      {
        'Social Impact': '社會影響力',
        'Focus Areas': '重點領域',
        Skilling: '技能培養',
        Accessibility: '無障礙',
        'Environmental sustainability': '環境可持續性',
        'Humanitarian response': '人道主義援助',
        Developers: '開發者',
        Employees: '員工',
        Insights: '洞察',
        'GitHub for Nonprofits': 'GitHub 非營利組織計劃',
        More: '更多',
        'Get exclusive discounts for verified nonprofits': '經認證的非營利組織可享專屬折扣',
        'GitHub Social Impact': 'GitHub 社會影響力',
        'Driving positive and lasting contributions': '推動積極而持久的貢獻',
        'GitHub’s Social Impact team empowers current and future developers, nonprofits, and non-governmental organizations to drive positive and lasting contributions to the world with GitHub products, brand, resources, and employees.':
          'GitHub 社會影響力團隊運用 GitHub 的產品、品牌、資源和員工力量，幫助現在和未來的開發者、非營利組織及非政府組織為世界帶來積極而持久的貢獻。',
        'GitHub: a corporate and community leader': 'GitHub：企業與社群的領導者',
        'GitHub takes responsibility for addressing local and global challenges.': 'GitHub 積極承擔責任，應對本地和全球挑戰。',
        'We use our products for good and build partnerships between businesses and social impact organizations.':
          '我們以產品推動公益，並促成企業與社會影響力組織建立合作關係。',
        'We help employees support causes that reflect their values.': '我們幫助員工支援符合自身價值觀的公益事業。',
        "Every day, developers and nonprofits are using technology to tackle some of the world's most pressing challenges.":
          '每天都有開發者和非營利組織運用技術應對世界上一些最緊迫的挑戰。',
        'Our role is to help make that work possible by connecting people with the tools, resources, and opportunities they need to create meaningful impact. When more builders can turn ideas into action, we unlock progress that reaches far beyond technology itself.':
          '我們的職責是為人們連線所需的工具、資源和機會，讓這項工作成為可能併產生切實影響。當更多建設者能夠將想法付諸行動時，我們就能推動超越技術本身的進步。',
        'Head of Social Impact': '社會影響力負責人',
        'Qualifying nonprofits, 501(c)(3) or equivalent': '符合條件的非營利組織（501(c)(3) 或同等資格）',
        'get exclusive access to a free GitHub Team plan or 25% off the GitHub Enterprise Cloud plan.':
          '可專享免費的 GitHub Team 方案，或以 75 折購買 GitHub Enterprise Cloud 方案。',
        'Email GitHub Social Impact': '給 GitHub 社會影響力團隊傳送電子郵件',
        'Latest insights': '最新洞察',
        '1 May 2026': '2026 年 5 月 1 日',
        '15 April 2026': '2026 年 4 月 15 日',
        '26 June 2026': '2026 年 6 月 26 日',
        'April 2026': '2026 年 4 月',
        'June 2026': '2026 年 6 月',
        'GitHub and UNDP team up to advance development priorities in Ghana with open source':
          'GitHub 與聯合國開發計劃署攜手透過開源推動迦納的發展重點',
        'Read more': '閱讀更多',
        'Coding for a cause: How to turn your next workshop into a force for good': '為公益而程式設計：如何讓下一場工作坊成為向善的力量',
        'Developer policy update: Intermediary liability, copyright, and transparency': '開發者政策更新：中介責任、版權與透明度'
      }
    ],
    [
      'main:has(> react-app[app-name="landing-pages"][initial-path="/about/diversity"])',
      {
        'Diversity, inclusion & belonging': '多元化、包容與歸屬感',
        'Global diversity, inclusion, and belonging at GitHub': 'GitHub 的全球多元化、包容與歸屬感',
        'Everyone should have the opportunity to learn, contribute, and grow through software development. We’re working to make that possible for developers everywhere.':
          '每個人都應有機會通過軟體開發學習、貢獻和成長。我們正努力讓世界各地的開發者都能實現這一點。',
        'See open roles': '檢視職位空缺',
        'See people and culture': '瞭解員工與文化',
        'Developers building together on GitHub': '名開發者在 GitHub 上共同構建',
        'Organizations building together on GitHub': '個組織在 GitHub 上共同構建',
        'Students reached through GitHub Education': '名學生通過 GitHub Education 獲得支援',
        'Global community': '全球社群',
        'An on-ramp for every developer': '為每位開發者鋪設成長之路',
        'We prioritize global accessibility—through localization, outreach, and community building—so the next generation of developers can find their way in.':
          '我們通過本地化、外展和社群建設優先推動全球無障礙，讓下一代開發者找到進入行業的道路。',
        Education: '教育',
        'On-ramp the next generation': '為下一代鋪路',
        'The MLH Fellowship, powered by GitHub, pairs students with open source projects and mentors across 32+ regions—and GitHub Education has reached 2.5M+ students worldwide.':
          '由 GitHub 支援的 MLH Fellowship 將學生與 32 個以上地區的開源專案及導師配對；GitHub Education 已惠及全球超過 250 萬名學生。',
        'Explore GitHub Education': '探索 GitHub Education',
        'Inclusive language': '包容性語言',
        'We helped lead the industry shift from “master” to “main,” and GitHub for mobile now ships in five languages so more developers can build in their own.':
          '我們推動業界從「master」轉向「main」，GitHub 移動應用如今也提供五種語言，讓更多開發者能夠使用自己的語言構建專案。',
        'Read about the update': '閱讀更新說明',
        Representation: '多元代表性',
        'Amplify new voices': '讓更多聲音被聽見',
        'GitHub Sponsors funds the maintainers we all depend on, while The ReadME Project and GitHub Stars give a diverse range of developers a global stage.':
          'GitHub Sponsors 為我們賴以依靠的維護者提供資助；The ReadME Project 和 GitHub Stars 則為不同背景的開發者提供全球舞臺。',
        'See ReadME': '檢視 ReadME',
        'People & culture': '員工與文化',
        'Teams that reflect the world': '打造映照世界多樣性的團隊',
        'We want our teams to mirror the global developer community, so we invest in diverse perspectives, backgrounds, and life experiences—backed by continuous learning, allyship training, and close partnership with our Communities of Belonging.':
          '我們希望團隊能夠體現全球開發者社群的多樣性，因此重視不同觀點、背景和人生經歷，並通過持續學習、盟友培訓以及與歸屬感社群的緊密合作提供支援。',
        'Learn more about people & culture': '進一步瞭解員工與文化',
        Hiring: '招聘',
        'Apply data to hiring': '運用資料改進招聘',
        'We set and track ambitious hiring, retention, and promotion goals for underrepresented communities.':
          '我們為代表性不足的群體設定並跟蹤積極的招聘、留任和晉升目標。',
        'Learn more': '瞭解更多',
        Accountability: '責任與問責',
        'Hold ourselves accountable': '主動承擔責任',
        'Our annual Diversity Report brings transparency to representation across technical roles and leadership.':
          '年度多元化報告公開技術崗位和領導層的代表性情況。',
        'Read the report': '閱讀報告',
        Support: '支援',
        'Support for Hubbers': '為 GitHub 員工提供支援',
        'Competitive benefits include mental-health services, a wellness stipend, an annual learning budget, and back-up care.':
          '完善的福利包括心理健康服務、健康津貼、年度學習預算和備用照護服務。',
        'Social impact': '社會影響力',
        'Technology as a force for good': '讓科技成為向善的力量',
        'GitHub Social Impact empowers developers, nonprofits, and NGOs to drive positive, lasting change—with GitHub products, brand, resources, and people.':
          'GitHub 社會影響力團隊運用 GitHub 的產品、品牌、資源和人才，幫助開發者、非營利組織及非政府組織推動積極而持久的改變。',
        'Learn more about Social Impact': '進一步瞭解社會影響力',
        'Four key focus areas': '四個重點領域',
        'Skilling, accessibility, sustainability, and humanitarian response—where we can make the most lasting contributions.':
          '技能培養、無障礙、可持續發展和人道主義援助——我們可以在這些領域做出最持久的貢獻。',
        'See focus areas': '檢視重點領域',
        'Verified nonprofits get a free GitHub Team plan or 25% off GitHub Enterprise Cloud to accelerate their missions.':
          '經認證的非營利組織可免費使用 GitHub Team，或以 75 折購買 GitHub Enterprise Cloud，加快實現使命。',
        'See GitHub for Nonprofits': '檢視 GitHub 非營利組織計劃',
        'GitHub Gives': 'GitHub 公益捐贈',
        Philanthropy: '慈善事業',
        'We match employee donations up to $15,000 a year and give $25 per volunteer hour to the nonprofits they choose.':
          '我們每年為員工捐款提供最高 15,000 美元的配捐，並按每小時 25 美元向員工選擇的非營利組織捐贈志願服務款項。',
        'Explore Social Impact': '探索社會影響力',
        'Build what’s next—with all of us': '與我們攜手構建未來',
        'GitHub is as global as the developer community it serves. Come help us make software development open to everyone.':
          'GitHub 與服務的開發者社群一樣遍佈全球。加入我們，讓每個人都能參與軟體開發。',
        'See career opportunities': '檢視職業機會',
        'Advocating for developers everywhere': '為世界各地的開發者發聲',
        'Privacy & security': '隱私與安全',
        'Protect privacy and security': '保護隱私與安全',
        'We defend developers’ ability to collaborate and protect the privacy and security of people everywhere, especially at-risk populations.':
          '我們維護開發者協作的權利，保護世界各地人們的隱私與安全，尤其關注面臨風險的群體。',
        'See the developer policy': '檢視開發者政策',
        Opportunity: '發展機會',
        'Champion developer opportunity': '推動開發者機會平等',
        'We’ve supported DACA and joined amicus briefs so international students can stay, learn, and build in their communities.':
          '我們支援 DACA 並參與法庭之友意見書，幫助國際學生留在社群中學習、生活和建設。',
        'Civic engagement': '公民參與',
        'Promote civic engagement': '促進公民參與',
        'We back civic participation—including paid time off for Hubbers to vote and serve as election workers.':
          '我們支援公民參與，包括為 GitHub 員工提供帶薪假期，讓他們投票或擔任選務工作人員。'
      }
    ],
    [
      'main:has(> react-app[app-name="landing-pages"][initial-path="/frequently-asked-questions"])',
      {
        'Everything you want to know about GitHub': '關於 GitHub 你想了解的一切',
        'Contact us': '聯絡我們',
        'Answers to common questions about GitHub': 'GitHub 常見問題解答',
        'Frequently Asked Questions': '常見問題',
        'Frequently asked questions': '常見問題',
        'What is GitHub and how does it work?': '什麼是 GitHub？它如何運作？',
        'GitHub is the home for all developers—a platform where you can share code, contribute to open source projects, or even automate your workflow with tools like GitHub Actions and Packages. If you’re just getting started with GitHub, you may know us best as a place for version control and collaboration.':
          'GitHub 是所有開發者的家園——你可以在這裡分享程式碼、參與開源專案，甚至使用 GitHub Actions 和 Packages 等工具自動化工作流。如果你剛開始使用 GitHub，可能最熟悉它的版本控制與協作功能。',
        'How do I see GitHub’s availability?': '如何檢視 GitHub 的服務狀態？',
        'Check our real-time status report': '檢視即時狀態報告',
        'Why is GitHub so popular?': 'GitHub 為什麼如此受歡迎？',
        'GitHub is built by developers for developers, and we’re proud to be home to the world’s largest open source community. With 50 million developers and millions more open source projects, GitHub has become the go-to place to collaborate and build software together.':
          'GitHub 由開發者為開發者打造，我們很自豪能成為全球最大的開源社群的家園。GitHub 擁有 5,000 萬名開發者和數百萬個開源專案，已成為大家協作並共同構建軟體的首選平臺。',
        'See how we got here': '瞭解 GitHub 的發展歷程',
        'Who is GitHub for?': '誰適合使用 GitHub？',
        'You! And it’s not just developers who build on GitHub—Fortune 500 companies, small teams, project managers, and college professors all use GitHub to do their best work, in one place.':
          '就是你！在 GitHub 上構建專案的不只有開發者——財富 500 強企業、小型團隊、專案經理和大學教授都在同一平臺上使用 GitHub 做好自己的工作。',
        'Meet our community': '認識我們的社群',
        'Do people use GitHub only for code?': '人們使用 GitHub 只為了管理程式碼嗎？',
        'Nope. Like we mentioned above, different people and teams use GitHub for different projects. While we got our start as a version control platform, GitHub is now used to manage teams, share resumes, find new projects, track work, and host discussions, just to name a few.':
          '不只如此。正如前面所說，不同的人和團隊會使用 GitHub 開展不同專案。GitHub 最初是一個版本控制平臺，如今也用於管理團隊、分享簡歷、尋找新專案、跟蹤工作和開展討論等。',
        'Explore what people are building on GitHub': '探索大家在 GitHub 上構建的專案',
        'Why should I use GitHub?': '我為什麼應該使用 GitHub？',
        'GitHub isn’t just a place to share code. It’s a chance to do something bigger. On GitHub, you can shape the future of software, work with the best developers in the world, and grow your skills and help others.':
          'GitHub 不只是分享程式碼的地方，也是參與更大事業的機會。在 GitHub 上，你可以塑造軟體的未來，與世界頂尖開發者合作，提升技能並幫助他人。',
        'See how the world uses GitHub': '瞭解世界如何使用 GitHub',
        'Are Git and GitHub the same?': 'Git 和 GitHub 是同一個東西嗎？',
        'Git is a version control system (VCS). GitHub is the platform where Git repositories can be hosted and teams can work on them together.':
          'Git 是一種版本控制系統 (VCS)。GitHub 則是託管 Git 倉庫、供團隊協同工作的 платформ。',
        'Check out the Git Handbook': '檢視 Git 手冊',
        'Do I need Git in order to use GitHub?': '使用 GitHub 必須安裝 Git 嗎？',
        'Nope. GitHub repositories can be accessed from both Git and Subversion (SVN) clients.':
          '不需要。GitHub 儲存庫既可透過 Git 用戶端存取，也可透過 Subversion (SVN) 用戶端存取。',
        'Learn more about support for Subversion clients': '進一步瞭解對 Subversion 客戶端的支援',
        'Is GitHub safe?': 'GitHub 安全嗎？',
        'Millions of teams trust GitHub to keep their work safe. While security incidents can happen, our GitHub Security Team goes beyond industry standards to keep you and your code secure.':
          '數百萬個團隊信任 GitHub 來保護他們的工作。雖然安全事件仍有可能發生，但 GitHub 安全團隊會超越行業標準，保護你和你的程式碼安全。',
        'Stay up to date on our security process': '瞭解我們的安全流程最新動態',
        'Is GitHub free?': 'GitHub 免費嗎？',
        'All GitHub users and teams get free, unlimited access to public and private repositories. But if you’re looking for more collaboration features, security controls, and deployment options, we also offer paid plans: GitHub Team at $4 USD per user/month and Enterprise $21 USD per user/month.':
          '所有 GitHub 使用者和團隊都可以免費且無限制地存取公開與私人儲存庫。如果你需要更多協作功能、安全控制與部署選項，我們也提供付費方案：GitHub Team 每位使用者每月 4 美元，Enterprise 每位使用者每月 21 美元。',
        'Compare all GitHub plans and pricing': '比較 GitHub 的所有方案和價格',
        'Is GitHub owned by Microsoft?': 'GitHub 屬於 Microsoft 嗎？',
        'Yes. Microsoft acquired GitHub in 2018.': '是的。Microsoft 於 2018 年收購了 GitHub。',
        'You can read more about it in': '你可以在這裡閱讀更多相關資訊',
        'our announcement here': '我們的公告',
        'How do I start using GitHub?': '如何開始使用 GitHub？',
        'We saved the best for last. All you need is a GitHub account and internet access.':
          '我們把最簡單的留到了最後。你只需要一個 GitHub 帳戶和網際網路連線。',
        'Get started with the "Hello World" guide': '從「Hello World」指南開始'
      }
    ],
    [
      'main > .container-xl.p-responsive.tmp-py-6',
      {
        Sitemap: '網站地圖',
        'Explore GitHub': '探索 GitHub',
        'Create GitHub Account': '建立 GitHub 帳戶',
        'GitHub Login': '登入 GitHub',
        'GitHub Pricing': 'GitHub 定價',
        'What is Git?': '什麼是 Git？',
        'GitHub Teams': 'GitHub 團隊版',
        'Slack Integration': 'Slack 整合',
        'CI/CD workflows - GitHub Actions': 'CI/CD 工作流 - GitHub Actions',
        'GitHub Apps': 'GitHub 應用',
        'GitHub for Enterprise': 'GitHub 企業版',
        'Enterprise Premium Support': '企業高階支援',
        'Enterprise Startups': '企業初創計劃',
        'GitHub Platform': 'GitHub 平臺',
        'Developer API': '開發者 API',
        Partners: '合作伙伴',
        'GitHub CLI': 'GitHub CLI',
        'GitHub Desktop': 'GitHub Desktop',
        'GitHub Mobile': 'GitHub 移動版',
        Features: '功能',
        'Code Review': '程式碼審查',
        'Code Search': '程式碼搜尋',
        'Copilot Business': 'Copilot Business',
        'Copilot Extensions': 'Copilot 擴充套件',
        'Copilot Plans': 'Copilot 方案',
        'Copilot Tutorials': 'Copilot 教程',
        'Actions - workflows': 'Actions - 工作流',
        'Secure your code': '保護程式碼安全',
        'Software supply chain': '軟體供應鏈',
        Hosting: '託管',
        'GitHub Sponsors': 'GitHub Sponsors',
        'The ReadME Project': 'The ReadME Project',
        Repositories: '倉庫',
        Collections: '集合',
        Topics: '主題',
        'Trending Repositories': '熱門倉庫',
        Resources: '資源',
        Articles: '文章',
        'AI Articles': 'AI 文章',
        'DevOps Articles': '開發運維文章',
        'Security Articles': '安全文章',
        'Software Development Articles': '軟體開發文章',
        Whitepapers: '白皮書',
        Solutions: '解決方案',
        'Executive Insights': '高管洞察',
        'Industry Solutions': '行業解決方案',
        'Financial Solutions': '金融解決方案',
        'Government Solutions': '政府解決方案',
        'Healthcare Solutions': '醫療健康解決方案',
        'Manufacturing Solutions': '製造業解決方案',
        'Nonprofit Solutions': '非營利組織解決方案',
        'Use Cases': '使用場景',
        'CI CD Use Cases': 'CI/CD 使用場景',
        'DevOps Use Cases': '開發運維使用場景',
        'DevSecOps Use Cases': '開發安全運維使用場景',
        'Additional Resources': '其他資源',
        Support: '支援',
        Docs: '文件',
        'CodeQL Documentation': 'CodeQL 文件',
        Advisories: '安全公告',
        'Community Discussions': '社群討論',
        Skills: '技能',
        Status: '狀態',
        'Contact GitHub': '聯絡 GitHub',
        'GitHub About': '關於 GitHub',
        Blog: '部落格',
        Careers: '職業機會',
        Press: '新聞',
        'Social Impact': '社會影響力',
        'Diversity, Inclusion, and Belonging': '多元化、包容與歸屬感',
        Shop: '商店',
        'Customer Stories': '客戶案例',
        Education: '教育',
        'GitHub Roadmap': 'GitHub 路線圖',
        FAQs: '常見問題',
        Learn: '學習',
        'Compare GitHub to DevOps Tools': '比較 GitHub 與開發運維工具',
        'Learning Pathways': '學習路徑',
        'The State of the Octoverse': 'Octoverse 狀態報告'
      }
    ]
  ]
} satisfies PageDictionary
