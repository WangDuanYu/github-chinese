/**
 * 更新时间着色：存储库文件列表（首页、目录页）各项的最近提交时间、最近一次提交的时间（文件列表上方、文件页），以及搜索结果中的更新时间，
 * 按距今远近改文字颜色，可加背景色。范围、时段（「N 天内」与「更早」）及各时段的颜色可在设置页改（见 shared/freshness）：
 * 默认按时段先后用 GitHub 主题的成功色、提示色、严重色等，更早的不变；背景色默认为同色调的柔和底色。
 * 只改颜色，不改文字；时间取自 datetime 或搜索结果的完整时间提示。
 * 思路参考 GitHub-Freshness（rational-stars），不搬运代码
 */
import {
  cssSupports,
  DEFAULT_FRESHNESS_RANGES,
  DEFAULT_FRESHNESS_SCOPES,
  isGradient,
  isValidColor,
  toneOf,
  type CssSupports,
  type FreshnessKey,
  type FreshnessPaint,
  type FreshnessRanges,
  type FreshnessScope,
  type FreshnessTone,
  type ThemedColor
} from '../shared/freshness'
import { pageSite } from './page'
import { zoneOffset } from './time-text'

/** 着色的设置：时段与颜色、是否加背景色、生效范围 */
export interface FreshnessConfig {
  readonly ranges: FreshnessRanges
  readonly background: boolean
  readonly scopes?: readonly FreshnessScope[]
}

export interface FreshnessDeps {
  /** 是否开启（总开关与本功能的开关） */
  readonly active: () => boolean
  /** 时段、颜色与生效范围；不给时用默认 */
  readonly config?: () => FreshnessConfig
  /** 当前时间（毫秒时间戳）；不给时用 Date.now */
  readonly now?: () => number
  /** 解析搜索结果 title 所用的区域；不给时按浏览器当前默认区域 */
  readonly locale?: string
}

export interface FreshnessMarker {
  /** 设置或页面变化后：关闭时移除，开启时补上，范围、时段、颜色变了时重新标记、换样式 */
  refresh(): void
  /** 停止：移除颜色，不再处理 */
  stop(): void
}

/** 加的属性：值为时段的序号（从近到远，0 起），更早的为 stale */
export const FRESHNESS_ATTRIBUTE = 'data-gcn-freshness'

const STYLE_ID = 'gcn-freshness-style'
const DAY_MS = 24 * 60 * 60 * 1000
/** 搜索结果页：github.com 与企业版主站（见 pageSite）的 /search */
const SEARCH_PATH = '/search'
const DEFAULT_CONFIG: FreshnessConfig = {
  ranges: DEFAULT_FRESHNESS_RANGES,
  background: false,
  scopes: DEFAULT_FRESHNESS_SCOPES
}
/** 各范围的时间元素：文件列表与最近提交（窄屏、宽屏各一处）；搜索结果列表（React 与旧版/企业版列表） */
const SCOPE_SELECTORS: Readonly<Record<FreshnessScope, string>> = {
  repository: [
    '.react-directory-commit-age relative-time',
    '[data-testid="latest-commit"] relative-time',
    '[data-testid="latest-commit-details"] relative-time'
  ].join(', '),
  search: [
    '[data-testid="results-list"] relative-time',
    '.codesearch-results relative-time',
    '[data-testid="results-list"] [data-inline="true"][title] > span[title]'
  ].join(', ')
}

function isSearchPage(doc: Document): boolean {
  const location = doc.defaultView?.location
  return location !== undefined && pageSite(location).kind === 'github' && location.pathname.replace(/\/+$/, '') === SEARCH_PATH
}

const UPDATE_LABEL_RE = /(?:\bupdated(?: on)?|更新[于於])(?:\s*[（(]\s*(?:last\s+)?updated(?: on)?\s*[）)])?$/i
const REORDERED_AT_RE = /(?:^|[\s·•])(?:最后|最後|上次)?[于於]$/

