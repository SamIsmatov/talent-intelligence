import type { CategoryBarDatum } from "@/components/charts/CategoryBarChart"
import type { PickerGroup } from "@/components/data-display/MultiPicker"
import type { SkillMatrixColumn } from "@/components/visuals/SkillMatrix"
import { snapshot } from "@/data"
import { ALL_TEAMS, runStatusLabel } from "@/domain/runs"
import { average, categoryScore, teamScores } from "@/domain/scoring"
import { READINESS_ORDER } from "@/domain/students"
import { formatNumber, plural } from "@/lib/format"
import { GROUP_SHORT_LABEL } from "@/lib/tones"
import type { Run, ScoreCategory, Student } from "@/types"

const AREA_SHORT: Record<string, string> = {
  "Technical skills": "Tech",
  "Problem solving": "Solve",
  Communication: "Comm",
  Collaboration: "Collab",
  Ownership: "Own",
  "Adaptability & learning": "Adapt",
  Documentation: "Docs",
  Presentation: "Present",
}

export const TEAMS_DATA_NOTES: string[] = [
  "Team scores average their members' own scores; they do not stand for every member.",
  "A student who moved team appears under each team they worked in.",
  "Delivery consistency uses sprint-goal attainment and story-point predictability of the team's runs.",
  "Matrix: red under 50, light to dark blue from 50 to 100, hatched when not assessed.",
]

export interface TeamCardSummary {
  teamCode: string
  averageScore: number | null
  completedCount: number
  totalRunsCount: number
  goalsMetAverage: number | null
  predictabilityAverage: number | null
  facilitatorAverage: number | null
  kpiIndexAverage: number | null
  attendanceAverage: number | null
  memberCount: number
  evidencedMemberCount: number
  topMember: { student: Student; score: number } | null
}

export interface TeamMatrixStudentRow {
  key: string
  student: Student
  values: (number | null)[]
}

export interface TeamMatrixSection {
  teamCode: string
  title: string
  rows: TeamMatrixStudentRow[]
}

export function getVisibleTeams(
  filteredRuns: Run[],
  selectedTeams: string[],
  focusedTeamCode?: string,
): string[] {
  return ALL_TEAMS.filter(
    (teamCode) =>
      (selectedTeams.length === 0 || selectedTeams.includes(teamCode)) &&
      (!focusedTeamCode || teamCode === focusedTeamCode) &&
      filteredRuns.some((run) => run.teamCode === teamCode),
  )
}

export function getTeamRuns(teamCode: string, filteredRuns: Run[]): Run[] {
  return filteredRuns.filter((run) => run.teamCode === teamCode)
}

export function getTeamMembers(
  teamCode: string,
  filteredRuns: Run[],
  filteredStudents: Student[],
): Student[] {
  const teamRunCodes = new Set(getTeamRuns(teamCode, filteredRuns).map((run) => run.code))
  return filteredStudents.filter(
    (student) =>
      student.teams.includes(teamCode) && student.history.some((entry) => teamRunCodes.has(entry.runCode)),
  )
}

export function memberTeamScore(student: Student, teamCode: string, category: ScoreCategory): number | null {
  const scores = teamScores(student, teamCode)
  return scores ? categoryScore(scores.groups, scores.overall, category) : null
}

export function buildTeamCardSummary(
  teamCode: string,
  filteredRuns: Run[],
  filteredStudents: Student[],
  category: ScoreCategory,
): TeamCardSummary {
  const teamRuns = getTeamRuns(teamCode, filteredRuns)
  const members = getTeamMembers(teamCode, filteredRuns, filteredStudents)
  const scoredMembers = members
    .map((student) => ({ student, score: memberTeamScore(student, teamCode, category) }))
    .filter((entry): entry is { student: Student; score: number } => entry.score != null)
  const topMember =
    [...scoredMembers].sort(
      (first, second) => second.score - first.score || first.student.name.localeCompare(second.student.name),
    )[0] ?? null

  return {
    teamCode,
    averageScore: average(scoredMembers.map((entry) => entry.score)),
    completedCount: teamRuns.filter((run) => runStatusLabel(run) === "Completed").length,
    totalRunsCount: teamRuns.length,
    goalsMetAverage: average(teamRuns.map((run) => run.goalsMet)),
    predictabilityAverage: average(teamRuns.map((run) => run.predictability)),
    facilitatorAverage: average(teamRuns.map((run) => run.facilitatorScore)),
    kpiIndexAverage: average(teamRuns.map((run) => run.kpiIndex)),
    attendanceAverage: average(teamRuns.map((run) => run.attendance)),
    memberCount: members.length,
    evidencedMemberCount: scoredMembers.length,
    topMember,
  }
}

