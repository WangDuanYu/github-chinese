/** CodeQL 工具状态页的脱敏 DOM；仅保留标准诊断，不含账户、表单或运行日志。 */
export const CODEQL_DIAGNOSTICS_PATH =
  '/octo-org/hello-world/security/code-scanning/tools/CodeQL/status/configurations/automatic/0123456789abcdef'
export const BUILD_MODES_HREF =
  'https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/codeql-code-scanning-for-compiled-languages#comparison-of-the-build-modes'
export const GRADLE_PLUGIN = 'org.gradle:github-dependency-graph-gradle-plugin'
export const ORIGIN_TITLE = 'Missing origin verification in `postMessage` handler'
export const ORIGIN_SHORT_TITLE = 'Missing origin verification in handler'
export const ORIGIN_DESCRIPTION = 'Postmessage handler has no origin check.'
export const QUALITY_TITLE = 'Low Java analysis quality'
export const DEPENDENCY_TITLE = 'Failed to extract dependency information from build tool tool Gradle'
export const GRAPH_TITLE = 'Java analysis failed to extract a dependency graph from Gradle'
export const NO_BUILD_TITLE = "Java was extracted with build-mode set to 'none'"
export const DEPENDENCY_DESCRIPTION =
  "Build tool(s) should have been able to provide a recommended classpath but the attempt failed. Extraction will continue, but external dependencies will be inferred from the Java package names used. Consider troubleshooting the build tool error or using a build mode other than 'none'."
export const GRAPH_PREFIX = 'Running the Gradle plugin '
export const GRAPH_SUFFIX =
  ' failed. This means precise dependency information will be unavailable, and so dependencies will be guessed based on Java package names. Consider investigating why this plugin fails to run.'
export const NO_BUILD_DESCRIPTION =
  "Java was extracted with build-mode set to 'none'. This means that all Java source in the working directory will be scanned, with build tools such as Maven and Gradle only contributing information about external dependencies."

export function qualityPrefix(calls = '60', callsThreshold = '85', types = '80', typesThreshold = '85'): string {
  return `Scanning Java code completed successfully, but the scan encountered issues. This may be caused by problems identifying dependencies or use of generated source code. Some metrics of the database quality are: Percentage of calls with call target: ${calls} % (threshold ${callsThreshold} %). Percentage of expressions with known type: ${types} % (threshold ${typesThreshold} %). Ideally these metrics should be above their thresholds. Addressing these issues is advisable to avoid false-positives or missing results. If they cannot be addressed, consider scanning Java using either the `
}

export function qualityHtml(calls = '60', callsThreshold = '85', types = '80', typesThreshold = '85'): string {
  return `${qualityPrefix(calls, callsThreshold, types, typesThreshold)}<code id="autobuild">autobuild</code> or <code id="manual">manual</code> <a id="build-modes" href="${BUILD_MODES_HREF}">build modes</a>.`
}

function diagnostic(id: string, title: string, html: string): string {
  return `<toggle-message><div class="width-full"><div><button data-target="toggle-message.handle" aria-labelledby="${id}-tooltip" type="button"></button><tool-tip id="${id}-tooltip" role="tooltip">Toggle more details</tool-tip></div><div class="d-flex flex-self-center"><h4 class="h5 flex-1" id="${id}-title">${title}</h4></div><div class="width-full mt-1 cs-status-message" data-target="toggle-message.description"><p class="md-paragraph" id="${id}-description">${html}</p></div></div></toggle-message>`
}

export const CODEQL_DIAGNOSTICS_BODY = `<main>
  <p id="warning-count">Warnings detected in 1 configuration.</p>
  <a id="view-configuration" href="${CODEQL_DIAGNOSTICS_PATH}">View configuration</a>
  <span id="configuration-label" class="ActionListItem-label">language:java-kotlin</span>
  <span id="configuration-value">/language:java-kotlin</span>
  <span id="query-suite-label">Query suite</span><span id="query-suite-value">security-extended</span>
  <span id="extensions-label">Extensions</span><span id="extension-value">codeql/java-queries (1.12.2)</span>
  <p id="status-count">1 warning and 3 suggestions</p>
  <p id="loading-files">Loading scanned files information .</p>
  <message-list>
    <div id="diagnostics">
      ${diagnostic('quality', QUALITY_TITLE, qualityHtml())}
      ${diagnostic('dependency', DEPENDENCY_TITLE, DEPENDENCY_DESCRIPTION)}
      ${diagnostic('graph', GRAPH_TITLE, `${GRAPH_PREFIX}<code id="gradle-plugin">${GRADLE_PLUGIN}</code>${GRAPH_SUFFIX}`)}
      ${diagnostic('no-build', NO_BUILD_TITLE, NO_BUILD_DESCRIPTION)}
      ${diagnostic('custom', 'Custom diagnostic produced by build', 'Unrecognized custom log output.')}
    </div>
    <button id="show-diagnostics" type="button"><span class="Button-label">Show <span id="show-more" data-target="message-list.more">2 more</span><span id="show-less" data-target="message-list.less" hidden>less</span></span></button>
  </message-list>
  <pre id="raw-log">${QUALITY_TITLE}
${DEPENDENCY_DESCRIPTION}</pre>
  <div class="markdown-body" id="user-body"><h4>${QUALITY_TITLE}</h4><p>${DEPENDENCY_DESCRIPTION}</p><p>${ORIGIN_DESCRIPTION}</p></div>
  <p id="ordinary-title">${QUALITY_TITLE}</p>
</main>`

export const CODEQL_DIAGNOSTICS_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fixture CodeQL diagnostics</title></head><body class="logged-in">${CODEQL_DIAGNOSTICS_BODY}</body></html>`
