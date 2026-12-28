import { PAGE_FILTERS } from "@/config/pageFilters"
import { describe, expect, it, vi } from "vitest"
import { snapshot, studentsById } from "@/data"
import {
  DEFAULT_FILTERS,
  filterDemoScenarios,
  filterRuns,
  filterStudents,
  filterView,
  isFilterSet,
  resetFilter,
} from "@/domain/filters"
import { nextStepKind } from "@/domain/scoring"
import type { FilterKey, Filters } from "@/types"

const viewFingerprint = (filters: Filters) => {
  const view = filterView(filters)
  return {
    students: view.students.map((student) => student.id),
    runs: view.runs.map((run) => run.code),
    demoScenarios: view.demoScenarios.map((scenario) => scenario.id),
  }
}

const SAMPLE_CHANGES: Partial<Record<FilterKey, Partial<Filters>>> = {
  teams: { teams: ["T01"] },
  projects: { projects: ["Medtelligent"] },
  levels: { levels: ["Hard"] },
  statuses: { statuses: ["Running"] },
  period: { from: "2026-12-01", to: "2026-12-31" },
  assessment: { assessment: "Waiting" },
  facilitatorScore: { facilitatorScore: [80, 100] },
  readiness: { readiness: ["Proficient"] },
  activity: { activity: "Active" },
  roles: { roles: ["Project manager"] },
  experience: { experience: ["AI"] },
  passedLevels: { passedLevels: ["Easy", "Medium"] },
  nextSteps: { nextSteps: ["Retake"] },
  marks: { marks: "Pending" },
  score: { score: [75, 100] },
  coverage: { coverage: [50, 100] },
}

