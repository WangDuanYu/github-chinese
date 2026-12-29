# 安全扫描

项目保留 GitHub 的 CodeQL 默认设置，另通过 `.github/workflows/security.yml` 运行三个第三方工具。推送到 `main`、向 `main` 提交拉取请求时运行，每周定时复查，也可在 Actions 的「安全扫描」中手动运行。

| 工具       | 扫描范围                                                                                              | 结果位置                      |
| ---------- | ----------------------------------------------------------------------------------------------------- | ----------------------------- |
| Semgrep CE | `src`、`scripts`、`wxt.config.ts` 中的 JavaScript、TypeScript 安全模式，以及 Vue 模板的 `v-html` 风险 | Code scanning，类别 `semgrep` |
| Trivy      | `bun.lock` 中锁定的依赖版本，覆盖开发依赖；保留尚无修复版本的漏洞                                     | Code scanning，类别 `trivy`   |
| zizmor     | GitHub Actions 工作流和 Dependabot 配置                                                               | Code scanning，类别 `zizmor`  |

## 范围与限制

- Semgrep 使用固定提交的官方浏览器、语言和 Vue 安全规则，保留 `src/locales` 中的函数；测试夹具、安装目录、构建产物和采集数据不作为扫描目标。Vue 模板规则用于补充检查，不代表对所有 Vue 单文件组件逻辑的完整分析。
- Trivy 直接读取已提交的 Bun 文本锁文件，无需安装或执行项目依赖。跳过测试夹具及生成目录，不过滤低危或尚无补丁的依赖漏洞。
- 不需要额外的商业服务账号或 API 密钥，不消耗 AI Scan 的模型配额。Semgrep 使用 CE 模式并关闭遥测；源码不上传到 Semgrep App。漏洞数据库及 GitHub 元数据仍需联网更新。
- 每个工具单独上传 SARIF，并使用固定类别，避免工具之间覆盖结果。扫描命令或上传失败会使任务失败，不会用空报告代替失败。成功扫描时发现的问题在代码扫描页面处理，不以漏洞数量直接阻止发行版任务。
- 使用 `pull_request` 事件，不用具有额外权限的 `pull_request_target`。只有扫描任务获授 `security-events: write`，检出代码不保留凭据。

## 维护

- Action 引用固定完整提交哈希，由 Dependabot 的 `github-actions` 更新任务维护；Bun 依赖继续由原有任务维护。普通依赖更新等待至少 7 天，安全更新沿用 Dependabot 自身的安全更新流程。
- 工具版本在工作流中明确指定；升级 Semgrep、Trivy、zizmor 时同时检查其 CLI、SARIF 输出和 Bun/Vue 支持。Semgrep 规则仓库的固定提交也需定期复核升级。
- 现有发布工作流的打包、签名、发布权限保持原有用途；已关闭其不需要的依赖缓存与检出凭据持久化。
- 可用 `actionlint .github/workflows/security.yml .github/workflows/release.yml` 检查工作流语法，用 `zizmor --no-online-audits --collect=all -- .github` 复查工作流和 Dependabot 配置。

## 依赖安全修复

- `domutils` 的两条依赖链统一使用 4.1.2，`postcss-selector-parser` 使用 7.1.8。Firefox 校验工具间接使用的 `cheerio-select` 和 `css-select` 6 仍调用 `DomUtils.isTag`。Bun 在安装时通过 `patches/` 中的补丁从 `domhandler` 重新导出这个函数。升级时应复查能否移除补丁，并验证 Cheerio 选择器和 `bun run lint:firefox`。
- 安装依赖时使用 `package.json` 声明的 Bun 1.4.5，并提交由 Bun 生成的 `bun.lock`。该版本支持本项目使用的版本选择器覆盖；Bun 1.3.14 会忽略 `minimatch@10`，无法应用完整修复。
- `overrides` 将上游暂未升级的间接依赖固定为 `cross-spawn` 7.1.2、`glob` 14.0.7、`node-forge` 1.4.4，并仅将 10.x 的 `minimatch` 升至 11.0.10。保留 `web-ext`、Firefox 构建与扩展校验所需的 3.x `minimatch` API，不应将所有 `minimatch` 主版本统一替换。升级上游依赖时应复查是否仍需这些覆盖，并运行 Firefox 构建、`web-ext lint` 和包含开发依赖的 Trivy 复扫。
- `node-forge` 的 CVE-2026-85393 已由官方 [GHSA-2g46-22mc-6gwp](https://github.com/digitalbazaar/forge/security/advisories/GHSA-2g46-22mc-6gwp) 确认在 1.4.1 修复；旧的重复公告已经撤回。此处采用包含后续安全修复的 1.4.4，不通过忽略公告或排除开发依赖消除告警。
- TypeScript 使用现有工具链共同支持的 6.0.x。TypeScript 7 的原生编译器不再提供现有 `vue-tsc` 依赖的 `typescript/lib/tsc` API，`typescript-eslint` 8.74 也明确不支持 TypeScript 7；升级编译器前应同时确认 Vue 类型检查和 ESLint 的 API 兼容性，不能只验证构建产物。
