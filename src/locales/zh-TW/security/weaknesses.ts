import type { PageDictionary } from '../../../core/types'

/** MITRE CWE 名稱與標準說明：只用於 GitHub 警示的弱點中繼資料卡片，不翻譯公告內文。 */
export default {
  contextual: [
    [
      'details[data-component="AlertMetadataDetails"] a[href^="https://cwe.mitre.org/data/definitions/"], .js-repository-advisory-details details[name="cwe_summary"] h4 > a[href^="/advisories?query=cwe"], .js-cwe-link[data-cwe-id][data-cwe-name] > span.color-fg-default',
      {
        'Improper Input Validation': '輸入驗證不當',
        'Improper Authentication': '身分驗證不當',
        'Improper Neutralization of Special Elements used in a Command': '命令中的特殊元素處理不當',
        'Untrusted Search Path': '不受信任的搜尋路徑',
        'Improper Limitation of a Pathname to a Restricted Directory': '未正確將路徑名稱限制於受限目錄內',
        'Relative Path Traversal': '相對路徑周遊',
        'Improper Resolution of Path Equivalence': '路徑等價關係解析不當',
        'Improper Link Resolution Before File Access': '存取檔案前連結解析不當',
        'Improper Neutralization of Special Elements in Output Used by a Downstream Component': '下游元件所用輸出中的特殊元素處理不當',
        'Improper Neutralization of Special Elements used in an OS Command': '作業系統命令中的特殊元素處理不當',
        'Improper Neutralization of Input During Web Page Generation': '網頁產生期間的輸入處理不當',
        'Improper Neutralization of Script-Related HTML Tags in a Web Page': '網頁中指令碼相關 HTML 標籤處理不當',
        'Improper Neutralization of Argument Delimiters in a Command': '命令中的引數分隔符處理不當',
        'XML Injection': 'XML 注入',
        'Improper Neutralization of CRLF Sequences': 'CRLF 序列處理不當',
        'Improper Control of Generation of Code': '程式碼產生控制不當',
        'Improper Neutralization of Directives in Statically Saved Code': '靜態儲存程式碼中的指示詞處理不當',
        'Improper Neutralization of CRLF Sequences in HTTP Headers': 'HTTP 標頭中的 CRLF 序列處理不當',
        'Improper Encoding or Escaping of Output': '輸出編碼或逸出不當',
        'Heap-based Buffer Overflow': '堆積緩衝區溢位',
        'Improper Restriction of Operations within the Bounds of a Memory Buffer': '記憶體緩衝區邊界內操作限制不當',
        'Improper Restriction of Operations within the Bounds of a Memory Buffe ...': '記憶體緩衝區邊界內操作限制不當',
        'Out-of-bounds Read': '越界讀取',
        'Improper Neutralization of Delimiters': '分隔符處理不當',
        'Improper Neutralization of Null Byte or NUL Character': '空位元組或 NUL 字元處理不當',
        'Improper Encoding or Decoding of Data': '資料編碼或解碼不當',
        'Improper Handling of Unicode Encoding': 'Unicode 編碼處理不當',
        'Improper Handling of URL Encoding (Hex Encoding)': 'URL 編碼處理不當（十六進位編碼）',
        'Improper Handling of Case Sensitivity': '大小寫區分處理不當',
        'Incorrect Behavior Order: Validate Before Canonicalize': '作業順序錯誤：先驗證後正規化',
        'Integer Overflow or Wraparound': '整數溢位或環繞',
        'Exposure of Sensitive Information to an Unauthorized Actor': '向未經授權的參與者洩漏敏感資訊',
        'Uncaught Exception': '未攔截的例外狀況',
        'Execution with Unnecessary Privileges': '以不必要的權限執行',
        'Incorrect Privilege Assignment': '權限指派錯誤',
        'Improper Privilege Management': '權限管理不當',
        'Improper Access Control': '存取控制不當',
        'Authentication Bypass by Spoofing': '透過偽冒略過驗證',
        'Improper Check for Certificate Revocation': '憑證撤銷檢查不當',
        'Cleartext Storage of Sensitive Information': '敏感資訊的明文儲存',
        'Insufficient Verification of Data Authenticity': '資料真實性驗證不足',
        'Origin Validation Error': '來源驗證錯誤',
        'Cross-Site Request Forgery': '跨站台要求偽造',
        'Time-of-check Time-of-use (TOCTOU) Race Condition': '檢查時與使用時的競爭條件 (TOCTOU)',
        'Uncontrolled Resource Consumption': '未受控的資源耗用',
        'Improper Resource Shutdown or Release': '資源關閉或釋放不當',
        'Asymmetric Resource Consumption (Amplification)': '非對稱資源耗用（放大）',
        'Inefficient Algorithmic Complexity': '演算法複雜度效率不佳',
        'Use After Free': '釋放後使用',
        'Uncontrolled Search Path Element': '未受控的搜尋路徑元素',
        'Unquoted Search Path or Element': '未加引號的搜尋路徑或元素',
        'Interpretation Conflict': '解譯衝突',
        'Unintended Proxy or Intermediary': '非預期的代理或中介',
        'NULL Pointer Dereference': 'NULL 指標取值',
        'Incorrect Behavior Order: Authorization Before Parsing and Canonicalization': '作業順序錯誤：先授權後剖析與正規化',
        'Improper Isolation or Compartmentalization': '隔離或分區不當',
        'Exposure of Resource to Wrong Sphere': '向錯誤的控制範圍公開資源',
        'Uncontrolled Recursion': '未受控的遞迴',
        'Protection Mechanism Failure': '保護機制失效',
        'Incorrect Comparison': '比較錯誤',
        'Incorrect Type Conversion or Cast': '型別轉換錯誤',
        'Incorrect Control Flow Scoping': '控制流程範圍錯誤',
        'Allocation of Resources Without Limits or Throttling': '資源配置未設限或未節流',
        'Inclusion of Functionality from Untrusted Control Sphere': '引入來自不受信任控制範圍的功能',
        'Excessive Iteration': '過多反覆運算',
        'Loop with Unreachable Exit Condition': '結束條件無法到達的迴圈',
        'Access of Resource Using Incompatible Type': '使用不相容型別存取資源',
        'Missing Authorization': '缺少授權',
        'Hidden Functionality': '隱藏功能',
        'Server-Side Request Forgery': '伺服器端要求偽造',
        'Improper Verification of Source of a Communication Channel': '通訊通道來源驗證不當',
        'Permissive Cross-domain Security Policy with Untrusted Domains': '允許不受信任網域的寬鬆跨網域安全性原則',
        'Improper Restriction of Rendered UI Layers or Frames': '呈現的介面層或框架限制不當',
        'Initialization of a Resource with an Insecure Default': '使用不安全的預設值初始化資源',
        'Improper Validation of Specified Quantity in Input': '輸入中指定數量的驗證不當',
        'Improper Validation of Syntactic Correctness of Input': '輸入語法正確性驗證不當',
        'Improperly Controlled Modification of Object Prototype Attributes': '物件原型屬性修改控制不當',
        'Inefficient Regular Expression Complexity': '規則運算式複雜度效率不佳',
        'Dependency on Vulnerable Third-Party Component': '相依於存在漏洞的協力廠商元件'
      }
    ],
    [
      'details[data-component="AlertMetadataDetails"] > div[data-component="Stack"] > span[data-view-component="true"], .js-repository-advisory-details details[name="cwe_summary"] > div > span[data-view-component="true"]',
      {
        'When an actor claims to have a given identity, the product does not prove or insufficiently proves that the claim is correct.':
          '當參與者聲稱具有某個身分時，產品未證實或未充分證實此聲稱屬實。',
        "The product searches for critical resources using an externally-supplied search path that can point to resources that are not under the product's direct control.":
          '產品使用外部提供的搜尋路徑尋找關鍵資源，而該路徑可能指向不受產品直接控制的資源。',
        'The product constructs all or part of a command using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the intended command when it is sent to a downstream component.':
          '產品使用來自上游元件且受外部影響的輸入建構命令的全部或部分內容，但未處理或未正確處理可能改變傳送至下游元件的預期命令的特殊元素。',
        'The product receives input or data, but it does not validate or incorrectly validates that the input has the properties that are required to process the data safely and correctly.':
          '產品接收輸入或資料，但未驗證或未正確驗證輸入是否具備安全且正確處理資料所需的屬性。',
        'The product uses external input to construct a pathname that is intended to identify a file or directory that is located underneath a restricted parent directory, but the product does not properly neutralize special elements within the pathname that can cause the pathname to resolve to a location that is outside of the restricted directory.':
          '產品使用外部輸入建構路徑名稱，原意是指向受限父目錄下的檔案或目錄，但未正確處理路徑名稱中可能使其解析至受限目錄以外位置的特殊元素。',
        'The product uses external input to construct a pathname that should be within a restricted directory, but it does not properly neutralize sequences such as .. that can resolve to a location that is outside of that directory.':
          '產品使用外部輸入建構本應位於受限目錄內的路徑名稱，但未正確處理 .. 等可能解析至該目錄以外位置的序列。',
        'The product is vulnerable to file system contents disclosure through path equivalence. Path equivalence involves the use of special characters in file and directory names. The associated manipulations are intended to generate multiple names for the same object.':
          '產品可能因路徑等價關係而洩漏檔案系統內容。路徑等價關係涉及在檔案名稱和目錄名稱中使用特殊字元。相關操作旨在為同一物件產生多個名稱。',
        'The product attempts to access a file based on the filename, but it does not properly prevent that filename from identifying a link or shortcut that resolves to an unintended resource.':
          '產品嘗試根據檔案名稱存取檔案，但未正確防止該檔案名稱指向解析至非預期資源的連結或捷徑。',
        'The product constructs all or part of a command, data structure, or record using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify how it is parsed or interpreted when it is sent to a downstream component.':
          '產品使用來自上游元件且受外部影響的輸入建構命令、資料結構或記錄的全部或部分內容，但未處理或未正確處理其中的特殊元素，導致傳送至下游元件時其剖析或解譯方式可能改變。',
        'The product constructs all or part of an OS command using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the intended OS command before it is sent to a downstream component.':
          '產品使用來自上游元件且受外部影響的輸入建構作業系統命令的全部或部分內容，但在傳送至下游元件之前，未處理或未正確處理可能改變預期作業系統命令的特殊元素。',
        'The product does not neutralize or incorrectly neutralizes user-controllable input before it is placed in output that is used as a web page that is served to other users.':
          '產品在將使用者可控制的輸入放入作為網頁提供給其他使用者的輸出之前，未處理或未正確處理該輸入。',
        'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes special characters such as <, >, and & that could be interpreted as web-scripting elements when they are sent to a downstream component that processes web pages.':
          '產品接收來自上游元件的輸入，但未處理或未正確處理 <、> 和 & 等特殊字元，導致它們在傳送至處理網頁的下游元件時可能被解譯為網頁指令碼元素。',
        'The product constructs a string for a command to be executed by a separate component in another control sphere, but it does not properly delimit the intended arguments, options, or switches within that command string.':
          '產品建構了一個命令字串，供另一控制範圍中的獨立元件執行，但未在該命令字串中正確分隔預期的引數、選項或開關。',
        'The product does not properly neutralize special elements that are used in XML, allowing attackers to modify the syntax, content, or commands of the XML before it is processed by an end system.':
          '產品未處理或未正確處理 XML 中使用的特殊元素，使攻擊者能夠在 XML 由最終系統處理之前修改其語法、內容或命令。',
        'The product uses CRLF (carriage return line feeds) as a special element, e.g. to separate lines or records, but it does not neutralize or incorrectly neutralizes CRLF sequences from inputs.':
          '產品將 CRLF（歸位換行字元）用作特殊元素，例如分隔行或記錄，但未處理或未正確處理輸入中的 CRLF 序列。',
        'The product constructs all or part of a code segment using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the syntax or behavior of the intended code segment.':
          '產品使用來自上游元件且受外部影響的輸入建構程式碼片段的全部或部分內容，但未處理或未正確處理可能改變預期程式碼片段語法或行為的特殊元素。',
        'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes code syntax before inserting the input into an executable resource, such as a library, configuration file, or template.':
          '產品接收來自上游元件的輸入，但在將輸入插入函式庫、設定檔或範本等可執行資源之前，未處理或未正確處理程式碼語法。',
        'The product receives data from an HTTP agent/component (e.g., web server, proxy, browser, etc.), but it does not neutralize or incorrectly neutralizes CR and LF characters before the data is included in outgoing HTTP headers.':
          '產品接收來自 HTTP 代理程式或元件（例如網頁伺服器、Proxy、瀏覽器等）的資料，但在將資料放入傳出的 HTTP 標頭之前，未處理或未正確處理 CR 和 LF 字元。',
        'The product prepares a structured message for communication with another component, but encoding or escaping of the data is either missing or done incorrectly. As a result, the intended structure of the message is not preserved.':
          '產品為與另一元件通訊準備結構化訊息，但未對資料編碼或逸出，或處理方式不正確。因此，訊息的預期結構未能保留。',
        'The product writes past the end of a buffer that was allocated on the heap.': '產品寫入的資料超出了在堆積上配置的緩衝區結尾。',
        'The product reads data past the end, or before the beginning, of the intended buffer.':
          '產品讀取了預期緩衝區結尾之後或起始位置之前的資料。',
        'The product does not neutralize or incorrectly neutralizes delimiters.': '產品未處理或未正確處理分隔符。',
        'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes NUL characters or null bytes when they are sent to a downstream component.':
          '產品接收來自上游元件的輸入，但在將其傳送至下游元件時，未處理或未正確處理 NUL 字元或空位元組。',
        'The product does not properly encode or decode data, resulting in unexpected values that are not equivalent to the original data.':
          '產品未正確對資料編碼或解碼，導致產生與原始資料不等價的非預期值。',
        'The product does not properly handle when an input contains Unicode encoding.': '產品未正確處理輸入包含 Unicode 編碼的情況。',
        'The product does not properly handle when all or part of an input has been URL encoded.':
          '產品未正確處理輸入的全部或部分內容經過 URL 編碼的情況。',
        'The product does not properly account for differences in case sensitivity when accessing or determining the properties of a resource, leading to inconsistent results.':
          '產品在存取資源或判斷資源屬性時，未正確考慮大小寫區分的差異，導致結果不一致。',
        'The product validates input before it is canonicalized.': '產品在正規化輸入之前驗證輸入。',
        'The product performs a calculation that can produce an integer overflow or wraparound when the logic assumes that the resulting value will always be larger than the original value. This occurs when an integer value is incremented to a value that is too large to store in the associated representation. When this occurs, the value may become a very small or negative number.':
          '產品執行的計算可能產生整數溢位或環繞，而邏輯卻假定結果值始終大於原始值。當整數值遞增至超出相應表示形式儲存範圍的值時，就會發生這種情況。此時，該值可能變成一個很小的數或負數。',
        'The product exposes sensitive information to an actor that is not explicitly authorized to have access to that information.':
          '產品向未被明確授權存取敏感資訊的參與者洩漏該資訊。',
        'An exception is thrown from a function, but it is not caught.': '函式擲出了例外狀況，但未攔截該例外狀況。',
        'The product performs an operation at a privilege level that is higher than the minimum level required, which creates new weaknesses or amplifies the consequences of other weaknesses.':
          '產品執行操作時使用的權限層級高於所需的最低層級，因而產生新的弱點或加重其他弱點的後果。',
        'A product incorrectly assigns a privilege to a particular actor, creating an unintended sphere of control for that actor.':
          '產品錯誤地向特定參與者指派權限，為該參與者建立了非預期的控制範圍。',
        'The product does not properly assign, modify, track, or check privileges for an actor, creating an unintended sphere of control for that actor.':
          '產品未正確指派、修改、追蹤或檢查參與者的權限，為該參與者建立了非預期的控制範圍。',
        'The product does not restrict or incorrectly restricts access to a resource from an unauthorized actor.':
          '產品未限制或未正確限制未經授權的參與者對資源的存取。',
        'This attack-focused weakness is caused by incorrectly implemented authentication schemes that are subject to spoofing attacks.':
          '這種以攻擊為中心的弱點由驗證機制實作不正確引起，使其容易受到偽冒攻擊。',
        'The product does not check or incorrectly checks the revocation status of a certificate.':
          '產品未檢查或未正確檢查憑證的撤銷狀態。',
        'The product stores sensitive information in cleartext within a resource that might be accessible to another control sphere.':
          '產品將敏感資訊以明文形式儲存在其他控制範圍可能存取的資源中。',
        'The product does not sufficiently verify the origin or authenticity of data, in a way that causes it to accept invalid data.':
          '產品未充分驗證資料的來源或真實性，導致其接受無效資料。',
        'The product does not properly verify that the source of data or communication is valid.':
          '產品未正確驗證資料或通訊的來源是否有效。',
        'The web application does not, or cannot, sufficiently verify whether a request was intentionally provided by the user who sent the request, which could have originated from an unauthorized actor.':
          'Web 應用程式未能或無法充分驗證要求是否由傳送該要求的使用者有意提供，而該要求可能源自未經授權的參與者。',
        "The product checks the state of a resource before using that resource, but the resource's state can change between the check and the use in a way that invalidates the results of the check.":
          '產品在使用資源之前檢查資源的狀態，但資源的狀態可能在檢查與使用之間發生變化，使檢查結果失效。',
        'The product does not properly control the allocation and maintenance of a limited resource.':
          '產品未妥善控制有限資源的配置與維護。',
        'The product does not release or incorrectly releases a resource before it is made available for re-use.':
          '產品在資源可供重複使用之前，未釋放或未正確釋放該資源。',
        "The product does not properly control situations in which an adversary can cause the product to consume or produce excessive resources without requiring the adversary to invest equivalent work or otherwise prove authorization, i.e., the adversary's influence is asymmetric.":
          '產品未正確控制以下情況：攻擊者無須投入對等的工作量或以其他方式證明已獲授權，就能使產品耗用或產生過多資源，即攻擊者的影響是不對稱的。',
        'An algorithm in a product has an inefficient worst-case computational complexity that may be detrimental to system performance and can be triggered by an attacker, typically using crafted manipulations that ensure that the worst case is being reached.':
          '產品中的某個演算法具有低效率的最壞情況計算複雜度，可能損害系統效能，攻擊者通常可透過精心設計的操作確保觸發該最壞情況。',
        'The product reuses or references memory after it has been freed. At some point afterward, the memory may be allocated again and saved in another pointer, while the original pointer references a location somewhere within the new allocation. Any operations using the original pointer are no longer valid because the memory belongs to the code that operates on the new pointer.':
          '產品在記憶體釋放後再次使用或參考該記憶體。之後某個時間，該記憶體可能被重新配置並儲存至另一指標中，而原始指標仍指向新配置區域內的某個位置。此時，使用原始指標的任何操作都不再有效，因為該記憶體屬於操作新指標的程式碼。',
        'The product uses a fixed or controlled search path to find resources, but one or more locations in that path can be under the control of unintended actors.':
          '產品使用固定或受控的搜尋路徑尋找資源，但該路徑中的一或多個位置可能受非預期的參與者控制。',
        'The product uses a search path that contains an unquoted element, in which the element contains whitespace or other separators. This can cause the product to access resources in a parent path.':
          '產品使用的搜尋路徑包含未加引號的元素，而該元素中包含空白或其他分隔符。這可能導致產品存取父路徑中的資源。',
        "Product A handles inputs or steps differently than Product B, which causes A to perform incorrect actions based on its perception of B's state.":
          '產品 A 處理輸入或步驟的方式與產品 B 不同，導致 A 根據其對 B 狀態的理解執行錯誤操作。',
        "The product receives a request, message, or directive from an upstream component, but the product does not sufficiently preserve the original source of the request before forwarding the request to an external actor that is outside of the product's control sphere.":
          '產品接收來自上游元件的請求、訊息或指令，但在將請求轉送給產品控制範圍之外的外部參與者之前，未充分保留請求的原始來源。',
        'The product dereferences a pointer that it expects to be valid but is NULL.': '產品對一個預期有效但實際為 NULL 的指標取值。',
        'If a web server does not fully parse requested URLs before it examines them for authorization, it may be possible for an attacker to bypass authorization protection.':
          '如果 Web 伺服器在檢查所要求 URL 的授權之前未完整剖析這些 URL，攻擊者就可能略過授權保護。',
        'The product does not properly compartmentalize or isolate functionality, processes, or resources that require different privilege levels, rights, or permissions.':
          '產品未正確分區或隔離需要不同權限層級、權利或權限的功能、處理程序或資源。',
        'The product exposes a resource to the wrong control sphere, providing unintended actors with inappropriate access to the resource.':
          '產品向錯誤的控制範圍公開資源，使非預期的參與者取得對該資源的不當存取權限。',
        'The product does not properly control the amount of recursion that takes place, consuming excessive resources, such as allocated memory or the program stack.':
          '產品未正確控制遞迴次數，耗用了過多資源，例如已配置的記憶體或程式堆疊。',
        'The product does not use or incorrectly uses a protection mechanism that provides sufficient defense against directed attacks against the product.':
          '產品未使用或未正確使用能夠充分防禦針對產品之定向攻擊的保護機制。',
        'The product compares two entities in a security-relevant context, but the comparison is incorrect.':
          '產品在安全性相關情境中比較兩個實體，但比較方式不正確。',
        'The product does not correctly convert an object, resource, or structure from one type to a different type.':
          '產品未正確將物件、資源或結構從一種型別轉換為另一種型別。',
        'The product does not properly return control flow to the proper location after it has completed a task or detected an unusual condition.':
          '產品在完成工作或偵測到異常情況後，未正確將控制流程傳回適當位置。',
        'The product allocates a reusable resource or group of resources on behalf of an actor without imposing any intended restrictions on the size or number of resources that can be allocated.':
          '產品代表參與者配置可重複使用的資源或資源群組，但未依預期限制可配置資源的大小或數量。',
        'The product imports, requires, or includes executable functionality (such as a library) from a source that is outside of the intended control sphere.':
          '產品從預期控制範圍之外的來源匯入、載入或包含可執行功能（例如函式庫）。',
        'The product performs an iteration or loop without sufficiently limiting the number of times that the loop is executed.':
          '產品執行反覆運算或迴圈時，未充分限制迴圈的執行次數。',
        'The product contains an iteration or loop with an exit condition that cannot be reached, i.e., an infinite loop.':
          '產品包含結束條件無法達成的反覆運算或迴圈，即無限迴圈。',
        'The product allocates or initializes a resource such as a pointer, object, or variable using one type, but it later accesses that resource using a type that is incompatible with the original type.':
          '產品使用一種型別配置或初始化指標、物件或變數等資源，但之後使用與原始型別不相容的型別存取該資源。',
        'The product does not perform an authorization check when an actor attempts to access a resource or perform an action.':
          '參與者嘗試存取資源或執行作業時，產品未執行授權檢查。',
        "The product contains functionality that is not documented, not part of the specification, and not accessible through an interface or command sequence that is obvious to the product's users or administrators.":
          '產品包含未記載於文件、不屬於規格，且無法透過產品使用者或系統管理員容易發現的介面或命令序列存取的功能。',
        'The web server receives a URL or similar request from an upstream component and retrieves the contents of this URL, but it does not sufficiently ensure that the request is being sent to the expected destination.':
          'Web 伺服器從上游元件接收 URL 或類似要求並擷取該 URL 的內容，但未充分確保要求正被傳送至預期目標。',
        'The product establishes a communication channel to handle an incoming request that has been initiated by an actor, but it does not properly verify that the request is coming from the expected origin.':
          '產品建立通訊通道以處理參與者發起的傳入要求，但未正確驗證該要求是否來自預期來源。',
        'The product uses a web-client protection mechanism such as a Content Security Policy (CSP) or cross-domain policy file, but the policy includes untrusted domains with which the web client is allowed to communicate.':
          '產品使用內容安全性原則 (CSP) 或跨網域原則檔案等 Web 用戶端保護機制，但原則中包含允許 Web 用戶端與之通訊的不受信任網域。',
        'The web application does not restrict or incorrectly restricts frame objects or UI layers that belong to another application or domain.':
          'Web 應用程式未限制或未正確限制屬於其他應用程式或網域的框架物件或介面層。',
        "The product initializes or sets a resource with a default that is intended to be changed by the product's installer, administrator, or maintainer, but the default is not secure.":
          '產品使用預設值初始化或設定資源，預期由產品的安裝人員、系統管理員或維護者變更該值，但該預設值並不安全。',
        'The product receives input that is expected to specify a quantity (such as size or length), but it does not validate or incorrectly validates that the quantity has the required properties.':
          '產品接收預期用於指定數量（如大小或長度）的輸入，但未驗證或未正確驗證該數量是否具備所需屬性。',
        'The product receives input that is expected to be well-formed - i.e., to comply with a certain syntax - but it does not validate or incorrectly validates that the input complies with the syntax.':
          '產品接收的輸入預期格式正確，即符合特定語法，但未驗證或未正確驗證該輸入是否符合語法。',
        'The product receives input from an upstream component that specifies attributes that are to be initialized or updated in an object, but it does not properly control modifications of attributes of the object prototype.':
          '產品從上游元件接收輸入，用於指定物件中待初始化或更新的屬性，但未正確控制對物件原型屬性的修改。',
        'The product uses a regular expression with a worst-case computational complexity that is inefficient and possibly exponential.':
          '產品使用的規則運算式在最壞情況下具有低效率且可能呈指數級的計算複雜度。',
        'The product has a dependency on a third-party component that contains one or more known vulnerabilities.':
          '產品相依的協力廠商元件包含一或多個已知漏洞。'
      }
    ]
  ]
} satisfies PageDictionary
