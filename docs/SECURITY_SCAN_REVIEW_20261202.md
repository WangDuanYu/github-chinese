# 2026-12-02 安全扫描审核记录

本轮最初的 58 条扫描结果由 **25 条依赖告警与 33 条源码告警**组成。扫描结果需要结合数据来源、实际执行方式和测试判断，不代表确认存在 58 个可利用漏洞。

- 25 条依赖告警通过实际升级依赖和更新 `bun.lock` 处理，包含开发依赖的 Trivy 复扫结果为 **0**；未通过忽略公告、排除开发依赖或过滤严重程度消除结果。
- 33 条源码告警中，22 条词典相关结果由对应词典修复处理；1 条路径通配符结果通过替换存在回溯风险的实现处理。
- 其余 **10 条**是本记录逐条审核的审计规则误报。对应源码保留原有功能，没有通过更换等价构造写法规避检测，也没有为其禁用规则、添加 `nosemgrep` 或自动关闭告警。

本记录只判断所列结果对应的数据流和正则风险，不保证相关模块不存在其他问题。审核基于 Semgrep OSS 1.187.0 的首次分析结果，告警编号属于 `setube/github-chinese`。扫描配置与工具边界见 [安全扫描说明](SECURITY_SCANNING.md)。

## 已实际修复的路径通配符风险

原 `src/shared/settings.ts` 将用户设置中的 `*`、`**` 拼成重复正则通配符。规则 `/**a**a**a**a**a**a**a**a**a**a**a**a**b` 对仅 81 个字符的失配路径，在独立 Node 进程中运行 3 秒仍未结束。

现实现使用状态表匹配，时间复杂度为 `O(规则长度 × 路径长度)`、空间复杂度为 `O(路径长度)`，不再构造路径正则。保留单星、双星、字面元字符、大小写、末尾斜杠和下级路径语义。相关回归包括：

- [settings.test.ts](../tests/unit/shared/settings.test.ts)：短路径与星号组合对旧行为的约 29,000 组对照，以及 Unicode 大小写、换行、字面元字符等边界。
- [path-pattern-security.test.ts](../tests/unit/shared/path-pattern-security.test.ts)：在独立进程中对重叠单星、双星模式分别验证匹配和失配，子进程设置 10 秒硬时限，避免出现回归时阻塞整个测试进程。

## 10 条误报的逐项证据

### #38：词典正则的捕获组计数

- 位置：`scripts/check-locale.ts:247`，`countGroups()`。规则：`detect-non-literal-regexp`。
- 正则来源：检查器从仓库词典或开发者在命令行中明确指定的词典模块读取 `RegExp`；模块本身已经作为 TypeScript 代码加载，不属于网页或网络提供的正则字符串。
- 执行边界：在正则源码后追加一个空备选，仅对空字符串执行 `exec('')` 以获得捕获组数量。没有把网页正文或用户搜索内容作为被测字符串。
- 现有测试：[check-locale.test.ts](../tests/unit/scripts/check-locale.test.ts) 中的捕获组越界、`$10` 和行内句引用槽位用例验证计数结果。该结论依赖词典代码受信，不能据此开放加载远程词典代码。

### #39：词典正则的命名组读取

- 位置：`scripts/check-locale.ts:252`，`groupNames()`。规则：`detect-non-literal-regexp`。
- 正则来源与 #38 相同，来自受信词典模块。
- 执行边界：只执行空字符串，读取结果的 `groups` 键；没有从网页文本构造组名或正则。
- 现有测试：[check-locale.test.ts](../tests/unit/scripts/check-locale.test.ts) 的“替换中的 `$<名称>`”用例同时覆盖无命名组、拼错组名和合法组名，在普通规则、属性规则及行内句中检查一致行为。

### #40：正则单字符成分的样例生成

- 位置：`scripts/check-locale.ts:603`，`sampleChar()`。规则：`detect-non-literal-regexp`。
- 来源边界：`atom` 由同文件的 `tokenEnd()` 从受信词典正则中截取，范围是单个字面字符、转义或字符类，不包含任意分组及其重复量词；`flags` 也来自该词典的 `RegExp`。
- 执行边界：构造加首尾锚点的单字符匹配器，候选取自单字符常量、字面字符和字符类中写出的字符。不会对长网页文本执行该匹配器。
- 现有测试：[check-locale.test.ts](../tests/unit/scripts/check-locale.test.ts) 的“字符类里没有常用示例字符”覆盖 `[smhd]`、`[·•]` 的推导，并确认其后出现的嵌套量词仍会被真实回溯检查发现。

### #41：同一单字符匹配器的第二处数据流定位

- 位置：`scripts/check-locale.ts:603`，与 #40 同一构造。规则：`detect-non-literal-regexp`。
- `atom` 和 `flags` 均来自上述受信词典正则，而非外部请求；构造时还移除了会改变反复执行起点的 `g`、`y` 标志。
- 此处是同一构造产生的另一条数据流告警，没有额外的长输入执行入口。样例生成之后，对完整正则的回溯计时另在线程中进行，并有单个输入的硬超时。
- 现有测试：除 #40 的字符类用例外，[check-locale.test.ts](../tests/unit/scripts/check-locale.test.ts) 的回溯检查组覆盖含前缀、槽位和嵌套量词的情况。这里没有把有限测试解释为任意正则安全。

### #42：采集脚本的本地链接跟随规则

