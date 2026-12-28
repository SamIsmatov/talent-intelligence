import { describe, expect, it } from "vitest"
import { studentsById } from "@/data"
import { RANKED_STUDENTS } from "@/domain/students"
import { SERIES_TONES } from "@/lib/tones"
import {
  addCompareStudent,
  availableCandidates,
  buildComparisonRows,
  buildSkillGroupsChart,
  removeCompareStudent,
  replaceCompareStudent,
  resolveCompareStudents,
} from "../compareData"

describe("compareData", () => {
  it("defaults to the first three of RANKED_STUDENTS when compareIds is null", () => {
    const resolved = resolveCompareStudents(null)
    expect(resolved.map((s) => s.id)).toEqual(RANKED_STUDENTS.slice(0, 3).map((s) => s.id))
  })

  it("deduplicates, ignores unknown ids, and caps at 4", () => {
    const resolved = resolveCompareStudents(["s11", "missing", "s11", "s6", "s8", "s4", "s1"])
    expect(resolved.map((s) => s.id)).toEqual(["s11", "s6", "s8", "s4"])
    expect(resolveCompareStudents([])).toEqual([])
  })

  it("filters available candidates without duplicates and supports exact/unique-substring lookup", () => {
    const selected = ["s11", "s6"]
    const forSlot0 = availableCandidates(selected, "s11")
    expect(forSlot0.some((s) => s.id === "s11")).toBe(true)
    expect(forSlot0.some((s) => s.id === "s6")).toBe(false)
  })

  it("supports add, replace, and remove helpers", () => {
    expect(addCompareStudent(["s11", "s6"], "s8")).toEqual(["s11", "s6", "s8"])
    expect(addCompareStudent(["s11", "s6"], "s11")).toEqual(["s11", "s6"])
    expect(addCompareStudent(["s11", "s6", "s8", "s4"], "s1")).toEqual(["s11", "s6", "s8", "s4"])
    expect(replaceCompareStudent(["s11", "s6", "s8"], 1, "s4")).toEqual(["s11", "s4", "s8"])
    expect(removeCompareStudent(["s11", "s6", "s8"], 1)).toEqual(["s11", "s8"])
  })

  it("builds SeriesBarChart data with SERIES_TONES and safe CSS keys", () => {
    const students = [studentsById.s11, studentsById.s6, studentsById.s8, studentsById.s4]
    const chart = buildSkillGroupsChart(students)
    expect(chart.series.map((s) => s.tone)).toEqual(SERIES_TONES)
    expect(chart.series.every((s) => /^[a-z][a-z0-9]*$/i.test(s.key))).toBe(true)
    expect(chart.data.map((d) => d.label)).toEqual([
      "Technical",
      "Problem solving",
      "Comm & Collab",
      "Own & Adapt",
    ])
  })

  it("builds all 14 comparison rows with strong best values and NotAvailable for missing values", () => {
    // s11 = Shahzod Aliyev (78.4, no fac), s6 = Umid Tursunov (77.8, fac 78.5), s39 = Nodir Rahimov (no evidence)
    const students = [studentsById.s11, studentsById.s6, studentsById.s39]
    const rows = buildComparisonRows(students)
    expect(rows.map((r) => r.label)).toEqual([
      "Overall",
      "Facilitator",
      "Index",
      "Technical",
      "Problem solving",
      "Comm & Collab",
      "Own & Adapt",
      "Levels passed",
      "Scenarios completed",
      "PM score",
      "Experience",
      "Attendance (average)",
      "Evidence",
      "Next step",
    ])

    const overallRow = rows.find((r) => r.key === "overall")!
    expect(overallRow.cells.s11.best).toBe(true)
    expect(overallRow.cells.s6.best).toBe(false)
    expect(overallRow.cells.s39).toMatchObject({ kind: "missing", text: "n/a", best: false })

    const facRow = rows.find((r) => r.key === "facilitator")!
    expect(facRow.cells.s11).toMatchObject({ kind: "missing", text: "pending", best: false })
    expect(facRow.cells.s6.best).toBe(true)
    expect(facRow.cells.s39).toMatchObject({ kind: "missing", text: "n/a", best: false })

    const levelsRow = rows.find((r) => r.key === "levelsPassed")!
    expect(levelsRow.cells.s39).toMatchObject({ kind: "missing", text: "n/a", best: false })

    // Equal values across all students -> nobody marked best
    const equalRows = buildComparisonRows([studentsById.s6, studentsById.s6])
    expect(equalRows.find((r) => r.key === "overall")?.cells.s6.best).toBe(false)
  })
})
