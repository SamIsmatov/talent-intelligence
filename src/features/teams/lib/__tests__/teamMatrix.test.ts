import { describe, expect, it } from "vitest"
import { snapshot } from "@/data"
import { ALL_TEAMS } from "@/domain/runs"
import { buildTeamMatrixSections, pickFromTeamMatrix, teamMatrixOptions } from "../teams"

const sections = buildTeamMatrixSections(ALL_TEAMS, snapshot.runs, snapshot.students, "Overall")
const t03 = sections.find((section) => section.teamCode === "T03")!
const moved = snapshot.students.find((student) => student.teams.length > 1)!

describe("team matrix picker", () => {
  it("shows everything when nothing is picked", () => {
    expect(pickFromTeamMatrix(sections, [])).toBe(sections)
  })

  it("shows a picked team as a whole", () => {
    expect(pickFromTeamMatrix(sections, ["team:T03"])).toEqual([t03])
  })

  it("shows a picked student in every team they were in, next to picked teams", () => {
    const own = pickFromTeamMatrix(sections, [`student:${moved.id}`])
    const expected = sections.filter((section) => section.rows.some((row) => row.student.id === moved.id))
    expect(own.map((section) => section.teamCode)).toEqual(expected.map((section) => section.teamCode))
    expect(own.flatMap((section) => section.rows).every((row) => row.student.id === moved.id)).toBe(true)

    const both = pickFromTeamMatrix(sections, [`student:${moved.id}`, "team:T03"])
    expect(both.find((section) => section.teamCode === "T03")?.rows).toEqual(t03.rows)
  })

  it("lists every student once", () => {
    const [, students] = teamMatrixOptions(sections)
    const ids = students.items.map((item) => item.value)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
