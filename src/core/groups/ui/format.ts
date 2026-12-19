/** 相对时间、计数的中文格式（与 GitHub 列表的写法相当） */

const rtf = new Intl.RelativeTimeFormat('zh-CN', { numeric: 'auto' })
const dtf = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' })
const dtfYear = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })

/** 刚刚、23 分钟前、昨天、上周、3月3日 / 2024年3月3日 */
export function relativeTime(iso: string | null, now: number = Date.now()): string {
  if (!iso) return ''
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return ''
  const sec = Math.round((now - t) / 1000)
  if (sec < 45) return '刚刚'
  const min = Math.round(sec / 60)
  if (min < 60) return rtf.format(-min, 'minute')
  const hours = Math.round(min / 60)
  if (hours < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  if (days < 7) return rtf.format(-days, 'day')
  if (days < 30) return rtf.format(-Math.round(days / 7), 'week')
  const d = new Date(t)
  return new Date(now).getFullYear() === d.getFullYear() ? dtf.format(d) : dtfYear.format(d)
}

/** 1234 → 1.2k（同 GitHub 列表里星标、复刻数的缩写） */
export function shortCount(n: number): string {
  if (n < 1000) return String(n)
  return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`
}
