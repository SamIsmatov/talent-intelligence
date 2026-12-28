import { describe, expect, it } from "vitest"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { sortRows } from "@/components/data-display/tableSort"
import { snapshot } from "@/data"
import { closestToProficient } from "@/domain/readiness"
import { RANKED_STUDENTS, READINESS_ORDER } from "@/domain/students"
import { buildShortlists } from "../shortlists"
import {
  buildRankedTalentRows,
  describeTalentSort,
  filterEvidenceStudents,
  toggleCompareStudent,
  type RankedTalentRow,
} from "../talentData"

describe("talentData", () => {
  it("assigns official default ranks and preserves them when sorted by other columns", () => {
    const evidence = filterEvidenceStudents(snapshot.students)
    const rows = buildRankedTalentRows(evidence, "Overall")

    expect(rows.map((row) => row.student.id)).toEqual(RANKED_STUDENTS.map((s) => s.id))
    expect(rows.map((row) => row.rank)).toEqual(rows.map((_, i) => i + 1))

    const columns: DataColumn<RankedTalentRow>[] = [
      { key: "rank", header: "#", sortValue: (r) => r.rank, sortFirst: "asc", cell: (r) => r.rank },
      { key: "student", header: "Student", sortValue: (r) => r.student.name, cell: (r) => r.student.name },
      {
        key: "readiness",
        header: "Readiness",
        sortValue: (r) => READINESS_ORDER.indexOf(r.student.readiness),
        cell: (r) => r.student.readiness,
      },
      {
        key: "overall",
        header: "Overall",
        align: "right",
        sortValue: (r) => r.student.overall,
        cell: (r) => r.student.overall,
      },
    ]

    const byOverall = sortRows(rows, columns, { key: "overall", direction: "desc" })
    // Aziz Karimov (Near Proficient, overall 77.5, official rank 4) jumps ahead of Nilufar Saidova (Proficient, 77.4, rank 3)
    const azizIndex = byOverall.findIndex((r) => r.student.name === "Aziz Karimov")
    const nilufarIndex = byOverall.findIndex((r) => r.student.name === "Nilufar Saidova")
    expect(azizIndex).toBeLessThan(nilufarIndex)
    expect(byOverall[azizIndex].rank).toBe(4)
    expect(byOverall[nilufarIndex].rank).toBe(3)

    const backToRank = sortRows(rows, columns, { key: "rank", direction: "asc" })
    expect(backToRank.map((r) => r.student.id)).toEqual(rows.map((r) => r.student.id))
  })

  it("describes the current table sort and score filter", () => {
    expect(describeTalentSort(null, "Overall", [0, 100])).toBe(
      "By readiness class, then Overall score · insufficient evidence is never ranked",
    )
    expect(describeTalentSort({ key: "rank", direction: "asc" }, "Technical", [70, 100])).toBe(
      "By readiness class, then Technical score, Technical 70+ · insufficient evidence is never ranked",
    )
    expect(describeTalentSort({ key: "rank", direction: "desc" }, "Overall", [0, 100])).toBe(
      "By default rank, lowest first · insufficient evidence is never ranked",
    )
    expect(describeTalentSort({ key: "Technical", direction: "desc" }, "Overall", [50, 80])).toBe(
      "By Technical, highest first, Overall 50–80 · insufficient evidence is never ranked",
    )
    expect(describeTalentSort({ key: "student", direction: "asc" }, "Overall", [0, 100])).toBe(
      "By student, A–Z · insufficient evidence is never ranked",
    )
    expect(describeTalentSort({ key: "readiness", direction: "asc" }, "Overall", [0, 100])).toBe(
      "By readiness, highest class first · insufficient evidence is never ranked",
    )
  })

  it("toggles compareIds up to max 4 and returns null when emptied", () => {
    let ids = toggleCompareStudent(null, "s1")
    expect(ids).toEqual(["s1"])
    ids = toggleCompareStudent(ids, "s2")
    ids = toggleCompareStudent(ids, "s3")
    ids = toggleCompareStudent(ids, "s4")
    expect(ids).toEqual(["s1", "s2", "s3", "s4"])
    // 5th is ignored
    expect(toggleCompareStudent(ids, "s5")).toEqual(["s1", "s2", "s3", "s4"])
    // removes one
    ids = toggleCompareStudent(ids, "s2")
    expect(ids).toEqual(["s1", "s3", "s4"])
    // removing all yields null
    ids = toggleCompareStudent(["s1"], "s1")
    expect(ids).toBeNull()
  })

  it("builds all 11 shortlists and closestToProficient returns 5 students", () => {
    const evidence = filterEvidenceStudents(snapshot.students)
    const shortlists = buildShortlists(snapshot.students, evidence)
    expect(shortlists).toHaveLength(11)
    expect(shortlists[0].name).toBe("Highest-performing")
    expect(closestToProficient(snapshot.students, 5)).toHaveLength(5)
  })
})
