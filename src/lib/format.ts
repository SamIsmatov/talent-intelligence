const DAY_MS = 86_400_000

/** Snapshot times are UTC. Date-only and time-only-local strings are read as local calendar days. */
export function parseDay(value: string): Date {
  return new Date(value.length === 10 ? `${value}T00:00:00` : value)
}

export function parseUtc(value: string): number {
  const iso = value.length === 10 ? `${value}T00:00:00` : value.replace(" ", "T")
  return Date.parse(/Z|[+-]\d\d:?\d\d$/.test(iso.slice(10)) ? iso : `${iso}Z`)
}

export const formatNumber = (value: number | null, digits = 0) =>
  value == null ? "–" : value.toFixed(digits)

/** 0-1 to "84%" */
export const formatPercent = (value: number | null) => (value == null ? "–" : `${Math.round(value * 100)}%`)

export const formatDay = (value: string | null) =>
  value
    ? parseDay(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "–"

export const formatShortDay = (time: number) =>
  new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" })

/** Both days count, one decimal. */
export const weeksBetween = (start: string, end: string) =>
  Math.round((((parseDay(end).getTime() - parseDay(start).getTime()) / DAY_MS + 1) / 7) * 10) / 10

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`

/** Age of a UTC time measured from `now`, e.g. "2 h ago". */
export function formatAge(value: string | null, now: number): string | null {
  if (!value) return null
  const hours = (now - parseUtc(value)) / 3_600_000
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min ago`
  if (hours < 23.5) return `${Math.round(hours)} h ago`
  if (hours < 24 * 7) return `${plural(Math.round(hours / 24), "day")} ago`
  return formatDay(value)
}