/** 仅认紧邻时间的更新标签；同一条结果也可能有创建、打开等其他时间。 */
function isUpdateTime(time: Element): boolean {
  const target = time.matches('span') ? time.parentElement : time
  let label = target?.previousSibling
  while (label && !label.textContent?.trim()) label = label.previousSibling
  const text = label?.textContent?.trim() ?? ''
  if (UPDATE_LABEL_RE.test(text)) return true
  // 原生 <relative-time> 经时间语序重排后为「于 <relative-time>更新」（如旧版/企业版搜索结果）。
  if (!time.matches('span') && REORDERED_AT_RE.test(text)) {
    const rendered = (time.shadowRoot?.textContent ?? time.textContent ?? '').trim()
    return rendered.endsWith('更新')
  }
  return false
}

const SPACE_RE = /[\s\u00a0\u202f\u2009]+/g
const MAX_TITLE_LENGTH = 100
const UTC_OFFSET_RE = /^UTC([+-])(\d{1,2})(?::(\d{2}))?$/
const CJK_TITLE_RE =
  /^(\d{4})年 ?(\d{1,2})月 ?(\d{1,2})日(?: ((?:GMT|UTC)[+-]\d{1,2}(?::\d{2})?|GMT|UTC|[A-Z]{2,5}))? ?(上午|下午)? ?(\d{1,2}):(\d{2})(?: (?:\[([^\]]+)\]|\(([^)]+)\)|((?:GMT|UTC)[+-]\d{1,2}(?::\d{2})?|GMT|UTC|[A-Z]{2,5})))?$/
const PERIOD_DOT_RE = /\b([ap])\.m\./gi
const TRAILING_TZ_RE = / [A-Z]{2,5}$/
const MAX_INTL_CACHE = 16
const TITLE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  timeZoneName: 'short'
}

type CalendarReader = (text: string, pos: number) => { date: Date; end: number } | null

type IntlToken =
  | { readonly kind: 'year' | 'month' | 'day' | 'hour' | 'minute' | 'dayPeriod' | 'timeZoneName' }
  | { readonly kind: 'calendarDate'; readonly read: CalendarReader }
  | { readonly kind: 'literal'; readonly value: string }

interface IntlTitleParser {
  readonly format: Intl.DateTimeFormat
  readonly options: Intl.ResolvedDateTimeFormatOptions
  readonly digits: (text: string) => string
  readonly tokens: readonly IntlToken[]
  readonly months: ReadonlyMap<string, number>
  readonly monthKeys: readonly string[]
  readonly periods: { readonly am: string; readonly pm: string } | null
  readonly periodKeys: readonly string[]
}

const intlParserCache = new Map<string, IntlTitleParser | null>()

function normalizeTitle(text: string): string {
  return text.replace(SPACE_RE, ' ').trim()
}

/** 与日期格式器使用同一套数字，包括由一对代理项表示的数字。 */
function digitNormalizer(numberingSystem: string): (text: string) => string {
  if (numberingSystem === 'latn') return text => text
  const format = new Intl.NumberFormat('en', { numberingSystem })
  const digits = new Map<string, string>()
  for (let i = 0; i < 10; i++) digits.set(format.format(i), String(i))
  return text => Array.from(text, char => digits.get(char) ?? char).join('')
}

function parseZoneOffset(zone: string): number | undefined {
  const trimmed = zone.trim().replace('−', '-')
  if (!trimmed) return undefined
  const known = zoneOffset(trimmed)
  if (known !== undefined) return known
  const match = UTC_OFFSET_RE.exec(trimmed)
  if (!match) return undefined
  const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0)
  return match[1] === '-' ? -minutes : minutes
}

/** 本地时区的缩写优先于北美缩写表。回拨时 Date 默认取第一次，另用回拨后的偏移检查第二次。 */
function matchLocalZone(local: Date, zone: string, parser: IntlTitleParser): Date | null {
  const nameAt = (date: Date): string => {
    const name = parser.format.formatToParts(date).find(part => part.type === 'timeZoneName')
    return name ? parser.digits(normalizeTitle(name.value)) : ''
  }
  if (nameAt(local) === zone) return local
  // 不同浏览器在中国标准时间下可能分别写 CST 和 GMT+8。
  if (zone === 'CST' && ['Asia/Shanghai', 'Asia/Taipei', 'Asia/Macau'].includes(parser.options.timeZone)) return local
  const laterOffset = new Date(local.getTime() + DAY_MS).getTimezoneOffset()
  const change = laterOffset - local.getTimezoneOffset()
  if (change <= 0) return null
  const later = new Date(local.getTime() + change * 60_000)
  return later.getTimezoneOffset() === laterOffset && nameAt(later) === zone ? later : null
}

