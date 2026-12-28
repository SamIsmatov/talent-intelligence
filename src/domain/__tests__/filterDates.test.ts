import { expect, it } from "vitest"
import { DEFAULT_FILTERS, filterRuns } from "@/domain/filters"

// The original dropped runs that end on the "from" day in timezones east of UTC.
it("counts the first and last day of the reporting period", () => {
  const onDay = (day: string) => filterRuns({ ...DEFAULT_FILTERS, from: day, to: day })
  const [run] = filterRuns(DEFAULT_FILTERS)
  expect(onDay(run.start.slice(0, 10))).toContain(run)
  expect(onDay(run.end.slice(0, 10))).toContain(run)
})
