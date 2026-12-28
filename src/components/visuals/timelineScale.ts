import { formatShortDay } from "@/lib/format"

const DAY_MS = 86_400_000

export interface TimelineTick {
  time: number
  percent: number
  label: string
}

export interface TimelineScale {
  minTime: number
  maxTime: number
  ticks: TimelineTick[]
  toPercent: (time: number) => number
}

/** Builds percent scale and ~8 whole-week date ticks covering all bars and `now`. */
export function buildTimelineScale(rows: { start: number; end: number }[], now: number): TimelineScale {
  const minTime = rows.length ? Math.min(now, ...rows.map((row) => row.start)) : now
  const rawMax = rows.length ? Math.max(now, ...rows.map((row) => row.end)) : now
  const maxTime = rawMax > minTime ? rawMax : minTime + DAY_MS
  const span = maxTime - minTime
  const stepDays = 7 * Math.max(1, Math.ceil(span / (7 * DAY_MS) / 8))

  const toPercent = (time: number) => Math.max(0, Math.min(100, ((time - minTime) / span) * 100))

  const ticks: TimelineTick[] = []
  const cursor = new Date(minTime)
  while (cursor.getTime() <= maxTime) {
    const time = cursor.getTime()
    ticks.push({ time, percent: toPercent(time), label: formatShortDay(time) })
    cursor.setDate(cursor.getDate() + stepDays)
  }

  return { minTime, maxTime, ticks, toPercent }
}