function buildTimestamp(
  parser: IntlTitleParser | null,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  zone?: string
): string | null {
  // h24 的 24:xx 是所写日期的 00:xx。
  if (hour === 24 && parser?.options.hourCycle === 'h24') hour = 0
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
  const local = new Date(year, month - 1, day, hour, minute)
  if (zone && parser && !/^(?:GMT|UTC)(?:[+−-]|$)/.test(zone)) {
    const match = matchLocalZone(local, zone, parser)
    if (match) return match.toISOString()
  }
  const offset = zone ? parseZoneOffset(zone) : undefined
  if (offset !== undefined) {
    return new Date(Date.UTC(year, month - 1, day, hour, minute) - offset * 60_000).toISOString()
  }
  return local.toISOString()
}

function parseCjkTitle(title: string, parser: IntlTitleParser | null): string | null {
  const parts = CJK_TITLE_RE.exec(title)
  if (!parts) return null
  const [, year, month, day, leadingZone, period, hour, minute, bracketZone, parenZone, bareZone] = parts
  const h = period ? (Number(hour) % 12) + (period === '下午' ? 12 : 0) : Number(hour)
  return buildTimestamp(
    parser,
    Number(year),
    Number(month),
    Number(day),
    h,
    Number(minute),
    leadingZone ?? bracketZone ?? parenZone ?? bareZone
  )
}

const DATE_FIELDS = new Set(['year', 'relatedYear', 'yearName', 'era', 'month', 'day'])

/**
 * 非公历的月长、闰月和纪年由浏览器的历法决定。以月末的日号倒推月初，按需向前查找，
 * 缓存日号两侧的年月文字及该月首日对应的公历日期。按 UTC 日计算，不让本地夏令时影响跨日换算。
 */
function calendarReader(locale: string, digits: (text: string) => string, currentYear: number): CalendarReader {
  const format = new Intl.DateTimeFormat(locale, { ...TITLE_OPTIONS, timeZone: 'UTC' })
  const months: { before: string; after: string; start: number; days: number }[] = []
  // GitHub 更新时间均在 Unix 纪元之后，预留下一年以兼容时钟偏差。
  let last = Date.UTC(currentYear + 2, 0, 0)
  const label = (parts: Intl.DateTimeFormatPart[]) =>
    digits(parts.map(part => part.value).join(''))
      .replace(SPACE_RE, ' ')
      .toLowerCase()

  return (text, pos) => {
    for (let i = 0; i < months.length || last >= 0; i++) {
      if (i === months.length) {
        const parts = format.formatToParts(last)
        const first = parts.findIndex(part => DATE_FIELDS.has(part.type))
        const end = parts.findLastIndex(part => DATE_FIELDS.has(part.type)) + 1
        const day = parts.findIndex(part => part.type === 'day')
        const days = Number(digits(parts[day]?.value ?? ''))
        if (!Number.isInteger(days) || days < 1 || days > 31) return null
        const start = last - (days - 1) * DAY_MS
        months.push({ before: label(parts.slice(first, day)), after: label(parts.slice(day + 1, end)), start, days })
        last = start - DAY_MS
      }
      const month = months[i]!
      if (!text.startsWith(month.before, pos)) continue
      const day = readDigits(text, pos + month.before.length, 1, 2)
      if (!day || day.value < 1 || day.value > month.days || !text.startsWith(month.after, day.end)) continue
      return { date: new Date(month.start + (day.value - 1) * DAY_MS), end: day.end + month.after.length }
    }
    return null
  }
}

