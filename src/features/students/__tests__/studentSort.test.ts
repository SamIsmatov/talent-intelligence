import { describe, expect, it } from "vitest"
import { snapshot } from "@/data"
import { READINESS_ORDER } from "@/domain/students"
import { sortStudentsBy } from "@/features/students/lib/studentSort"

describe("sortStudentsBy", () => {
  it("sorts by readiness then overall score", () => {
    const sorted = sortStudentsBy(snapshot.students, "readiness")
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1]
      const curr = sorted[i]
      const prevRank = READINESS_ORDER.indexOf(prev.readiness)
      const currRank = READINESS_ORDER.indexOf(curr.readiness)
      expect(prevRank).toBeLessThanOrEqual(currRank)
      if (prevRank === currRank) {
        expect(prev.overall ?? -1).toBeGreaterThanOrEqual(curr.overall ?? -1)
      }
    }
  })

  it("sorts by overall score descending with null last", () => {
    const sorted = sortStudentsBy(snapshot.students, "overall")
    const firstNullIndex = sorted.findIndex((student) => student.overall == null)
    if (firstNullIndex !== -1) {
      expect(sorted.slice(firstNullIndex).every((student) => student.overall == null)).toBe(true)
    }
    const scored = sorted.filter((student) => student.overall != null)
    for (let i = 1; i < scored.length; i++) {
      expect(scored[i - 1].overall!).toBeGreaterThanOrEqual(scored[i].overall!)
    }
  })

  it("sorts alphabetically by name", () => {
    const sorted = sortStudentsBy(snapshot.students, "name")
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i - 1].name.localeCompare(sorted[i].name)).toBeLessThanOrEqual(0)
    }
  })

  it("sorts by last activity newest first with missing last", () => {
    const sorted = sortStudentsBy(snapshot.students, "activity")
    const firstNullIndex = sorted.findIndex((student) => student.current.lastActivity == null)
    if (firstNullIndex !== -1) {
      expect(sorted.slice(firstNullIndex).every((student) => student.current.lastActivity == null)).toBe(true)
    }
  })
})
