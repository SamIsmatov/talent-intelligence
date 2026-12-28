import { describe, expect, it } from "vitest"
import { snapshot, studentsById } from "@/data"
import { kpiAverages } from "@/domain/kpis"
import { PM_KPIS } from "@/domain/pm"

describe("kpis", () => {
  it("returns KPI averages ordered lowest first, omitting PM KPIs and KPIs without data", () => {
    const rows = kpiAverages(snapshot.students)
    expect(rows.length).toBe(18)
    for (const row of rows) {
      expect(PM_KPIS).not.toContain(row.code)
      expect(row.count).toBeGreaterThan(0)
      expect(row.name.length).toBeGreaterThan(0)
      expect(row.definition.length).toBeGreaterThan(0)
    }
    for (let i = 1; i < rows.length; i++) {
      expect(rows[i - 1].average).toBeLessThanOrEqual(rows[i].average)
    }
    expect(rows[0].code).toBe("D2")
  })

  it("returns empty array when no student has KPI data", () => {
    expect(kpiAverages([studentsById.s39, studentsById.s40])).toEqual([])
    expect(kpiAverages([])).toEqual([])
  })
})
