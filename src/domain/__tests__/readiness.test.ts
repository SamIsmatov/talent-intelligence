import { describe, expect, it } from "vitest"
import { snapshot, studentsById } from "@/data"
import { closestToProficient, levelFunnel, readinessGaps, readinessRules } from "@/domain/readiness"
import type { Student } from "@/types"

describe("readiness", () => {
  it("evaluates all four readiness rules for Proficient, Near Proficient, In Development, and Insufficient Evidence", () => {
    const proficientRules = readinessRules(studentsById.s6)
    expect(proficientRules.map((rule) => rule.key)).toEqual(["score", "technical", "levels", "blockers"])
    expect(proficientRules.every((rule) => rule.met && rule.gap === null)).toBe(true)

    const blockerStudentRules = readinessRules(studentsById.s4)
    expect(blockerStudentRules.find((r) => r.key === "score")).toMatchObject({
      met: false,
      target: 75,
      gap: "1.3 points",
    })
    expect(blockerStudentRules.find((r) => r.key === "technical")).toMatchObject({ met: true, gap: null })
    expect(blockerStudentRules.find((r) => r.key === "levels")).toMatchObject({
      met: true,
      value: 3,
      target: 3,
      gap: null,
    })
    expect(blockerStudentRules.find((r) => r.key === "blockers")).toMatchObject({
      met: false,
      gap: "1 open high alert",
    })

    const missingHardRules = readinessRules(studentsById.s24)
    expect(missingHardRules.find((r) => r.key === "levels")).toMatchObject({
      met: false,
      value: 2,
      target: 3,
      gap: "Hard",
    })

    const noEvidenceRules = readinessRules(studentsById.s39)
    expect(noEvidenceRules.find((r) => r.key === "score")?.met).toBe(false)
    expect(noEvidenceRules.find((r) => r.key === "technical")?.met).toBe(false)
    expect(noEvidenceRules.find((r) => r.key === "levels")?.met).toBe(false)
    expect(noEvidenceRules.find((r) => r.key === "blockers")?.met).toBe(true)
    expect(noEvidenceRules.find((r) => r.key === "score")?.value).toBeNull()
  })

  it("handles exact thresholds 75 and 70 and plural blockers cleanly", () => {
    const boundaryStudent: Student = {
      ...studentsById.s6,
      overall: 75,
      groups: { ...studentsById.s6.groups, Technical: 70 },
      passedLevels: ["Easy", "Medium", "Hard"],
      blockers: [],
    }
    expect(readinessRules(boundaryStudent).every((r) => r.met)).toBe(true)

    const halfPointShort: Student = {
      ...boundaryStudent,
      overall: 68.5,
      blockers: ["2 open high alert(s)"],
    }
    const rules = readinessRules(halfPointShort)
    expect(rules.find((r) => r.key === "score")?.gap).toBe("6.5 points")
    expect(rules.find((r) => r.key === "blockers")?.gap).toBe("2 open high alerts")
  })

  it("computes readinessGaps for assessed non-proficient students ordered largest first", () => {
    const gaps = readinessGaps(snapshot.students)
    expect(gaps.length).toBeGreaterThan(0)
    for (let i = 1; i < gaps.length; i++) {
      expect(gaps[i - 1].count).toBeGreaterThanOrEqual(gaps[i].count)
    }
    const labels = gaps.map((g) => g.label)
    expect(labels).toContain("Technical under 70")
    expect(labels).toContain("Score under 75")
    expect(labels).toContain("Hard not passed")

    const allStudentsInGaps = gaps.flatMap((g) => g.students)
    expect(
      allStudentsInGaps.every((s) => s.readiness !== "Proficient" && s.readiness !== "Insufficient Evidence"),
    ).toBe(true)
    expect(gaps.every((g) => g.count === g.students.length)).toBe(true)
  })

  it("puts students with the fewest missing steps first in closestToProficient, then the higher score", () => {
    // A step is a missing level or an unmet score, technical or blocker rule, counted here without the function's helper.
    const stepsOf = (student: Student) =>
      ["Easy", "Medium", "Hard"].filter((level) => !student.passedLevels.some((passed) => passed === level))
        .length +
      Number((student.overall ?? 0) < 75) +
      Number((student.groups.Technical ?? 0) < 70) +
      Number(student.blockers.length > 0)
    const closest = closestToProficient(snapshot.students, 10)
    expect(closest).toHaveLength(10)
    const keys = closest.map(({ student }) => stepsOf(student) * 1000 - (student.overall ?? 0))
    expect(keys).toEqual([...keys].sort((first, second) => first - second))
    expect(
      closest.every(({ student, missing }) => student.readiness !== "Proficient" && missing.length > 0),
    ).toBe(true)
  })

  it("builds the six-step levelFunnel accurately", () => {
    const funnel = levelFunnel(snapshot.students)
    expect(funnel.map((step) => [step.label, step.count])).toEqual([
      ["Enrolled", 44],
      ["Completed a scenario", 38],
      ["Passed Easy", 30],
      ["Passed Medium", 16],
      ["Passed Hard", 12],
      ["Proficient", 3],
    ])
    expect(funnel.every((step) => step.note.length > 0)).toBe(true)
  })
})