/** 用浏览器自身的 Intl.DateTimeFormat 反向推导当前区域的日期提示结构（与 GitHub 搜索结果的格式化选项一致），线性扫描无动态正则。 */
function compileIntlTitleParser(locale: string, currentYear: number): IntlTitleParser | null {
  try {
    const format = new Intl.DateTimeFormat(locale, TITLE_OPTIONS)
    const options = format.resolvedOptions()
    const digits = digitNormalizer(options.numberingSystem)
    const gregorian = options.calendar === 'gregory' || options.calendar === 'iso8601'
    const months = new Map<string, number>()
    if (gregorian) {
      for (let month = 0; month < 12; month += 1) {
        const part = format.formatToParts(new Date(2026, month, 15, 9, 5)).find(item => item.type === 'month')
        if (!part) return null
        months.set(digits(normalizeTitle(part.value)).toLowerCase(), month + 1)
      }
    }
    const amParts = format.formatToParts(new Date(2026, 0, 15, 9, 5))
    const pmParts = format.formatToParts(new Date(2026, 0, 15, 21, 5))
    const am = amParts.find(item => item.type === 'dayPeriod')
    const pm = pmParts.find(item => item.type === 'dayPeriod')
    const amText = am ? normalizeTitle(am.value).toLowerCase() : ''
    const pmText = pm ? normalizeTitle(pm.value).toLowerCase() : ''
    const periods = amText && pmText && amText !== pmText ? { am: amText, pm: pmText } : null
    const tokens: IntlToken[] = []
    for (let i = 0; i < amParts.length; i++) {
      const part = amParts[i]!
      if (!gregorian && DATE_FIELDS.has(part.type)) {
        tokens.push({ kind: 'calendarDate', read: calendarReader(locale, digits, currentYear) })
        i = amParts.findLastIndex(item => DATE_FIELDS.has(item.type))
        continue
      }
      switch (part.type) {
        case 'year':
        case 'month':
        case 'day':
        case 'hour':
        case 'minute':
        case 'timeZoneName':
          tokens.push({ kind: part.type })
          break
        case 'dayPeriod':
          if (periods) tokens.push({ kind: 'dayPeriod' })
          break
        default: {
          const literal = part.value.replace(SPACE_RE, ' ').toLowerCase()
          const previous = tokens.at(-1)
          if (previous?.kind === 'literal') tokens[tokens.length - 1] = { kind: 'literal', value: previous.value + literal }
          else tokens.push({ kind: 'literal', value: literal })
          break
        }
      }
    }
    const monthKeys = [...months.keys()].sort((a, b) => b.length - a.length)
    const periodKeys = periods ? [periods.am, periods.pm].sort((a, b) => b.length - a.length) : []
    return { format, options, digits, tokens, months, monthKeys, periods, periodKeys }
  } catch {
    return null
  }
}

function getIntlTitleParser(preferredLocale: string | undefined, now: number): IntlTitleParser | null {
  const defaults = new Intl.DateTimeFormat().resolvedOptions()
  const locale = preferredLocale ?? defaults.locale
  // 格式器保留创建时的系统时区，非公历的月份缓存也依赖当前年份。
  const currentYear = new Date(now).getUTCFullYear()
  const key = `${locale}|${defaults.timeZone}|${currentYear}`
  if (intlParserCache.has(key)) return intlParserCache.get(key) ?? null
  const compiled = compileIntlTitleParser(locale, currentYear)
  if (intlParserCache.size >= MAX_INTL_CACHE) intlParserCache.clear()
  intlParserCache.set(key, compiled)
  return compiled
}

function readDigits(text: string, pos: number, min: number, max: number): { readonly value: number; readonly end: number } | null {
  let end = pos
  while (end < text.length && end - pos < max) {
    const code = text.charCodeAt(end)
    if (code < 48 || code > 57) break
    end += 1
  }
  return end - pos >= min ? { value: Number(text.slice(pos, end)), end } : null
}

function matchPrefix(text: string, pos: number, keys: readonly string[]): string | undefined {
  return keys.find(key => text.startsWith(key, pos))
}

