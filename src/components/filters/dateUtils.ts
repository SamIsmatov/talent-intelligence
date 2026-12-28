export interface PeriodPreset {
  label: string
  from: string
  to: string
}

export function parseIsoDate(value: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return undefined
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const date = new Date(year, month, day)
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return undefined
  }
  return date
}

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function dateFromTimestamp(timestamp: number): Date {
  const date = new Date(timestamp)
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

export function getPeriodPresets(timestamp: number): PeriodPreset[] {
  const today = dateFromTimestamp(timestamp)
  const todayIso = formatIsoDate(today)
  const last30Start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29)
  const quarterStartMonth = Math.floor(today.getMonth() / 3) * 3
  const quarterStart = new Date(today.getFullYear(), quarterStartMonth, 1)
  const quarterEnd = new Date(today.getFullYear(), quarterStartMonth + 3, 0)

  return [
    { label: "Last 30 days", from: formatIsoDate(last30Start), to: todayIso },
    { label: "This quarter", from: formatIsoDate(quarterStart), to: formatIsoDate(quarterEnd) },
    { label: "Running now", from: todayIso, to: todayIso },
  ]
}
