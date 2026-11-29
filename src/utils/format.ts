const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const numberFormat = new Intl.NumberFormat()
const weekdayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
const dayMonthFormat = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })

export function formatDateTime(value: string | null | undefined) {
  if (!value) return 'Not recorded'
  return dateTimeFormat.format(new Date(value))
}

export function formatNumber(value: number) {
  return numberFormat.format(value)
}

export function formatRelative(value: string | number | null | undefined, now = Date.now()) {
  if (value === null || value === undefined) return 'never'
  const time = typeof value === 'number' ? value : new Date(value).getTime()
  const seconds = Math.max(0, Math.round((now - time) / 1000))
  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

export function parseLocalDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12))
}

export function formatWeekday(isoDate: string) {
  return weekdayFormat.format(parseLocalDate(isoDate))
}

export function formatDayMonth(isoDate: string) {
  return dayMonthFormat.format(parseLocalDate(isoDate))
}

export function initials(name: string) {
  const parts = name.split(/[._\s-]+/).filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase()
}