function parseIntlTitle(title: string, parser: IntlTitleParser | null): string | null {
  if (!parser) return null
  const lower = title.toLowerCase()
  let pos = 0
  let year: number | undefined
  let month: number | undefined
  let day: number | undefined
  let hour: number | undefined
  let minute: number | undefined
  let period: string | undefined
  let zone: string | undefined
  for (let index = 0; index < parser.tokens.length; index += 1) {
    const token = parser.tokens[index]!
    switch (token.kind) {
      case 'literal':
        if (!lower.startsWith(token.value, pos)) return null
        pos += token.value.length
        break
      case 'calendarDate': {
        const read = token.read(lower, pos)
        if (!read) return null
        year = read.date.getUTCFullYear()
        month = read.date.getUTCMonth() + 1
        day = read.date.getUTCDate()
        pos = read.end
        break
      }
      case 'year': {
        const read = readDigits(lower, pos, 4, 4)
        if (!read) return null
        year = read.value
        pos = read.end
        break
      }
      case 'month': {
        const key = matchPrefix(lower, pos, parser.monthKeys)
        if (key === undefined) return null
        month = parser.months.get(key)
        pos += key.length
        break
      }
      case 'day': {
        const read = readDigits(lower, pos, 1, 2)
        if (!read) return null
        day = read.value
        pos = read.end
        break
      }
      case 'hour': {
        const read = readDigits(lower, pos, 1, 2)
        if (!read) return null
        hour = read.value
        pos = read.end
        break
      }
      case 'minute': {
        const read = readDigits(lower, pos, 2, 2)
        if (!read) return null
        minute = read.value
        pos = read.end
        break
      }
      case 'dayPeriod': {
        const key = matchPrefix(lower, pos, parser.periodKeys)
        if (key === undefined) return null
        period = key
        pos += key.length
        break
      }
      case 'timeZoneName': {
        const next = parser.tokens[index + 1]
        let end = title.length
        if (next?.kind === 'literal') {
          end = lower.indexOf(next.value, pos)
        } else if (next?.kind === 'dayPeriod') {
          const hits = parser.periodKeys.map(key => lower.indexOf(key, pos)).filter(hit => hit > pos)
          end = hits.length > 0 ? Math.min(...hits) : -1
        }
        if (end <= pos) return null
        zone = title.slice(pos, end).trim()
        pos = end
        break
      }
    }
  }
  if (
    pos !== title.length ||
    year === undefined ||
    month === undefined ||
    day === undefined ||
    hour === undefined ||
    minute === undefined
  ) {
    return null
  }
  const adjustedHour = parser.periods && period ? (hour % 12) + (period === parser.periods.pm ? 12 : 0) : hour
  return buildTimestamp(parser, year, month, day, adjustedHour, minute, zone)
}

function parseEnglishFallback(title: string): string | null {
  const normalized = title.replace(PERIOD_DOT_RE, '$1M')
  if (Number.isFinite(Date.parse(normalized))) return normalized
  const stripped = normalized.replace(TRAILING_TZ_RE, '')
  return stripped !== normalized && Number.isFinite(Date.parse(stripped)) ? stripped : null
}

/** React 搜索结果用带 title 的 span 显示日期。兼容中文译文、浏览器本地 Intl 格式与英文兜底。 */
function searchTimestamp(time: Element, parser: IntlTitleParser | null): string | null {
  const title = normalizeTitle(time.getAttribute('title') ?? '')
  if (!title || title.length > MAX_TITLE_LENGTH) return null
  const normalized = parser?.digits(title) ?? title
  return parseCjkTitle(normalized, parser) ?? parseIntlTitle(normalized, parser) ?? parseEnglishFallback(normalized)
}

/**
 * 默认文字色：主题的各色调（旧版主题的变量名、默认主题的值兜底）；更早的不变。
 * currentColor 在 color 属性里取继承的颜色，即时间原本的颜色
 */
const DEFAULT_TEXT: Readonly<Record<FreshnessTone, string>> = {
  success: 'var(--fgColor-success, var(--color-success-fg, #1a7f37))',
  attention: 'var(--fgColor-attention, var(--color-attention-fg, #9a6700))',
  severe: 'var(--fgColor-severe, var(--color-severe-fg, #bc4c00))',
  danger: 'var(--fgColor-danger, var(--color-danger-fg, #d1242f))',
  done: 'var(--fgColor-done, var(--color-done-fg, #8250df))',
  accent: 'var(--fgColor-accent, var(--color-accent-fg, #0969da))',
  neutral: 'currentColor'
}

/** 默认背景色：主题的各色调的柔和底色 */
const DEFAULT_BACKGROUND: Readonly<Record<FreshnessTone, string>> = {
  success: 'var(--bgColor-success-muted, var(--color-success-subtle, #dafbe1))',
  attention: 'var(--bgColor-attention-muted, var(--color-attention-subtle, #fff8c5))',
  severe: 'var(--bgColor-severe-muted, var(--color-severe-subtle, #fff1e5))',
  danger: 'var(--bgColor-danger-muted, var(--color-danger-subtle, #ffebe9))',
  done: 'var(--bgColor-done-muted, var(--color-done-subtle, #fbefff))',
  accent: 'var(--bgColor-accent-muted, var(--color-accent-subtle, #ddf4ff))',
  neutral: 'var(--bgColor-neutral-muted, var(--color-neutral-muted, #818b981f))'
}

