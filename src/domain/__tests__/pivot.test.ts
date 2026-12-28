import { describe, expect, it } from "vitest"
import { snapshot, studentsById } from "@/data"
import { DEFAULT_FILTERS, filterView } from "@/domain/filters"
import { buildPivot, formatPivotValue, pivotToCsv, sortPivotRows } from "@/domain/pivot"
import { levelRank, RUN_STATUS_ORDER, runStatusLabel } from "@/domain/runs"
import { READINESS_ORDER } from "@/domain/students"
import type { Run, Student, StudentRun } from "@/types"

function makeRun(overrides: Partial<Run>): Run {
  return {
    ...snapshot.runs[0],
    ...overrides,
  }
}

function makeStudent(
  id: string,
  name: string,
  readiness: Student["readiness"],
  history: StudentRun[],
): Student {
  return {
    ...studentsById.s1,
    id,
    name,
    readiness,
    history,
  }
}

function makeEntry(overrides: Partial<StudentRun>): StudentRun {
  const base = studentsById.s1.history[0]
  return {
    ...base,
    ...overrides,
    skills: overrides.skills ?? base.skills,
  }
}

describe("pivot", () => {
  it("builds one record per student and run in the filtered view and counts distinct students and runs", () => {
    // s2 participated in T01 Easy and T03 Easy/Medium/Hard/AI. Filtering to T01 must keep only T01.
    const view = filterView({ ...DEFAULT_FILTERS, teams: ["T01"] })
    const allowedRunCodes = new Set(view.runs.map((run) => run.code))
    const manualRecords = view.students.flatMap((student) =>
      student.history
        .filter((entry) => allowedRunCodes.has(entry.runCode))
        .map((entry) => ({ student, entry, run: view.runs.find((r) => r.code === entry.runCode)! })),
    )

    const studentsTable = buildPivot(view, ["Difficulty"], null, "Students")
    expect(studentsTable.grandTotal.value).toBe(new Set(manualRecords.map((r) => r.student.id)).size)
    // T01 has 5 distinct students across 4 runs (17 records total, NOT 17 students)
    expect(studentsTable.grandTotal.value).toBe(5)
    expect(manualRecords.length).toBe(17)

    const runsTable = buildPivot(view, ["Difficulty"], null, "Scenario runs")
    expect(runsTable.grandTotal.value).toBe(new Set(manualRecords.map((r) => r.run.code)).size)
    expect(runsTable.grandTotal.value).toBe(4)

    for (const row of studentsTable.rows) {
      const expected = new Set(
        manualRecords.filter((r) => r.run.level === row.label).map((r) => r.student.id),
      ).size
      expect(row.total.value).toBe(expected)
      expect(row.total.students).toHaveLength(expected)
    }
  })

  it("ignores missing values and averages over underlying records (never average of averages)", () => {
    const runA = makeRun({ code: "R-A", project: "Alpha", level: "Easy", teamCode: "T01" })
    const runB = makeRun({ code: "R-B", project: "Alpha", level: "Hard", teamCode: "T01" })
    const runC = makeRun({ code: "R-C", project: "Beta", level: "Easy", teamCode: "T02" })

    // Alpha/Easy: 1 record with index 90; Alpha/Hard: 3 records with index 50, 50, 50 (plus 1 null).
    // Average of cell averages would be (90 + 50) / 2 = 70, whereas true record average is (90+50+50+50)/4 = 60.
    const s1 = makeStudent("a1", "Alice", "Proficient", [
      makeEntry({ runCode: "R-A", index: 90, score: 88, attendance: 1.0 }),
      makeEntry({ runCode: "R-B", index: 50, score: null, attendance: 0.8 }),
    ])
    const s2 = makeStudent("a2", "Bob", "In Development", [
      makeEntry({ runCode: "R-B", index: 50, score: 70, attendance: 0.6 }),
      makeEntry({ runCode: "R-C", index: 80, score: 80, attendance: null }),
    ])
    const s3 = makeStudent("a3", "Charlie", "In Development", [
      makeEntry({ runCode: "R-B", index: 50, score: 60, attendance: 0.7 }),
    ])
    const s4 = makeStudent("a4", "Diana", "Near Proficient", [
      makeEntry({ runCode: "R-B", index: null, score: 50, attendance: 0.9 }),
    ])

    const view = { students: [s1, s2, s3, s4], runs: [runA, runB, runC] }
    const table = buildPivot(view, ["Project"], "Difficulty", "KPI index")

    const alphaRow = table.rows.find((row) => row.label === "Alpha")!
    expect(alphaRow.cells[0].value).toBe(90)
    expect(alphaRow.cells[1].value).toBe(50)
    // Total over records: (90 + 50 + 50 + 50) / 4 = 60 (NOT (90 + 50) / 2 = 70)
    expect(alphaRow.total.value).toBe(60)
    // Grand total over all 5 non-null records: (90 + 50 + 50 + 50 + 80) / 5 = 64
    expect(table.grandTotal.value).toBe(64)

    // Scenario score ignores nulls: (88 + 70 + 80 + 60 + 50) / 5 = 69.6
    const scoreTable = buildPivot(view, ["Project"], null, "Scenario score")
    expect(scoreTable.grandTotal.value).toBeCloseTo(69.6, 5)

    // Attendance ignores null on R-C: (1.0 + 0.8 + 0.6 + 0.7 + 0.9) / 5 = 0.8
    const attTable = buildPivot(view, ["Project"], null, "Attendance")
    expect(attTable.grandTotal.value).toBeCloseTo(0.8, 5)
    expect(attTable.rows.find((r) => r.label === "Beta")?.total.value).toBeNull()
  })

  it("computes Pass rate strictly over completed and assessed records", () => {
    const view = filterView(DEFAULT_FILTERS)
    const table = buildPivot(view, ["Team"], "Difficulty", "Pass rate")

    const runByCode = new Map(view.runs.map((run) => [run.code, run]))
    const allRecords = view.students.flatMap((student) =>
      student.history
        .filter((entry) => runByCode.has(entry.runCode))
        .map((entry) => ({ student, entry, run: runByCode.get(entry.runCode)! })),
    )

    for (const row of table.rows) {
      table.columns.forEach((level, colIdx) => {
        const cellRecords = allRecords.filter((r) => r.run.teamCode === row.label && r.run.level === level)
        const assessed = cellRecords.filter((r) => r.entry.completed && r.entry.assessed)
        const expected =
          assessed.length === 0 ? null : assessed.filter((r) => r.entry.passed).length / assessed.length
        expect(row.cells[colIdx].value).toBe(expected)
      })
    }

    // T04 Medium is completed but not assessed -> Pass rate must be null
    const t04 = table.rows.find((r) => r.label === "T04")!
    const mediumIdx = table.columns.indexOf("Medium")
    expect(t04.cells[mediumIdx].value).toBeNull()
    // T08 Easy is active -> Pass rate must be null
    const t08 = table.rows.find((r) => r.label === "T08")!
    expect(t08.cells[table.columns.indexOf("Easy")].value).toBeNull()
    // Grand total checks all completed & assessed records independently
    const allAssessed = allRecords.filter((r) => r.entry.completed && r.entry.assessed)
    expect(table.grandTotal.value).toBeCloseTo(
      allAssessed.filter((r) => r.entry.passed).length / allAssessed.length,
      8,
    )
  })

  it("orders levels, readiness, status naturally, months chronologically, and rest alphabetically", () => {
    const view = filterView(DEFAULT_FILTERS)

    const diffTable = buildPivot(view, ["Difficulty"], null, "Students")
    const diffRanks = diffTable.rows.map((r) => levelRank(r.label as Run["level"]))
    expect(diffRanks).toEqual([...diffRanks].sort((a, b) => a - b))

    const readinessTable = buildPivot(view, ["Readiness"], null, "Students")
    const readinessRanks = readinessTable.rows.map((r) =>
      READINESS_ORDER.indexOf(r.label as Student["readiness"]),
    )
    expect(readinessRanks).toEqual([...readinessRanks].sort((a, b) => a - b))

    const statusTable = buildPivot(view, ["Status"], null, "Scenario runs")
    const statusRanks = statusTable.rows.map((r) =>
      RUN_STATUS_ORDER.indexOf(r.label as ReturnType<typeof runStatusLabel>),
    )
    expect(statusRanks).toEqual([...statusRanks].sort((a, b) => a - b))

    const startedTable = buildPivot(view, ["Started"], null, "Scenario runs")
    // Aug 2026 .. Dec 2026 should NOT be alphabetical (Aug, Dec, Nov, Oct, Sep), must be time order
    const months = startedTable.rows.map((r) => r.label)
    expect(months).toEqual(["Aug 2026", "Sept 2026", "Oct 2026", "Nov 2026", "Dec 2026"])

    const projectTable = buildPivot(view, ["Project"], null, "Scenario runs")
    const projects = projectTable.rows.map((r) => r.label)
    expect(projects).toEqual([...projects].sort((a, b) => a.localeCompare(b)))
  })

  it("supports two-level rows, sorting with nulls last, formatting, and CSV export", () => {
    const view = filterView(DEFAULT_FILTERS)
    const table = buildPivot(view, ["Project", "Team"], "Difficulty", "Technical")

    // Check 2-level hierarchy and parent aggregation directly over records
    for (const parent of table.rows) {
      expect(parent.depth).toBe(0)
      expect(parent.children.length).toBeGreaterThan(0)
      for (const child of parent.children) {
        expect(child.depth).toBe(1)
        expect(child.children).toEqual([])
      }
    }

    // Sort by Hard descending: rows with null Hard must be placed at the bottom
    const sorted = sortPivotRows(table.rows, table.columns, { key: "Hard", direction: "desc" })
    const hardIndex = table.columns.indexOf("Hard")
    const seenNull = sorted.findIndex((r) => r.cells[hardIndex].value == null)
    if (seenNull >= 0) {
      expect(sorted.slice(seenNull).every((r) => r.cells[hardIndex].value == null)).toBe(true)
    }
    const nonNullValues = sorted.map((r) => r.cells[hardIndex].value).filter((v): v is number => v != null)
    expect(nonNullValues).toEqual([...nonNullValues].sort((a, b) => b - a))

    expect(formatPivotValue(null, "KPI index")).toBe("–")
    expect(formatPivotValue(72.34, "KPI index")).toBe("72.3")
    expect(formatPivotValue(0.856, "Pass rate")).toBe("86%")
    expect(formatPivotValue(12, "Students")).toBe("12")

    const csv = pivotToCsv(table, "Technical")
    const lines = csv.split("\n")
    expect(lines[0]).toBe(`Technical,${table.columns.join(",")},Total`)
    expect(lines[lines.length - 1].startsWith("Total,")).toBe(true)
    expect(lines.some((line) => line.startsWith("  T0"))).toBe(true)
  })

  it("handles empty view and empty rowFields cleanly", () => {
    const noFields = buildPivot(filterView(DEFAULT_FILTERS), [], "Team", "Students")
    expect(noFields.rows).toEqual([])
    expect(noFields.columns.length).toBeGreaterThan(0)
    expect(noFields.grandTotal.value).toBe(44)
    expect(pivotToCsv(noFields, "Students")).toBe("")

    const noData = buildPivot({ students: [], runs: [] }, ["Team"], "Difficulty", "KPI index")
    expect(noData.rows).toEqual([])
    expect(noData.columns).toEqual([])
    expect(noData.grandTotal).toEqual({ value: null, students: [] })
    expect(noData.min).toBe(0)
    expect(noData.max).toBe(0)
  })
})
