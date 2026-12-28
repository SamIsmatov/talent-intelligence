import { describe, expect, it } from "vitest"
import { runsByCode, snapshot } from "@/data"
import { schedule } from "@/domain/schedule"
import type { Run } from "@/types"

describe("schedule", () => {
  it("returns null for non-running runs or runs without progress", () => {
    const completed = snapshot.runs.find((r) => r.status === "completed")!
    const planned = snapshot.runs.find((r) => r.status === "planned")!
    const onHold = snapshot.runs.find((r) => r.status === "on_hold")!

    expect(schedule(completed)).toBeNull()
    expect(schedule(planned)).toBeNull()
    expect(schedule(onHold)).toBeNull()

    const activeMissingProgress: Run = { ...runsByCode["SAMPLE-MED-HARD-T04"], progress: null }
    expect(schedule(activeMissingProgress)).toBeNull()
  })

  it("includes the last day and produces exact schedule notes on sample running runs", () => {
    // 24 Dec to 6 Jan is 14 days total; SNAPSHOT_TIME is 28 Dec 08:00 UTC => 4.333 / 14 = 31%
    const t03 = schedule(runsByCode["SAMPLE-AI -AI-T03"])
    expect(t03).not.toBeNull()
    expect(t03?.elapsed).toBeCloseTo((4 + 8 / 24) / 14, 5)
    expect(t03?.progress).toBe(0.32)
    expect(t03?.label).toBe("On track")
    expect(t03?.tone).toBe("success")
    expect(t03?.note).toBe("32% done · 31% of time")

    // SAMPLE-MED-HARD-T04: 7 Dec to 3 Jan (28 days), 21.333/28 = 76%, progress 63%
    const t04 = schedule(runsByCode["SAMPLE-MED-HARD-T04"])
    expect(t04).not.toBeNull()
    expect(t04?.label).toBe("Behind")
    expect(t04?.tone).toBe("warning")
    expect(t04?.note).toBe("63% done · 76% of time")
  })

  it("switches to Behind or Ahead at a 10-point difference", () => {
    const base = runsByCode["SAMPLE-KEN-EASY-T08"] // 21 Dec to 3 Jan (14 days) -> 7.333/14 = 52% elapsed
    const behindAt10: Run = { ...base, progress: 0.42 }
    const onTrackAt9: Run = { ...base, progress: 0.43 }
    const aheadAt10: Run = { ...base, progress: 0.62 }
    const onTrackPlus9: Run = { ...base, progress: 0.61 }

    expect(schedule(behindAt10)?.label).toBe("Behind")
    expect(schedule(onTrackAt9)?.label).toBe("On track")
    expect(schedule(aheadAt10)?.label).toBe("Ahead")
    expect(schedule(aheadAt10)?.tone).toBe("success")
    expect(schedule(onTrackPlus9)?.label).toBe("On track")
  })
})