/** 加背景色时的内边距与圆角：换行时每行各自带上 */
const BOX = 'padding: 0 4px !important; border-radius: 6px !important; -webkit-box-decoration-break: clone; box-decoration-break: clone;'
/** 文字按 background-image 显示（渐变文字） */
const TEXT_FILL = '-webkit-text-fill-color: transparent !important;'

/** 距今远近：days 为各时段的天数（从小到大）；datetime 无效时为 undefined；晚于当前（时钟偏差）的算第一个时段 */
export function freshnessOf(datetime: string | null, now: number, days: readonly number[]): FreshnessKey | undefined {
  const time = datetime === null ? Number.NaN : Date.parse(datetime)
  if (!Number.isFinite(time)) return undefined
  const age = (now - time) / DAY_MS
  const index = days.findIndex(limit => age <= limit)
  return index === -1 ? 'stale' : index
}

/** 改过的一项：浏览器不认的值按没改（见 isValidColor） */
interface Picked {
  readonly light: string | undefined
  readonly dark: string | undefined
}

function pick(color: ThemedColor, supports: CssSupports): Picked {
  const value = (text: string): string | undefined => (isValidColor(text, supports) ? text.trim() : undefined)
  return { light: value(color.light), dark: value(color.dark) }
}

function changed(color: Picked): boolean {
  return color.light !== undefined || color.dark !== undefined
}

function hasGradient(color: Picked): boolean {
  return [color.light, color.dark].some(value => value !== undefined && isGradient(value))
}

/** light-dark() 取值：没改的一侧用默认 */
function lightDark(color: Picked, fallback: string): string {
  return `light-dark(${color.light ?? fallback}, ${color.dark ?? fallback})`
}

/** 按图像（light-dark() 的两个值须同为颜色或同为图像）：颜色写成单色渐变 */
function lightDarkImage(color: Picked, fallback: string): string {
  const image = (value: string | undefined): string => {
    if (value !== undefined && isGradient(value)) return value
    const solid = value ?? fallback
    return `linear-gradient(${solid}, ${solid})`
  }
  return `light-dark(${image(color.light)}, ${image(color.dark)})`
}

/** 一个时段的声明；不用改的为空串 */
function declarations(paint: FreshnessPaint, tone: FreshnessTone, background: boolean, supports: CssSupports): string {
  const text = pick(paint.text, supports)
  const textFallback = DEFAULT_TEXT[tone]
  if (!background) {
    if (hasGradient(text)) {
      return `background-image: ${lightDarkImage(text, textFallback)} !important; -webkit-background-clip: text !important; background-clip: text !important; ${TEXT_FILL}`
    }
    if (changed(text)) return `color: ${lightDark(text, textFallback)} !important;`
    return tone === 'neutral' ? '' : `color: ${textFallback} !important;`
  }
  const fill = pick(paint.background, supports)
  const fillFallback = DEFAULT_BACKGROUND[tone]
  // 渐变文字：文字一层裁到文字，背景另起一层（各层分别裁切）
  if (hasGradient(text)) {
    return (
      `background-image: ${lightDarkImage(text, textFallback)}, ${lightDarkImage(fill, fillFallback)} !important; ` +
      `-webkit-background-clip: text, padding-box !important; background-clip: text, padding-box !important; ${TEXT_FILL} ${BOX}`
    )
  }
  const color = changed(text)
    ? `color: ${lightDark(text, textFallback)} !important; `
    : tone === 'neutral'
      ? ''
      : `color: ${textFallback} !important; `
  const fillDeclaration = hasGradient(fill)
    ? `background-image: ${lightDarkImage(fill, fillFallback)} !important;`
    : `background-color: ${changed(fill) ? lightDark(fill, fillFallback) : fillFallback} !important;`
  return `${color}${fillDeclaration} ${BOX}`
}

/**
 * 样式：每个时段一条，不用改的（默认的「更早」且不加背景色）不加。改过的颜色用 light-dark() 按页面的 color-scheme
 * （GitHub 按当前主题设置，跟随系统时随系统）取浅色或深色主题的值，没改的一侧用默认；浏览器不认的值按默认（见 isValidColor）
 */
