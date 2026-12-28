import { runsByCode, snapshot } from "@/data"
import type { KpiCode, Readiness, Role, SkillScore, Student, StudentRun, Tone } from "@/types"

export const READINESS_ORDER: Readiness[] = [
  "Proficient",
  "Near Proficient",
  "In Development",
  "Insufficient Evidence",
]

const ROLE_LABELS: Record<Role, string> = {
  engineer: "Engineer",
  pm_technical: "Technical PM",
  pm_non_technical: "Non-technical PM",
}

export function hasEvidence(student: Student): boolean {
  return student.readiness !== "Insufficient Evidence"
}

function compareByReadinessAndOverall(first: Student, second: Student): number {
  return (
    READINESS_ORDER.indexOf(first.readiness) - READINESS_ORDER.indexOf(second.readiness) ||
    (second.overall ?? -1) - (first.overall ?? -1)
  )
}

export const RANKED_STUDENTS: Student[] = snapshot.students
  .filter(hasEvidence)
  .sort(compareByReadinessAndOverall)

export function rankOf(student: Student): number | null {
  const index = RANKED_STUDENTS.findIndex((candidate) => candidate.id === student.id)
  return index === -1 ? null : index + 1
}

export function sortStudents(students: Student[]): Student[] {
  return [...students].sort(
    (first, second) => compareByReadinessAndOverall(first, second) || first.name.localeCompare(second.name),
  )
}

export function isActive(student: Student): boolean {
  return student.history.some((entry) => runsByCode[entry.runCode]?.status === "active" && entry.memberAtEnd)
}

function runStartTime(runCode: string): number {
  const run = runsByCode[runCode]
  return run ? Date.parse(run.start) : 0
}

export function historyNewestFirst(student: Student): StudentRun[] {
  return [...student.history].sort(
    (first, second) => runStartTime(second.runCode) - runStartTime(first.runCode),
  )
}

function findKpiInSkills(skills: SkillScore[], code: KpiCode): number | null {
  for (const skill of skills) {
    const value = Object.hasOwn(skill.evidence, code) ? skill.evidence[code] : undefined
    if (value !== undefined) {
      return value
    }
  }
  return null
}

export function kpiScore(student: Student, code: KpiCode): number | null {
  return findKpiInSkills(student.skills, code)
}

export function runKpiScore(run: StudentRun, code: KpiCode): number | null {
  return findKpiInSkills(run.skills, code)
}

export function roleLabel(role: Role): string {
  return ROLE_LABELS[role]
}

export function participation(run: StudentRun): { label: string; tone: Tone } {
  if (run.completed) {
    return { label: "Completed", tone: "success" }
  }
  if (!run.memberAtEnd) {
    return { label: "Left before end", tone: "neutral" }
  }
  if (run.status === "active") {
    return { label: "In progress", tone: "info" }
  }
  if (run.status === "on_hold") {
    return { label: "On hold", tone: "warning" }
  }
  return { label: "Left before end", tone: "neutral" }
}