describe("filters", () => {
  it("changes filterView for every applicable filter key on every page", () => {
    const baseline = viewFingerprint(DEFAULT_FILTERS)
    const ignored = new Set<FilterKey>(["search", "severities", "issueTypes", "owners", "category"])

    for (const [page, { all: keys }] of Object.entries(PAGE_FILTERS)) {
      for (const key of keys) {
        if (ignored.has(key)) continue
        const patch = SAMPLE_CHANGES[key]
        expect(patch, `missing sample patch for ${page}.${key}`).toBeDefined()
        const nextFilters: Filters = { ...DEFAULT_FILTERS, ...patch }
        expect(isFilterSet(key, nextFilters), `${page}.${key} should count as set`).toBe(true)
        expect(viewFingerprint(nextFilters), `${page}.${key} should change filterView`).not.toEqual(baseline)
      }
    }
  })

  it("isFilterSet ignores category and recognizes period, ranges, and defaults", () => {
    expect(isFilterSet("category", { ...DEFAULT_FILTERS, category: "Technical" })).toBe(false)
    expect(isFilterSet("period", DEFAULT_FILTERS)).toBe(false)
    expect(isFilterSet("period", { ...DEFAULT_FILTERS, from: "2026-10-01" })).toBe(true)
    expect(isFilterSet("period", { ...DEFAULT_FILTERS, to: "2026-10-01" })).toBe(true)
    expect(isFilterSet("score", { ...DEFAULT_FILTERS, score: [0, 100] })).toBe(false)
    expect(isFilterSet("score", { ...DEFAULT_FILTERS, score: [50, 100] })).toBe(true)
    expect(isFilterSet("coverage", { ...DEFAULT_FILTERS, coverage: [0, 99] })).toBe(true)
    expect(isFilterSet("facilitatorScore", { ...DEFAULT_FILTERS, facilitatorScore: [70, 90] })).toBe(true)
    expect(isFilterSet("assessment", DEFAULT_FILTERS)).toBe(false)
    expect(isFilterSet("assessment", { ...DEFAULT_FILTERS, assessment: "Waiting" })).toBe(true)
    expect(isFilterSet("marks", { ...DEFAULT_FILTERS, marks: "Complete" })).toBe(true)
    expect(isFilterSet("activity", { ...DEFAULT_FILTERS, activity: "Not active" })).toBe(true)
  })

  it("resetFilter returns the default fields for any filter key", () => {
    expect(resetFilter("period")).toEqual({ from: "", to: "" })
    expect(resetFilter("teams")).toEqual({ teams: [] })
    expect(resetFilter("score")).toEqual({ score: [0, 100] })
    expect(resetFilter("category")).toEqual({ category: "Overall" })
    expect(resetFilter("marks")).toEqual({ marks: "All" })
  })

  it("supports OR within a filter and AND across filters", () => {
    const t01OrT02 = filterRuns({ ...DEFAULT_FILTERS, teams: ["T01", "T02"] })
    expect(t01OrT02.every((run) => run.teamCode === "T01" || run.teamCode === "T02")).toBe(true)
    expect(t01OrT02.length).toBe(8)

    // For students, run filters must all match on the same run.
    // s2 was in T01 (Easy) and T03 (Easy/Medium/Hard/AI). Filtering T01 + Hard must exclude s2.
    const sameRunMatch = filterStudents({ ...DEFAULT_FILTERS, teams: ["T01"], levels: ["Hard"] })
    expect(sameRunMatch.map((student) => student.id)).not.toContain("s2")
    expect(sameRunMatch.map((student) => student.id)).toEqual(["s1", "s3", "s4", "s5"])
  })

  it("handles passedLevels as ALL selected levels, and drops null scores when score range is narrowed", () => {
    const passedBoth = filterStudents({ ...DEFAULT_FILTERS, passedLevels: ["Easy", "Hard"] })
    expect(passedBoth.every((s) => s.passedLevels.includes("Easy") && s.passedLevels.includes("Hard"))).toBe(
      true,
    )
    expect(passedBoth.map((s) => s.id)).toContain("s26")
    expect(passedBoth.map((s) => s.id)).not.toContain("s13")

    // s39 has null overall; full range keeps s39, non-full range drops s39.
    expect(filterStudents(DEFAULT_FILTERS).map((s) => s.id)).toContain("s39")
    const fullWithCategory = filterStudents({ ...DEFAULT_FILTERS, category: "Technical", score: [0, 100] })
    expect(fullWithCategory.map((s) => s.id)).toContain("s39")
    const narrowed = filterStudents({ ...DEFAULT_FILTERS, category: "Technical", score: [0, 99] })
    expect(narrowed.map((s) => s.id)).not.toContain("s39")
    expect(narrowed.every((s) => s.groups.Technical != null && s.groups.Technical <= 99)).toBe(true)
  })

  it("filters by roles, experience, nextSteps, marks, assessment, and facilitatorScore", () => {
    const pms = filterStudents({ ...DEFAULT_FILTERS, roles: ["Project manager"] })
    expect(pms.map((s) => s.id)).toEqual(["s6", "s12", "s18", "s24", "s30", "s36", "s42"])

    const engineers = filterStudents({ ...DEFAULT_FILTERS, roles: ["Engineer"] })
    expect(engineers.map((s) => s.id)).not.toContain("s6")
    expect(engineers.length).toBe(37)

    const retakes = filterStudents({ ...DEFAULT_FILTERS, nextSteps: ["Retake"] })
    expect(retakes.map((s) => s.id)).toEqual(["s7", "s14", "s25"])
    expect(nextStepKind(studentsById.s7)).toBe("Retake")
    expect(nextStepKind(studentsById.s22)).toBe("Ready for next level")
    const awaitingOnlyStudent = {
      ...studentsById.s16,
      history: studentsById.s16.history.filter((entry) => entry.status !== "active"),
    }
    expect(nextStepKind(awaitingOnlyStudent)).toBe("Awaiting assessment")
    expect(nextStepKind({ ...studentsById.s39, history: [] })).toBe("Not started")
    expect(nextStepKind(studentsById.s1)).toBe("Lab completed")
    expect(nextStepKind(studentsById.s2)).toBe("In training")

    const pendingMarks = filterStudents({ ...DEFAULT_FILTERS, marks: "Pending" })
    expect(pendingMarks.map((s) => s.id)).toEqual([
      "s7",
      "s9",
      "s11",
      "s13",
      "s14",
      "s20",
      "s22",
      "s24",
      "s28",
    ])

    const completeMarks = filterStudents({ ...DEFAULT_FILTERS, marks: "Complete" })
    expect(completeMarks.length).toBe(29)
    expect(completeMarks.map((s) => s.id)).not.toContain("s39")

    const waitingRuns = filterRuns({ ...DEFAULT_FILTERS, assessment: "Waiting" })
    expect(waitingRuns.map((r) => r.code)).toEqual(["SAMPLE-NOR-MEDIUM-T04"])

    const assessedRuns = filterRuns({ ...DEFAULT_FILTERS, assessment: "Assessed" })
    expect(assessedRuns.length).toBe(16)

    const highFacRuns = filterRuns({ ...DEFAULT_FILTERS, facilitatorScore: [90, 100] })
    expect(highFacRuns.every((r) => r.facilitatorScore != null && r.facilitatorScore >= 90)).toBe(true)
    expect(highFacRuns.map((r) => r.code)).toEqual([
      "SAMPLE-PHA-EASY-T02",
      "SAMPLE-NOR-HARD-T03",
      "SAMPLE-NOR-EASY-T05",
      "SAMPLE-MED-EASY-T06",
    ])
  })

  it("limits runs in filterView when a student filter is set, and keeps planned runs otherwise", () => {
    const unfiltered = filterView(DEFAULT_FILTERS)
    expect(unfiltered.runs.length).toBe(snapshot.runs.length)
    expect(unfiltered.runs.some((r) => r.status === "planned")).toBe(true)

    const byStudentSearch = filterView({ ...DEFAULT_FILTERS, search: "Bekzod Usmonov" })
    expect(byStudentSearch.students.map((s) => s.id)).toEqual(["s1"])
    expect(byStudentSearch.runs.map((r) => r.code)).toEqual([
      "SAMPLE-MED-EASY-T01",
      "SAMPLE-PHA-MEDIUM-T01",
      "SAMPLE-KEN-HARD-T01",
      "SAMPLE-AI -AI-T01",
    ])

    const byReadiness = filterView({ ...DEFAULT_FILTERS, readiness: ["Proficient"] })
    expect(byReadiness.runs.some((r) => r.status === "planned")).toBe(false)
    expect(byReadiness.runs.every((r) => ["T01", "T02", "T03"].includes(r.teamCode))).toBe(true)

    const emptyView = filterView({ ...DEFAULT_FILTERS, search: "No Such Student" })
    expect(emptyView.students).toEqual([])
    expect(emptyView.runs).toEqual([])
  })

  it("filters made-up demo scenarios properly when present", async () => {
    vi.resetModules()
    const baseSnapshot = snapshot
    const demoSnapshot = {
      ...baseSnapshot,
      demoScenarios: [
        {
          id: "demo-1",
          team: "Team 01",
          project: "Medtelligent",
          level: "Easy" as const,
          status: "Running",
          context: "Synthetic",
          plannedWeeks: 2,
        },
        {
          id: "demo-2",
          team: "Team 02",
          project: "Trove",
          level: "Hard" as const,
          status: "Planned",
          context: "Synthetic",
          plannedWeeks: 4,
        },
      ],
    }
    vi.doMock("@/data", () => ({
      snapshot: demoSnapshot,
      runsByCode: Object.fromEntries(demoSnapshot.runs.map((r) => [r.code, r])),
      studentsById: Object.fromEntries(demoSnapshot.students.map((s) => [s.id, s])),
    }))

    const mockedFilters = await import("@/domain/filters")
    expect(mockedFilters.filterDemoScenarios(mockedFilters.DEFAULT_FILTERS)).toHaveLength(2)
    expect(
      mockedFilters
        .filterDemoScenarios({ ...mockedFilters.DEFAULT_FILTERS, teams: ["T01"] })
        .map((d) => d.id),
    ).toEqual(["demo-1"])
    expect(
      mockedFilters
        .filterDemoScenarios({ ...mockedFilters.DEFAULT_FILTERS, statuses: ["Planned"] })
        .map((d) => d.id),
    ).toEqual(["demo-2"])
    expect(
      mockedFilters.filterDemoScenarios({ ...mockedFilters.DEFAULT_FILTERS, from: "2026-10-01" }),
    ).toEqual([])

    vi.doUnmock("@/data")
    vi.resetModules()
  })

  it("filterDemoScenarios returns empty on current sample data", () => {
    expect(filterDemoScenarios(DEFAULT_FILTERS)).toEqual([])
  })
})
