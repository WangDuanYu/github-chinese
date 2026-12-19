/** 从全量安全警报详情引用的 CWE 端点采集，仅保留成功响应的公开标准字段。 */
export const CWE_FIXTURE = [
  {
    id: 20,
    title: 'Improper Input Validation',
    description:
      'The product receives input or data, but it does not validate or incorrectly validates that the input has the properties that are required to process the data safely and correctly.'
  },
  {
    id: 22,
    title: 'Improper Limitation of a Pathname to a Restricted Directory',
    description:
      'The product uses external input to construct a pathname that is intended to identify a file or directory that is located underneath a restricted parent directory, but the product does not properly neutralize special elements within the pathname that can cause the pathname to resolve to a location that is outside of the restricted directory.'
  },
  {
    id: 41,
    title: 'Improper Resolution of Path Equivalence',
    description:
      'The product is vulnerable to file system contents disclosure through path equivalence. Path equivalence involves the use of special characters in file and directory names. The associated manipulations are intended to generate multiple names for the same object.'
  },
  {
    id: 59,
    title: 'Improper Link Resolution Before File Access',
    description:
      'The product attempts to access a file based on the filename, but it does not properly prevent that filename from identifying a link or shortcut that resolves to an unintended resource.'
  },
  {
    id: 74,
    title: 'Improper Neutralization of Special Elements in Output Used by a Downstream Component',
    description:
      'The product constructs all or part of a command, data structure, or record using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify how it is parsed or interpreted when it is sent to a downstream component.'
  },
  {
    id: 78,
    title: 'Improper Neutralization of Special Elements used in an OS Command',
    description:
      'The product constructs all or part of an OS command using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the intended OS command before it is sent to a downstream component.'
  },
  {
    id: 79,
    title: 'Improper Neutralization of Input During Web Page Generation',
    description:
      'The product does not neutralize or incorrectly neutralizes user-controllable input before it is placed in output that is used as a web page that is served to other users.'
  },
  {
    id: 88,
    title: 'Improper Neutralization of Argument Delimiters in a Command',
    description:
      'The product constructs a string for a command to be executed by a separate component in another control sphere, but it does not properly delimit the intended arguments, options, or switches within that command string.'
  },
  {
    id: 91,
    title: 'XML Injection',
    description:
      'The product does not properly neutralize special elements that are used in XML, allowing attackers to modify the syntax, content, or commands of the XML before it is processed by an end system.'
  },
  {
    id: 93,
    title: 'Improper Neutralization of CRLF Sequences',
    description:
      'The product uses CRLF (carriage return line feeds) as a special element, e.g. to separate lines or records, but it does not neutralize or incorrectly neutralizes CRLF sequences from inputs.'
  },
  {
    id: 94,
    title: 'Improper Control of Generation of Code',
    description:
      'The product constructs all or part of a code segment using externally-influenced input from an upstream component, but it does not neutralize or incorrectly neutralizes special elements that could modify the syntax or behavior of the intended code segment.'
  },
  {
    id: 96,
    title: 'Improper Neutralization of Directives in Statically Saved Code',
    description:
      'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes code syntax before inserting the input into an executable resource, such as a library, configuration file, or template.'
  },
  {
    id: 113,
    title: 'Improper Neutralization of CRLF Sequences in HTTP Headers',
    description:
      'The product receives data from an HTTP agent/component (e.g., web server, proxy, browser, etc.), but it does not neutralize or incorrectly neutralizes CR and LF characters before the data is included in outgoing HTTP headers.'
  },
  {
    id: 116,
    title: 'Improper Encoding or Escaping of Output',
    description:
      'The product prepares a structured message for communication with another component, but encoding or escaping of the data is either missing or done incorrectly. As a result, the intended structure of the message is not preserved.'
  },
  {
    id: 122,
    title: 'Heap-based Buffer Overflow',
    description: 'The product writes past the end of a buffer that was allocated on the heap.'
  },
  {
    id: 125,
    title: 'Out-of-bounds Read',
    description: 'The product reads data past the end, or before the beginning, of the intended buffer.'
  },
  {
    id: 140,
    title: 'Improper Neutralization of Delimiters',
    description: 'The product does not neutralize or incorrectly neutralizes delimiters.'
  },
  {
    id: 158,
    title: 'Improper Neutralization of Null Byte or NUL Character',
    description:
      'The product receives input from an upstream component, but it does not neutralize or incorrectly neutralizes NUL characters or null bytes when they are sent to a downstream component.'
  },
  {
    id: 172,
    title: 'Improper Encoding or Decoding of Data',
    description:
      'The product does not properly encode or decode data, resulting in unexpected values that are not equivalent to the original data.'
  },
  {
    id: 176,
    title: 'Improper Handling of Unicode Encoding',
    description: 'The product does not properly handle when an input contains Unicode encoding.'
  },
  {
    id: 177,
    title: 'Improper Handling of URL Encoding (Hex Encoding)',
    description: 'The product does not properly handle when all or part of an input has been URL encoded.'
  },
  {
    id: 178,
    title: 'Improper Handling of Case Sensitivity',
    description:
      'The product does not properly account for differences in case sensitivity when accessing or determining the properties of a resource, leading to inconsistent results.'
  },
  {
    id: 180,
    title: 'Incorrect Behavior Order: Validate Before Canonicalize',
    description: 'The product validates input before it is canonicalized.'
  },
  {
    id: 190,
    title: 'Integer Overflow or Wraparound',
    description:
      'The product performs a calculation that can produce an integer overflow or wraparound when the logic assumes that the resulting value will always be larger than the original value. This occurs when an integer value is incremented to a value that is too large to store in the associated representation. When this occurs, the value may become a very small or negative number.'
  },
  {
    id: 200,
    title: 'Exposure of Sensitive Information to an Unauthorized Actor',
    description:
      'The product exposes sensitive information to an actor that is not explicitly authorized to have access to that information.'
  },
  {
    id: 248,
    title: 'Uncaught Exception',
    description: 'An exception is thrown from a function, but it is not caught.'
  },
  {
    id: 250,
    title: 'Execution with Unnecessary Privileges',
    description:
      'The product performs an operation at a privilege level that is higher than the minimum level required, which creates new weaknesses or amplifies the consequences of other weaknesses.'
  },
  {
    id: 266,
    title: 'Incorrect Privilege Assignment',
    description: 'A product incorrectly assigns a privilege to a particular actor, creating an unintended sphere of control for that actor.'
  },
  {
    id: 269,
    title: 'Improper Privilege Management',
    description:
      'The product does not properly assign, modify, track, or check privileges for an actor, creating an unintended sphere of control for that actor.'
  },
  {
    id: 284,
    title: 'Improper Access Control',
    description: 'The product does not restrict or incorrectly restricts access to a resource from an unauthorized actor.'
  },
  {
    id: 290,
    title: 'Authentication Bypass by Spoofing',
    description:
      'This attack-focused weakness is caused by incorrectly implemented authentication schemes that are subject to spoofing attacks.'
  },
  {
    id: 299,
    title: 'Improper Check for Certificate Revocation',
    description: 'The product does not check or incorrectly checks the revocation status of a certificate.'
  },
  {
    id: 312,
    title: 'Cleartext Storage of Sensitive Information',
    description:
      'The product stores sensitive information in cleartext within a resource that might be accessible to another control sphere.'
  },
  {
    id: 345,
    title: 'Insufficient Verification of Data Authenticity',
    description:
      'The product does not sufficiently verify the origin or authenticity of data, in a way that causes it to accept invalid data.'
  },
  {
    id: 346,
    title: 'Origin Validation Error',
    description: 'The product does not properly verify that the source of data or communication is valid.'
  },
  {
    id: 352,
    title: 'Cross-Site Request Forgery',
    description:
      'The web application does not, or cannot, sufficiently verify whether a request was intentionally provided by the user who sent the request, which could have originated from an unauthorized actor.'
  },
  {
    id: 367,
    title: 'Time-of-check Time-of-use (TOCTOU) Race Condition',
    description:
      "The product checks the state of a resource before using that resource, but the resource's state can change between the check and the use in a way that invalidates the results of the check."
  },
  {
    id: 400,
    title: 'Uncontrolled Resource Consumption',
    description: 'The product does not properly control the allocation and maintenance of a limited resource.'
  },
  {
    id: 404,
    title: 'Improper Resource Shutdown or Release',
    description: 'The product does not release or incorrectly releases a resource before it is made available for re-use.'
  },
  {
    id: 405,
    title: 'Asymmetric Resource Consumption (Amplification)',
    description:
      "The product does not properly control situations in which an adversary can cause the product to consume or produce excessive resources without requiring the adversary to invest equivalent work or otherwise prove authorization, i.e., the adversary's influence is asymmetric."
  },
  {
    id: 407,
    title: 'Inefficient Algorithmic Complexity',
    description:
      'An algorithm in a product has an inefficient worst-case computational complexity that may be detrimental to system performance and can be triggered by an attacker, typically using crafted manipulations that ensure that the worst case is being reached.'
  },
  {
    id: 416,
    title: 'Use After Free',
    description:
      'The product reuses or references memory after it has been freed. At some point afterward, the memory may be allocated again and saved in another pointer, while the original pointer references a location somewhere within the new allocation. Any operations using the original pointer are no longer valid because the memory belongs to the code that operates on the new pointer.'
  },
  {
    id: 427,
    title: 'Uncontrolled Search Path Element',
    description:
      'The product uses a fixed or controlled search path to find resources, but one or more locations in that path can be under the control of unintended actors.'
  },
  {
    id: 428,
    title: 'Unquoted Search Path or Element',
    description:
      'The product uses a search path that contains an unquoted element, in which the element contains whitespace or other separators. This can cause the product to access resources in a parent path.'
  },
  {
    id: 436,
    title: 'Interpretation Conflict',
    description:
      "Product A handles inputs or steps differently than Product B, which causes A to perform incorrect actions based on its perception of B's state."
  },
  {
    id: 441,
    title: 'Unintended Proxy or Intermediary',
    description:
      "The product receives a request, message, or directive from an upstream component, but the product does not sufficiently preserve the original source of the request before forwarding the request to an external actor that is outside of the product's control sphere."
  },
  {
    id: 476,
    title: 'NULL Pointer Dereference',
    description: 'The product dereferences a pointer that it expects to be valid but is NULL.'
  },
  {
    id: 551,
    title: 'Incorrect Behavior Order: Authorization Before Parsing and Canonicalization',
    description:
      'If a web server does not fully parse requested URLs before it examines them for authorization, it may be possible for an attacker to bypass authorization protection.'
  },
  {
    id: 653,
    title: 'Improper Isolation or Compartmentalization',
    description:
      'The product does not properly compartmentalize or isolate functionality, processes, or resources that require different privilege levels, rights, or permissions.'
  },
  {
    id: 668,
    title: 'Exposure of Resource to Wrong Sphere',
    description:
      'The product exposes a resource to the wrong control sphere, providing unintended actors with inappropriate access to the resource.'
  },
  {
    id: 674,
    title: 'Uncontrolled Recursion',
    description:
      'The product does not properly control the amount of recursion that takes place, consuming excessive resources, such as allocated memory or the program stack.'
  },
  {
    id: 693,
    title: 'Protection Mechanism Failure',
    description:
      'The product does not use or incorrectly uses a protection mechanism that provides sufficient defense against directed attacks against the product.'
  },
  {
    id: 697,
    title: 'Incorrect Comparison',
    description: 'The product compares two entities in a security-relevant context, but the comparison is incorrect.'
  },
  {
    id: 704,
    title: 'Incorrect Type Conversion or Cast',
    description: 'The product does not correctly convert an object, resource, or structure from one type to a different type.'
  },
  {
    id: 705,
    title: 'Incorrect Control Flow Scoping',
    description:
      'The product does not properly return control flow to the proper location after it has completed a task or detected an unusual condition.'
  },
  {
    id: 770,
    title: 'Allocation of Resources Without Limits or Throttling',
    description:
      'The product allocates a reusable resource or group of resources on behalf of an actor without imposing any intended restrictions on the size or number of resources that can be allocated.'
  },
  {
    id: 829,
    title: 'Inclusion of Functionality from Untrusted Control Sphere',
    description:
      'The product imports, requires, or includes executable functionality (such as a library) from a source that is outside of the intended control sphere.'
  },
  {
    id: 834,
    title: 'Excessive Iteration',
    description: 'The product performs an iteration or loop without sufficiently limiting the number of times that the loop is executed.'
  },
  {
    id: 835,
    title: 'Loop with Unreachable Exit Condition',
    description: 'The product contains an iteration or loop with an exit condition that cannot be reached, i.e., an infinite loop.'
  },
  {
    id: 843,
    title: 'Access of Resource Using Incompatible Type',
    description:
      'The product allocates or initializes a resource such as a pointer, object, or variable using one type, but it later accesses that resource using a type that is incompatible with the original type.'
  },
  {
    id: 862,
    title: 'Missing Authorization',
    description: 'The product does not perform an authorization check when an actor attempts to access a resource or perform an action.'
  },
  {
    id: 912,
    title: 'Hidden Functionality',
    description:
      "The product contains functionality that is not documented, not part of the specification, and not accessible through an interface or command sequence that is obvious to the product's users or administrators."
  },
  {
    id: 918,
    title: 'Server-Side Request Forgery',
    description:
      'The web server receives a URL or similar request from an upstream component and retrieves the contents of this URL, but it does not sufficiently ensure that the request is being sent to the expected destination.'
  },
  {
    id: 940,
    title: 'Improper Verification of Source of a Communication Channel',
    description:
      'The product establishes a communication channel to handle an incoming request that has been initiated by an actor, but it does not properly verify that the request is coming from the expected origin.'
  },
  {
    id: 942,
    title: 'Permissive Cross-domain Security Policy with Untrusted Domains',
    description:
      'The product uses a web-client protection mechanism such as a Content Security Policy (CSP) or cross-domain policy file, but the policy includes untrusted domains with which the web client is allowed to communicate.'
  },
  {
    id: 1021,
    title: 'Improper Restriction of Rendered UI Layers or Frames',
    description:
      'The web application does not restrict or incorrectly restricts frame objects or UI layers that belong to another application or domain.'
  },
  {
    id: 1188,
    title: 'Initialization of a Resource with an Insecure Default',
    description:
      "The product initializes or sets a resource with a default that is intended to be changed by the product's installer, administrator, or maintainer, but the default is not secure."
  },
  {
    id: 1284,
    title: 'Improper Validation of Specified Quantity in Input',
    description:
      'The product receives input that is expected to specify a quantity (such as size or length), but it does not validate or incorrectly validates that the quantity has the required properties.'
  },
  {
    id: 1286,
    title: 'Improper Validation of Syntactic Correctness of Input',
    description:
      'The product receives input that is expected to be well-formed - i.e., to comply with a certain syntax - but it does not validate or incorrectly validates that the input complies with the syntax.'
  },
  {
    id: 1321,
    title: 'Improperly Controlled Modification of Object Prototype Attributes',
    description:
      'The product receives input from an upstream component that specifies attributes that are to be initialized or updated in an object, but it does not properly control modifications of attributes of the object prototype.'
  },
  {
    id: 1333,
    title: 'Inefficient Regular Expression Complexity',
    description:
      'The product uses a regular expression with a worst-case computational complexity that is inefficient and possibly exponential.'
  },
  {
    id: 1395,
    title: 'Dependency on Vulnerable Third-Party Component',
    description: 'The product has a dependency on a third-party component that contains one or more known vulnerabilities.'
  }
] as const
