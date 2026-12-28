import { describe, expect, it } from "vitest"
import { studentsById } from "@/data"
import { DEFAULT_FILTERS } from "@/domain/filters"
import { getReadinessTargets } from "@/features/profile/lib/profileMetrics"
import { getNavigationDirection, getProfileNavigation } from "@/features/profile/lib/profileNavigation"

describe("getReadinessTargets", () => {
  it("formats score, technical, levels and blockers for TargetRow", () => {
    const proficient = getReadinessTargets(studentsById.s6)
    expect(proficient.every((rule) => rule.met)).toBe(true)
    expect(proficient.find((rule) => rule.key === "levels")).toMatchObject({
      value: 3,
      target: 3,
      max: 3,
      display: "3 of 3",
    })
    expect(proficient.find((rule) => rule.key === "blockers")).toMatchObject({
      value: 1,
      target: 1,
      max: 1,
      display: "None",
      met: true,
    })

    const blocked = getReadinessTargets(studentsById.s4)
    expect(blocked.find((rule) => rule.key === "score")).toMatchObject({
      display: "73.7 of 75",
      met: false,
    })
    expect(blocked.find((rule) => rule.key === "blockers")).toMatchObject({
      value: 0,
      target: 1,
      max: 1,
      display: "1 open high alert",
      met: false,
    })

    const missingEvidence = getReadinessTargets(studentsById.s39)
    expect(missingEvidence.find((rule) => rule.key === "score")).toMatchObject({
      value: null,
      display: "n/a of 75",
      met: false,
    })
    expect(missingEvidence.find((rule) => rule.key === "technical")).toMatchObject({
      value: null,
      display: "n/a of 70",
      met: false,
    })
  })
})

describe("getNavigationDirection", () => {
  it("returns 1 for next, -1 for previous, and 0 for same student", () => {
    const nav = getProfileNavigation(studentsById.s6, DEFAULT_FILTERS)
    expect(nav.next).not.toBeNull()
    expect(getNavigationDirection("s6", nav.next!.id, DEFAULT_FILTERS)).toBe(1)
    expect(getNavigationDirection(nav.next!.id, "s6", DEFAULT_FILTERS)).toBe(-1)
    expect(getNavigationDirection("s6", "s6", DEFAULT_FILTERS)).toBe(0)
  })
})
