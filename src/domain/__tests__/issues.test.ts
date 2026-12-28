import { describe, expect, it, vi } from "vitest"
import { snapshot } from "@/data"
import { DEFAULT_FILTERS } from "@/domain/filters"
import { OPEN_BLOCKER_COUNT, findIssues } from "@/domain/issues"
import type { Filters, IssueType } from "@/types"

const startsWithVerb = (text: string) => /^[A-Z][a-z]+(?:\s|$)/.test(text)

describe("issues", () => {
  it("detects real grouped problems without repeating team alerts or creating per-student run issues", () => {
    const issues = findIssues(DEFAULT_FILTERS)
    expect(issues.length).toBeGreaterThan(0)
    expect(OPEN_BLOCKER_COUNT).toBe(1)

    const assessmentMissing = issues.filter((issue) => issue.type === "Assessment missing")
    expect(assessmentMissing).toHaveLength(1)
    expect(assessmentMissing[0].severity).toBe("Blocker")
    expect(assessmentMissing[0].owner).toBe("Facilitator")
    expect(assessmentMissing[0].runCode).toBe("SAMPLE-NOR-MEDIUM-T04")
    expect(assessmentMissing[0].students).toHaveLength(6)

    const unassigned = issues.filter((issue) => issue.type === "Unassigned tickets")
    expect(unassigned.map((issue) => issue.runCode).sort()).toEqual([
      "SAMPLE-AI -AI-T03",
      "SAMPLE-KEN-MEDIUM-T07",
    ])

    const behind = issues.filter((issue) => issue.type === "Behind schedule")
    expect(behind.map((issue) => issue.runCode)).toEqual(["SAMPLE-MED-HARD-T04"])
    expect(behind[0].owner).toBe("Project manager")

    const onHold = issues.filter((issue) => issue.type === "On hold")
    expect(onHold.map((issue) => issue.runCode)).toEqual(["SAMPLE-PHA-HARD-T05"])

    const markPending = issues.filter((issue) => issue.type === "Mark pending")
    expect(markPending).toHaveLength(11)
    expect(markPending.every((issue) => issue.students.length > 0 && issue.runCode != null)).toBe(true)

    const retakes = issues.filter((issue) => issue.type === "Retake needed")
    expect(retakes.map((issue) => issue.students[0].id).sort()).toEqual(["s14", "s25", "s7"])

    const lowScore = issues.filter((issue) => issue.type === "Low score")
    expect(lowScore.map((issue) => issue.students[0].id).sort()).toEqual(["s33", "s38"])

    const dataSources = issues.filter((issue) => issue.type === "Data source")
    expect(dataSources).toHaveLength(1)
    expect(dataSources[0].severity).toBe("Warning")
    expect(dataSources[0].owner).toBe("Data team")

    for (const issue of issues) {
      expect(startsWithVerb(issue.action), `action should start with a verb: "${issue.action}"`).toBe(true)
    }
  })

  it("sorts by severity, then number of students descending, then title", () => {
    const issues = findIssues(DEFAULT_FILTERS)
    const rank = { Blocker: 0, Warning: 1, Info: 2 } as const
    for (let i = 1; i < issues.length; i++) {
      const prev = issues[i - 1]
      const curr = issues[i]
      if (rank[prev.severity] !== rank[curr.severity]) {
        expect(rank[prev.severity]).toBeLessThan(rank[curr.severity])
      } else if (prev.students.length !== curr.students.length) {
        expect(prev.students.length).toBeGreaterThanOrEqual(curr.students.length)
      } else {
        expect(prev.title.localeCompare(curr.title)).toBeLessThanOrEqual(0)
      }
    }
  })

  it("applies every Issues page filter key and ignores student-only filters", () => {
    const all = findIssues(DEFAULT_FILTERS)
    const filterCases: Partial<Filters>[] = [
      { search: "Meetings" },
      { search: "Aziz Hamidov" },
      { severities: ["Blocker"] },
      { issueTypes: ["Behind schedule"] },
      { owners: ["Project manager"] },
      { teams: ["T04"] },
      { projects: ["Pharmavite"] },
      { levels: ["Hard"] },
      { statuses: ["On Hold"] },
    ]
    for (const patch of filterCases) {
      const filtered = findIssues({ ...DEFAULT_FILTERS, ...patch })
      expect(filtered.length).toBeGreaterThan(0)
      expect(filtered.length).toBeLessThan(all.length)
    }

    // Student filters do not apply to findIssues
    expect(findIssues({ ...DEFAULT_FILTERS, readiness: ["Proficient"], activity: "Active" })).toEqual(all)
  })

  it("creates Blocker data source, Data conflict, Team too large, and avoids Low score when Retake applies", async () => {
    vi.resetModules()
    const baseRun = snapshot.runs[0]
    const extraStudents = snapshot.students.slice(0, 7)
    const syntheticSnapshot = {
      ...snapshot,
      runs: [
        {
          ...baseRun,
          code: "OVER-TEAM",
          status: "active" as const,
          studentCount: 7,
          unassignedTicketCount: 0,
        },
        ...snapshot.runs.slice(1),
      ],
      students: snapshot.students.map((student, index) => {
        if (index < 7) {
          return {
            ...student,
            history: [
              ...student.history,
              { ...student.history[0], runCode: "OVER-TEAM", status: "active" as const },
            ],
          }
        }
        if (student.id === "s7") {
          return { ...student, overall: 42 }
        }
        return student
      }),
      sources: [
        {
          name: "Broken feed",
          status: "failed",
          loadedAt: "2026-12-27T06:00:00",
          rowCount: null,
          detail: "Connection timed out",
        },
      ],
      demoScenarios: [
        {
          id: "demo-conflict",
          team: "T04",
          project: "Medtelligent",
          level: "Hard" as const,
          status: "Completed",
          context: "Mismatch test",
          plannedWeeks: 4,
        },
      ],
    }

    vi.doMock("@/data", () => ({
      snapshot: syntheticSnapshot,
      runsByCode: Object.fromEntries(syntheticSnapshot.runs.map((r) => [r.code, r])),
      studentsById: Object.fromEntries(
        extraStudents.length ? syntheticSnapshot.students.map((s) => [s.id, s]) : [],
      ),
    }))

    const mockedIssues = await import("@/domain/issues")
    const mockedFilters = await import("@/domain/filters")
    const list = mockedIssues.findIssues(mockedFilters.DEFAULT_FILTERS)

    const byType = (type: IssueType) => list.filter((issue) => issue.type === type)
    expect(byType("Data source")[0]).toMatchObject({ severity: "Blocker", owner: "Data team" })
    expect(byType("Data conflict")).toHaveLength(1)
    expect(byType("Data conflict")[0]).toMatchObject({
      severity: "Warning",
      owner: "Data team",
      teamCode: "T04",
    })
    expect(byType("Team too large")).toHaveLength(1)
    expect(byType("Team too large")[0]).toMatchObject({
      severity: "Warning",
      owner: "Facilitator",
      runCode: "OVER-TEAM",
    })
    expect(mockedIssues.OPEN_BLOCKER_COUNT).toBe(2)

    // s7 has nextStepKind "Retake" and overall 42 => only Retake needed, not Low score
    expect(byType("Low score").map((i) => i.students[0].id)).not.toContain("s7")

    vi.doUnmock("@/data")
    vi.resetModules()
  })
})