- 位置：`scripts/harvest.ts:106`，`expandFollow()`。规则：`detect-non-literal-regexp`。
- 正则来源：`main()` 通过 `--urls` 指定路径读取本地 JSON；默认文件为仓库的 [harvest-urls.json](../scripts/harvest-urls.json)。远端页面只提供待测试的链接，不提供 `follow.pattern`。
- 默认配置审核：11 个跟随规则都是带首尾锚点的 GitHub/Gist 路由正则，使用固定前缀、数字、十六进制或单段路径字符类，没有嵌套重复量词。
- 测试边界：[harvest-extract.test.ts](../tests/unit/scripts/harvest-extract.test.ts) 只直接覆盖采集文本提取，不直接证明 `expandFollow()` 的正则安全。此项结论来自本地配置来源追踪和默认规则审核；开发者自行提供的配置仍须受信，不应将该接口改成接受远端正则。

### #43：图标渲染页的 HTML 模板

- 位置：`scripts/render-icons.ts:26`，`renderPage()`。规则：`html-in-template-string`。
- `dataUrl` 只有一个调用来源：`renderMaster()` 将本地 SVG 经 `Buffer.from(svg).toString('base64')` 编码后加固定 `data:image/svg+xml;base64,` 前缀。编码输出不含可闭合双引号属性或创建 HTML 标签的字符。
- 另一个插值 `size` 来自固定数值 `RENDER_SIZE = 512`。SVG 原文没有直接拼入渲染页 HTML。
- 测试边界：目前没有直接覆盖 `renderPage()` 的独立单元测试，此项依据唯一调用点、固定数值和 base64 字符范围审核。若未来接收任意 URL 字符串或可编辑尺寸，应重新审核，不能沿用本结论。

### #44：内置词典的行内句正则编译

- 位置：`src/core/inline-key.ts:66`，`patternRegExp()`。规则：`detect-non-literal-regexp`。
- 正则来源：运行时调用点为 `matcher.ts` 的 `addInline()`，输入来自打包语言包；开发工具调用点为 `check-locale.ts`。`locale-loader.ts` 使用固定的两种语言脚本文件，在扩展隔离环境登记语言包，不从网页接收 `RegExp`；自定义翻译条目是字符串表，不是此正则入口。
- 转换内容：把词典预定义的槽位写法替换为固定私用区字符或固定字符类，未拼接网页内容。实际页面调用在 `inline.ts` 检查 `MAX_SENTENCE_KEY = 300` 后才执行匹配。
- 现有测试：[inline-key.test.ts](../tests/unit/core/inline-key.test.ts) 覆盖通用/数字槽位、标志保留及键长上限与引擎一致；[check-locale.test.ts](../tests/unit/scripts/check-locale.test.ts) 以槽位转换后的正则执行回溯检查。300 字符上限本身不能证明任意嵌套量词安全，结论同时依赖词典代码受信及词典回溯校验。

### #67：企业版主机名的固定校验正则

- 位置：`src/shared/enterprise.ts:42`，固定 `HOST_RE` 的执行点。规则：`detect-redos`。
- 实际表达式为 `^[a-z\d_-]+(?:\.[a-z\d_-]+)*$`。点分隔符不属于标签字符类，因此每段标签与分隔符只有一种切分，重复组没有可相互替代的消费路径。
- 执行前还先通过 `URL` 解析，读取小写化后的 `hostname`；没有从输入构造正则。误报判断针对该表达式的重复歧义，不以 DNS 主机名长度限制为前提。
- 现有测试：[enterprise.test.ts](../tests/unit/shared/enterprise.test.ts) 覆盖正常/错误地址、IP、国际化域名及保留域名；新增 [security-reviewed-regex-20261202.test.ts](../tests/unit/shared/security-reviewed-regex-20261202.test.ts) 在独立进程中验证 2,000、8,000、32,000、100,000 段主机名的匹配和末尾失配。

### #68：Markdown 块起点的分隔线检查

- 位置：`src/shared/release-notes.ts:192`，`isBlockStart()` 中执行固定 `RULE_RE`。规则：`detect-redos`。
- 实际表达式为 `^ {0,3}([-*_])(?: *\1){2,} *$`。开头最多三个空格；每轮重复都必须消费一个固定的 `-`、`*` 或 `_` 标记。空格与标记互斥，不能把同一段非空内容以多种方式拆入重复组。
- 新增独立进程测试将长分隔线放在两个普通段落之间，确认块边界行为；再追加失配字符，确认仍保留为段落内容。输入从三个连续标记开始，避免被别的 Markdown 语法识别为嵌套列表。
- 测试：[release-notes.test.ts](../tests/unit/shared/release-notes.test.ts) 的普通 Markdown 解析用例，以及 [security-reviewed-regex-20261202.test.ts](../tests/unit/shared/security-reviewed-regex-20261202.test.ts) 的四档长输入用例。

### #69：Markdown 主循环的分隔线检查

- 位置：`src/shared/release-notes.ts:243`，`parseMarkdown()` 中执行同一个固定 `RULE_RE`。规则：`detect-redos`。
- 表达式及其分隔互斥证据与 #68 相同；这是同一表达式的第二个调用点，没有另一个动态表达式。
- 新增独立进程测试直接传入长分隔线，确认被略过；传入末尾追加 `x` 的长失配行，确认作为普通段落保留。
- 测试同 #68。长输入验证只针对分隔线表达式及这两个调用点，不证明任意长 Markdown 都安全，也不覆盖或消除深层列表递归等其他解析器风险。

## 验证与后续审核条件

新增的主机名/分隔线测试共 2 项，独立子进程均设置 10 秒硬时限。它们补充验证约二十万字符输入的匹配与失配；有限压力测试不是所有输入复杂度的证明，判断还依赖上面的字符集合互斥及来源分析。

如果未来允许远端或网页提供词典/采集正则、放开槽位匹配长度、改变单字符采样范围、让图标模板接收任意字符串，或者改变固定正则的分隔符集合，应重新审核相应结果。此次没有因为告警数量而扩大扫描排除范围，也没有把误报审核记录当作真实漏洞修复。