export function freshnessStyle(config: FreshnessConfig, supports: CssSupports = cssSupports): string {
  const { ranges, stale } = config.ranges
  const segments: [FreshnessKey, FreshnessPaint][] = [
    ...ranges.map((range, index): [FreshnessKey, FreshnessPaint] => [index, range]),
    ['stale', stale]
  ]
  return segments
    .flatMap(([key, paint]) => {
      const body = declarations(paint, toneOf(key), config.background, supports)
      return body === '' ? [] : [`:is(relative-time, span)[${FRESHNESS_ATTRIBUTE}="${key}"] { ${body} }`]
    })
    .join('\n')
}

export function createFreshness(doc: Document, deps: FreshnessDeps): FreshnessMarker {
  const now = deps.now ?? (() => Date.now())
  const config = deps.config ?? (() => DEFAULT_CONFIG)
  let scheduled = false
  let stopped = false

  function ensureStyle(current: FreshnessConfig): void {
    const css = freshnessStyle(current)
    const existing = doc.getElementById(STYLE_ID)
    if (existing) {
      if (existing.textContent !== css) existing.textContent = css
      return
    }
    const style = doc.createElement('style')
    style.id = STYLE_ID
    style.textContent = css
    ;(doc.head ?? doc.documentElement).append(style)
  }

  // Turbo 恢复的是克隆节点，不能依赖上一次扫描时保留的元素引用。
  function clearMarks(keep?: ReadonlySet<Element>): void {
    for (const element of doc.querySelectorAll(`[${FRESHNESS_ATTRIBUTE}]`)) {
      if (!keep?.has(element)) element.removeAttribute(FRESHNESS_ATTRIBUTE)
    }
  }

  function removeAll(): void {
    clearMarks()
    doc.getElementById(STYLE_ID)?.remove()
  }

  function scan(): void {
    scheduled = false
    if (stopped) return
    if (!deps.active()) {
      removeAll()
      return
    }
    const current = config()
    const scopes = current.scopes ?? DEFAULT_FRESHNESS_SCOPES
    const times = new Set<Element>()
    if (scopes.includes('repository')) {
      for (const time of doc.querySelectorAll(SCOPE_SELECTORS.repository)) times.add(time)
    }
    if (scopes.includes('search') && isSearchPage(doc)) {
      for (const time of doc.querySelectorAll(SCOPE_SELECTORS.search)) {
        if (isUpdateTime(time)) times.add(time)
      }
    }
    if (!times.size) {
      removeAll()
      return
    }
    clearMarks(times)
    ensureStyle(current)
    const at = now()
    const days = current.ranges.ranges.map(range => range.days)
    let parser: IntlTitleParser | null | undefined
    for (const time of times) {
      let timestamp: string | null
      if (time.matches('span')) {
        if (parser === undefined) parser = getIntlTitleParser(deps.locale, at)
        timestamp = searchTimestamp(time, parser)
      } else {
        timestamp = time.getAttribute('datetime')
      }
      const key = freshnessOf(timestamp, at, days)
      if (key === undefined) time.removeAttribute(FRESHNESS_ATTRIBUTE)
      else if (time.getAttribute(FRESHNESS_ATTRIBUTE) !== String(key)) time.setAttribute(FRESHNESS_ATTRIBUTE, String(key))
    }
  }

  function schedule(records: MutationRecord[]): void {
    if (scheduled || stopped) return
    // 默认关闭时只检查新增子树，避免每次页面变动都扫描整个文档。
    if (!deps.active()) {
      const selector = `[${FRESHNESS_ATTRIBUTE}], #${STYLE_ID}`
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element && (node.matches(selector) || node.querySelector(selector))) {
            removeAll()
            return
          }
        }
      }
      return
    }
    if (records.every(record => record.attributeName === 'title' && !(record.target as Element).matches('span, [data-inline]'))) return
    scheduled = true
    queueMicrotask(scan)
  }

  // 新出现的行、软导航换掉的列表；同一元素换了时间（React 复用节点）
  const observer = new MutationObserver(schedule)
  observer.observe(doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['datetime', 'title'] })
  scan()

  return {
    refresh: scan,
    stop() {
      stopped = true
      observer.disconnect()
      removeAll()
    }
  }
}
