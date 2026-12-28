import { categoryScore } from "@/domain/scoring"
import { hasEvidence, READINESS_ORDER } from "@/domain/students"
import type { TableSort } from "@/store/tableSort"
import type { Assessment, Readiness, ScoreCategory, ScoreRange, Student } from "@/types"

export interface CoverageRow {
  label: string
  count: number
  total: number
  value: number
}

export interface RankedTalentRow {
  student: Student
  rank: number
}

export function filterEvidenceStudents(students: Student[]): Student[] {
  return students.filter(hasEvidence)
}

export function sortRankedTalent(students: Student[], category: ScoreCategory): Student[] {
  return [...students].sort(
    (first, second) =>
      READINESS_ORDER.indexOf(first.readiness) - READINESS_ORDER.indexOf(second.readiness) ||
      (categoryScore(second.groups, second.overall, category) ?? -1) -
        (categoryScore(first.groups, first.overall, category) ?? -1),
  )
}

export function buildRankedTalentRows(students: Student[], category: ScoreCategory): RankedTalentRow[] {
  return sortRankedTalent(students, category).map((student, index) => ({
    student,
    rank: index + 1,
  }))
}

function describeActiveSort(sort: TableSort, category: ScoreCategory): string {
  if (!sort || (sort.key === "rank" && sort.direction === "asc")) {
    return `By readiness class, then ${category} score`
  }
  switch (sort.key) {
    case "rank":
      return "By default rank, lowest first"
    case "student":
      return `By student, ${sort.direction === "asc" ? "A–Z" : "Z–A"}`
    case "team":
      return `By team, ${sort.direction === "asc" ? "A–Z" : "Z–A"}`
    case "readiness":
      return `By readiness, ${sort.direction === "asc" ? "highest class first" : "lowest class first"}`
    case "overall":
      return `By overall score, ${sort.direction === "desc" ? "highest first" : "lowest first"}`
    case "facilitator":
      return `By facilitator mark, ${sort.direction === "desc" ? "highest first" : "lowest first"}`
    case "evidence":
      return `By evidence coverage, ${sort.direction === "desc" ? "highest first" : "lowest first"}`
    default:
      return `By ${sort.key}, ${sort.direction === "desc" ? "highest first" : "lowest first"}`
  }
}

export function describeTalentSort(sort: TableSort, category: ScoreCategory, score: ScoreRange): string {
  const [min, max] = score
  const scoreSuffix =
    min === 0 && max === 100 ? "" : max === 100 ? `, ${category} ${min}+` : `, ${category} ${min}–${max}`
  return `${describeActiveSort(sort, category)}${scoreSuffix} · insufficient evidence is never ranked`
}

export function toggleCompareStudent(compareIds: string[] | null, studentId: string): string[] | null {
  const current = compareIds ?? []
  if (current.includes(studentId)) {
    const next = current.filter((id) => id !== studentId)
    return next.length > 0 ? next : null
  }
  if (current.length >= 4) {
    return current
  }
  return [...current, studentId]
}

export function talentFilterSummary(rankedCount: number, totalWithEvidenceCount: number): string {
  return `${rankedCount} of ${totalWithEvidenceCount} students ranked`
}

export function readinessCounts(students: Student[]): Record<Readiness, number> {
  const counts: Record<Readiness, number> = {
    Proficient: 0,
    "Near Proficient": 0,
    "In Development": 0,
    "Insufficient Evidence": 0,
  }
  for (const student of students) {
    counts[student.readiness] += 1
  }
  return counts
}

export function buildEvidenceCoverage(students: Student[], assessments: Assessment[]): CoverageRow[] {
  const assessedRuns = new Set(assessments.map((assessment) => assessment.runCode))
  const total = students.length
  const rows: [string, number][] = [
    [
      "Completed a scenario",
      students.filter((student) => student.history.some((entry) => entry.completed)).length,
    ],
    [
      "Team assessed",
      students.filter((student) =>
        student.history.some((entry) => entry.completed && assessedRuns.has(entry.runCode)),
      ).length,
    ],
    ["Full skill coverage", students.filter((student) => student.coverage >= 1).length],
    ["Mentor evaluation", 0],
    ["Individual facilitator mark", students.filter((student) => student.facilitatorScore != null).length],
  ]

  return rows.map(([label, count]) => ({
    label,
    count,
    total,
    value: total > 0 ? (count / total) * 100 : 0,
  }))
}
