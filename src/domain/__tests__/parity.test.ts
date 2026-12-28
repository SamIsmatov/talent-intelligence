/// <reference types="node" />
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { snapshot, studentsById } from "@/data"
import { experienceOf } from "@/domain/experience"
import { DEFAULT_FILTERS, filterRuns, filterStudents } from "@/domain/filters"
import { pmAverage, pmRuns } from "@/domain/pm"
import { ALL_LEVELS, ALL_PROJECTS, ALL_TEAMS } from "@/domain/runs"
import {
  FLAT_AREAS,
  developmentAreas,
  nextStep,
  overallNote,
  runResult,
  strengths,
  teamScores,
} from "@/domain/scoring"
import {
  historyNewestFirst,
  isActive,
  kpiScore,
  rankOf,
  RANKED_STUDENTS,
  sortStudents,
} from "@/domain/students"
import { formatAge } from "@/lib/format"
import { SNAPSHOT_TIME } from "@/domain/time"
import type { Filters, Level } from "@/types"

// golden.json holds the results of the original HTML dashboard's own functions on the same data.
const golden = JSON.parse(readFileSync(new URL("./golden.json", import.meta.url), "utf8"))
interface FilterCase {
  filter: Record<string, never>
  runs: string[]
  students: string[]
}
const ids = (students: { id: string }[]) => students.map((student) => student.id)

describe("matches the original dashboard", () => {
  it("orders and lists", () => {
    expect(ids(RANKED_STUDENTS)).toEqual(golden.ranking)
    expect(ids(sortStudents(snapshot.students))).toEqual(golden.directory)
    expect([...FLAT_AREAS]).toEqual(golden.flatAreas)
    expect(ALL_TEAMS).toEqual(golden.teams)
    expect(ALL_PROJECTS).toEqual(golden.projects)
    expect(ALL_LEVELS).toEqual(golden.levels)
  })

  it.each(Object.keys(golden.students))("student %s", (id) => {
    const student = studentsById[id]
    const expected = golden.students[id]
    const history = historyNewestFirst(student)
    expect({
      active: isActive(student),
      nextStep: nextStep(student).label,
      rank: rankOf(student) ?? 0,
      overallNote: overallNote(student),
      strengths: strengths(student).map((skill) => skill.area),
      developmentAreas: developmentAreas(student).map((skill) => skill.area),
      pmRuns: pmRuns(student).map((run) => run.runCode),
      pmAverage: pmAverage(student),
      experience: experienceOf(student).map((item) => item.label),
      history: history.map((run) => run.runCode),
      results: history.map((run) => runResult(run).label),
      kpis: Object.fromEntries(Object.keys(snapshot.kpis).map((code) => [code, kpiScore(student, code)])),
      lastSeen: formatAge(student.current.lastActivity, SNAPSHOT_TIME),
    }).toEqual({
      ...Object.fromEntries(
        Object.entries(expected).filter(([key]) => key !== "nextStepTone" && key !== "teamScores"),
      ),
    })
    for (const team of student.teams) {
      const scores = teamScores(student, team)
      expect(scores && { ...scores, skills: scores.skills.map((skill) => skill.score) }).toEqual(
        expected.teamScores[team],
      )
    }
  })

  it.each(golden.filters as FilterCase[])("filter $filter", ({ filter, runs, students }) => {
    const filters: Filters = {
      ...DEFAULT_FILTERS,
      search: filter.q ?? "",
      teams: filter.team ?? [],
      projects: filter.lab ?? [],
      levels: (filter.level ?? []) as Level[],
      readiness: filter.ready ? [filter.ready] : [],
      statuses: filter.status ? [filter.status] : [],
      from: filter.from ?? "",
      to: filter.to ?? "",
    }
    expect(filterRuns(filters).map((run) => run.code)).toEqual(runs)
    expect(ids(filterStudents(filters))).toEqual(students)
  })
})
