/** 术语只匹配内置译文中的汉字，避免干扰行内句槽位、网址或格式标记。限制大小以适应同步存储。 */
export type TermReplacements = Readonly<Record<string, string>>
export const MAX_TERMS = 24
export const MAX_TERM_LENGTH = 16

export function validTerm(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_TERM_LENGTH && /^\p{Unified_Ideograph}+$/u.test(value)
}

export function sanitizeTerms(value: unknown): TermReplacements {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const terms: Record<string, string> = {}
  let count = 0
  for (const [key, target] of Object.entries(value)) {
    if (!validTerm(key) || !validTerm(target) || target === key) continue
    terms[key] = target
    if (++count === MAX_TERMS) break
  }
  return terms
}

/** 同一位置优先匹配长词。只扫描原译文一次，替换结果不再参与匹配。 */
export function compileTerms(terms: TermReplacements | undefined): (text: string, source: string) => string {
  const keys = Object.keys(terms ?? {}).sort((a, b) => b.length - a.length)
  if (!terms || !keys.length) return text => text
  // 只启用一键预设时直接做字面替换，无需逐字查找。
  if (keys.length === 1) {
    const key = keys[0]!
    const target = terms[key]!
    return (text, source) => (source.includes(key) ? text : text.replaceAll(key, target))
  }
  return (text, source) => {
    let result = ''
    let start = 0
    for (let index = 0; index < text.length; index++) {
      // 含有同名中文的原文可能带入用户名、项目名等动态值。
      const key = keys.find(term => text.startsWith(term, index) && !source.includes(term))
      if (!key) continue
      result += text.slice(start, index) + terms[key]
      start = index + key.length
      index = start - 1
    }
    return start ? result + text.slice(start) : text
  }
}
