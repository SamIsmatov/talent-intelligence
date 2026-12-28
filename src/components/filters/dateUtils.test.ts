import { describe, expect, it } from "vitest"
import { dateFromTimestamp, formatIsoDate, getPeriodPresets, parseIsoDate } from "./dateUtils"

describe("dateUtils", () => {
  it("parses and formats valid ISO calendar dates", () => {
    const parsed = parseIsoDate("2026-12-28")
    expect(parsed).toBeDefined()
    expect(parsed && formatIsoDate(parsed)).toBe("2026-12-28")
    expect(parseIsoDate("2026-02-30")).toBeUndefined()
    expect(parseIsoDate("not-a-date")).toBeUndefined()
  })

  it("extracts UTC calendar date from snapshot timestamp", () => {
    const ts = Date.parse("2026-12-28T08:00:00Z")
    expect(formatIsoDate(dateFromTimestamp(ts))).toBe("2026-12-28")
  })

  it("builds quick period presets from the snapshot timestamp", () => {
    const ts = Date.parse("2026-12-28T08:00:00Z")
    expect(getPeriodPresets(ts)).toEqual([
      { label: "Last 30 days", from: "2026-11-29", to: "2026-12-28" },
      { label: "This quarter", from: "2026-10-01", to: "2026-12-31" },
      { label: "Running now", from: "2026-12-28", to: "2026-12-28" },
    ])
  })
})