export function buildTeamScoreChartData(
  summaries: TeamCardSummary[],
  hoveredTeam: string | null,
): CategoryBarDatum[] {
  return summaries.map((summary) => {
    const hasScore = summary.averageScore != null
    const dimmed = hoveredTeam != null && hoveredTeam !== summary.teamCode
    return {
      label: hasScore ? summary.teamCode : `${summary.teamCode} (–)`,
      value: summary.averageScore,
      tone: !hasScore || dimmed ? "neutral" : "info",
      tooltip:
        summary.averageScore == null
          ? `n/a · ${plural(summary.evidencedMemberCount, "student")} with evidence`
          : `${formatNumber(summary.averageScore, 1)} · ${plural(summary.evidencedMemberCount, "student")} with evidence`,
    }
  })
}

export function buildMemberScoreChartData(
  teamCode: string,
  filteredRuns: Run[],
  filteredStudents: Student[],
  category: ScoreCategory,
): CategoryBarDatum[] {
  return getTeamMembers(teamCode, filteredRuns, filteredStudents)
    .map((student) => ({ student, score: memberTeamScore(student, teamCode, category) }))
    .sort(
      (first, second) =>
        (second.score ?? -1) - (first.score ?? -1) || first.student.name.localeCompare(second.student.name),
    )
    .map(({ student, score }) => ({
      label: score == null ? `${student.name} (–)` : student.name,
      value: score,
      tone: score == null ? "neutral" : "info",
      tooltip:
        score == null
          ? `${student.name} · n/a (no completed scenario in ${teamCode})`
          : `${student.name} · ${formatNumber(score, 1)} (${category})`,
    }))
}

export function buildTeamReadinessSummary(
  teamCode: string,
  filteredRuns: Run[],
  filteredStudents: Student[],
): string | null {
  const members = getTeamMembers(teamCode, filteredRuns, filteredStudents)
  if (members.length === 0) return null
  const counts = READINESS_ORDER.map((readiness) => ({
    readiness,
    count: members.filter((student) => student.readiness === readiness).length,
  })).filter((entry) => entry.count > 0)
  return counts.map((entry) => `${entry.count} ${entry.readiness}`).join(" · ")
}

export function buildTeamMatrixColumns(category: ScoreCategory): SkillMatrixColumn[] {
  return [
    ...snapshot.skills.map((skill) => ({
      key: skill.area,
      label: AREA_SHORT[skill.area] ?? skill.area,
      title: skill.area,
    })),
    {
      key: "category",
      label: category === "Overall" ? "Overall" : GROUP_SHORT_LABEL[category],
      title: category === "Overall" ? "Overall score" : `${category} score`,
    },
  ]
}

export function buildTeamMatrixSections(
  teamCodes: string[],
  filteredRuns: Run[],
  filteredStudents: Student[],
  category: ScoreCategory,
): TeamMatrixSection[] {
  return teamCodes.map((teamCode) => ({
    teamCode,
    title: `Team ${teamCode}`,
    rows: getTeamMembers(teamCode, filteredRuns, filteredStudents).map((student) => {
      const scores = teamScores(student, teamCode)
      const areaValues = snapshot.skills.map(
        (definition) => scores?.skills.find((skill) => skill.area === definition.area)?.score ?? null,
      )
      return {
        key: `${teamCode}-${student.id}`,
        student,
        values: [...areaValues, scores ? categoryScore(scores.groups, scores.overall, category) : null],
      }
    }),
  }))
}

const teamKey = (teamCode: string) => `team:${teamCode}`
const studentKey = (student: Student) => `student:${student.id}`

/** What can be picked in the matrix: whole teams, or single students. */
export function teamMatrixOptions(sections: TeamMatrixSection[]): PickerGroup[] {
  const shown = sections.filter((section) => section.rows.length > 0)
  const students = new Map<string, { student: Student; teams: string[] }>()
  for (const section of shown) {
    for (const { student } of section.rows) {
      const teams = students.get(student.id)?.teams ?? []
      students.set(student.id, { student, teams: [...teams, section.teamCode] })
    }
  }

  return [
    {
      value: "Teams",
      items: shown.map((section) => ({
        value: teamKey(section.teamCode),
        label: section.title,
        hint: plural(section.rows.length, "student"),
      })),
    },
    {
      value: "Students",
      items: [...students.values()]
        .sort((first, second) => first.student.name.localeCompare(second.student.name))
        .map(({ student, teams }) => ({
          value: studentKey(student),
          label: student.name,
          hint: teams.join(", "),
        })),
    },
  ]
}

/** A picked team shows all its students, a picked student shows in every team they were in. */
export function pickFromTeamMatrix(sections: TeamMatrixSection[], picked: string[]): TeamMatrixSection[] {
  if (picked.length === 0) return sections
  return sections
    .map((section) =>
      picked.includes(teamKey(section.teamCode))
        ? section
        : { ...section, rows: section.rows.filter((row) => picked.includes(studentKey(row.student))) },
    )
    .filter((section) => section.rows.length > 0)
}
