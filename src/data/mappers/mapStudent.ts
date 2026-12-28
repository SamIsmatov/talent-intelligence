import type { Student, StudentRun } from "@/types"
import type { RawStudent, RawStudentRun } from "../rawTypes"

function mapStudentRun(raw: RawStudentRun): StudentRun {
  return {
    runCode: raw.run,
    role: raw.role,
    status: raw.status,
    memberAtEnd: raw.member_at_end,
    completed: raw.completed,
    assessed: raw.assessed ?? false,
    passed: raw.passed ?? false,
    score: raw.score ?? null,
    index: raw.index,
    attendance: raw.attendance,
    pmScores: raw.pm,
    skills: raw.areas,
    sprints: raw.by_sprint,
  }
}

/** The export gives the current run as a label like "AI AI Maintenance"; the history has its code. */
function currentRunCode(raw: RawStudent): string | null {
  const label = raw.current["Current Run"]
  if (!label) return null
  return raw.history.find((entry) => entry.status === "active" && entry.member_at_end)?.run ?? label
}

export function mapStudent(raw: RawStudent): Student {
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email ?? null,
    github: raw.github ?? null,
    joined: raw.joined ?? null,
    teams: raw.teams,
    currentTeam: raw.current_team,
    history: raw.history.map(mapStudentRun),
    skills: raw.skills,
    groups: raw.groups,
    overall: raw.overall,
    index: raw.index,
    facilitatorScore: raw.facilitator,
    facilitatorMarks: raw.fac_marks ?? {},
    coverage: raw.coverage,
    passedLevels: raw.levels,
    labCompleted: raw.lab_completed,
    readiness: raw.readiness,
    readinessReason: raw.why,
    blockers: raw.blockers,
    evidenceKpiCount: raw.evidence_kpis,
    current: {
      runCode: currentRunCode(raw),
      cardsDone: raw.current["Cards Done"],
      cardsTotal: raw.current["Cards Total"],
      cardsInProgress: raw.current["Cards In Progress"],
      openAlerts: raw.current["Open Alerts"],
      lastActivity: raw.current["Last Activity"],
    },
    work: raw.work ?? {},
  }
}
