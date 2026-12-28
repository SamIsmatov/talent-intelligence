import type { SeriesBarDatum, SeriesBarDefinition } from "@/components/charts/SeriesBarChart"
import { snapshot, studentsById } from "@/data"
import { experienceOf } from "@/domain/experience"
import { pmAverage } from "@/domain/pm"
import { levelRank } from "@/domain/runs"
import { average, INDEX_WEIGHT_LABEL, nextStep, SKILL_GROUPS } from "@/domain/scoring"
import { RANKED_STUDENTS } from "@/domain/students"
import { formatNumber, formatPercent } from "@/lib/format"
import { SERIES_TONES } from "@/lib/tones"
import type { Student, Tone } from "@/types"

export interface ComparisonCell {
  kind: "text" | "missing" | "nextStep"
  text: string
  title?: string
  tone?: Tone
  best: boolean
}

export interface ComparisonRow {
  key: string
  label: string
  title?: string
  cells: Record<string, ComparisonCell>
}

export const MAX_COMPARED = 4

export function resolveCompareStudents(compareIds: string[] | null): Student[] {
  if (compareIds === null) {
    return RANKED_STUDENTS.slice(0, 3)
  }
  const seen = new Set<string>()
  const resolved: Student[] = []
  for (const id of compareIds) {
    if (seen.has(id)) continue
    const student = studentsById[id]
    if (!student) continue
    seen.add(id)
    resolved.push(student)
    if (resolved.length === MAX_COMPARED) break
  }
  return resolved
}

export function availableCandidates(selectedIds: string[], keepId?: string): Student[] {
  const excluded = new Set(selectedIds.filter((id) => id !== keepId))
  return [...snapshot.students]
    .filter((student) => !excluded.has(student.id))
    .sort((first, second) => first.name.localeCompare(second.name))
}

export function replaceCompareStudent(currentIds: string[], index: number, nextId: string): string[] {
  return currentIds.map((id, slotIndex) => (slotIndex === index ? nextId : id))
}

export function removeCompareStudent(currentIds: string[], index: number): string[] {
  return currentIds.filter((_, slotIndex) => slotIndex !== index)
}

export function addCompareStudent(currentIds: string[], nextId: string): string[] {
  if (currentIds.length >= MAX_COMPARED || currentIds.includes(nextId)) return currentIds
  return [...currentIds, nextId]
}

export function studentAttendanceAverage(student: Student): number | null {
  return average(student.history.map((entry) => entry.attendance))
}

export function buildSkillGroupsChart(students: Student[]): {
  data: SeriesBarDatum[]
  series: SeriesBarDefinition[]
} {
  return {
    series: students.map((student, index) => ({
      key: `student${index}`,
      label: student.name,
      tone: SERIES_TONES[index % SERIES_TONES.length],
    })),
    data: SKILL_GROUPS.map((group) => ({
      label: group,
      values: Object.fromEntries(
        students.map((student, index) => [`student${index}`, student.groups[group]]),
      ),
    })),
  }
}

function bestIdsForValues(
  students: Student[],
  getValue: (student: Student) => number | null,
  round: (value: number) => number = (value) => value,
): Set<string> {
  const entries = students.map((student) => {
    const raw = getValue(student)
    return { id: student.id, value: raw == null ? null : round(raw) }
  })
  const present = entries.filter((entry): entry is { id: string; value: number } => entry.value != null)
  if (present.length === 0) return new Set()
  const max = Math.max(...present.map((entry) => entry.value))
  const min = Math.min(...present.map((entry) => entry.value))
  const hasMissing = present.length < students.length
  if (!hasMissing && max === min) return new Set()
  return new Set(present.filter((entry) => entry.value === max).map((entry) => entry.id))
}

const roundTenth = (value: number) => Math.round(value * 10) / 10
const roundPercent = (value: number) => Math.round(value * 100)

function numericRow(
  students: Student[],
  key: string,
  label: string,
  getValue: (student: Student) => number | null,
  options?: {
    title?: string
    digits?: number
    missingText?: (student: Student) => string
    missingTitle?: (student: Student) => string | undefined
  },
): ComparisonRow {
  const digits = options?.digits ?? 1
  const round = digits === 1 ? roundTenth : Math.round
  const winners = bestIdsForValues(students, getValue, round)
  const cells: Record<string, ComparisonCell> = {}
  for (const student of students) {
    const value = getValue(student)
    cells[student.id] =
      value == null
        ? {
            kind: "missing",
            text: options?.missingText?.(student) ?? "n/a",
            title: options?.missingTitle?.(student),
            best: false,
          }
        : {
            kind: "text",
            text: formatNumber(value, digits),
            best: winners.has(student.id),
          }
  }
  return { key, label, title: options?.title, cells }
}

function buildLevelsRow(students: Student[]): ComparisonRow {
  const winners = bestIdsForValues(students, (s) =>
    s.passedLevels.length > 0 ? s.passedLevels.length : null,
  )
  const cells = Object.fromEntries(
    students.map((student) => {
      const sorted = [...student.passedLevels].sort((a, b) => levelRank(a) - levelRank(b))
      return [
        student.id,
        sorted.length === 0
          ? ({ kind: "missing", text: "n/a", best: false } satisfies ComparisonCell)
          : ({
              kind: "text",
              text: sorted.join(", "),
              best: winners.has(student.id),
            } satisfies ComparisonCell),
      ]
    }),
  )
  return { key: "levelsPassed", label: "Levels passed", cells }
}

function buildCompletedRow(students: Student[]): ComparisonRow {
  const completedCount = (student: Student) => student.history.filter((entry) => entry.completed).length
  const winners = bestIdsForValues(students, completedCount)
  const cells = Object.fromEntries(
    students.map((student) => [
      student.id,
      {
        kind: "text",
        text: String(completedCount(student)),
        best: winners.has(student.id),
      } satisfies ComparisonCell,
    ]),
  )
  return { key: "scenariosCompleted", label: "Scenarios completed", cells }
}

function buildExperienceRow(students: Student[]): ComparisonRow {
  const trackNames = (student: Student) => experienceOf(student).map((item) => item.label)
  const winners = bestIdsForValues(students, (s) => {
    const count = trackNames(s).length
    return count > 0 ? count : null
  })
  const cells = Object.fromEntries(
    students.map((student) => {
      const names = trackNames(student)
      return [
        student.id,
        names.length === 0
          ? ({ kind: "missing", text: "n/a", best: false } satisfies ComparisonCell)
          : ({
              kind: "text",
              text: names.join(", "),
              best: winners.has(student.id),
            } satisfies ComparisonCell),
      ]
    }),
  )
  return { key: "experience", label: "Experience", cells }
}

function buildPercentRow(
  students: Student[],
  key: string,
  label: string,
  getValue: (student: Student) => number | null,
  getTitle?: (student: Student) => string | undefined,
): ComparisonRow {
  const winners = bestIdsForValues(students, getValue, roundPercent)
  const cells: Record<string, ComparisonCell> = {}
  for (const student of students) {
    const value = getValue(student)
    cells[student.id] =
      value == null
        ? { kind: "missing", text: "n/a", best: false }
        : {
            kind: "text",
            text: formatPercent(value),
            title: getTitle?.(student),
            best: winners.has(student.id),
          }
  }
  return { key, label, cells }
}

function buildNextStepRow(students: Student[]): ComparisonRow {
  const cells = Object.fromEntries(
    students.map((student) => {
      const step = nextStep(student)
      return [
        student.id,
        { kind: "nextStep", text: step.label, tone: step.tone, best: false } satisfies ComparisonCell,
      ]
    }),
  )
  return { key: "nextStep", label: "Next step", cells }
}

export function buildComparisonRows(students: Student[]): ComparisonRow[] {
  return [
    numericRow(students, "overall", "Overall", (s) => s.overall, {
      title: `${INDEX_WEIGHT_LABEL.facilitator} facilitator + ${INDEX_WEIGHT_LABEL.index} index`,
    }),
    numericRow(students, "facilitator", "Facilitator", (s) => s.facilitatorScore, {
      title: `Facilitator's individual mark (${INDEX_WEIGHT_LABEL.facilitator} of Overall)`,
      missingText: (s) => (s.overall != null ? "pending" : "n/a"),
      missingTitle: (s) =>
        s.overall != null
          ? "Overall uses the index alone until the facilitator marks this student"
          : undefined,
    }),
    numericRow(students, "index", "Index", (s) => s.index, {
      title: `Automatic KPI index (${INDEX_WEIGHT_LABEL.index} of Overall)`,
    }),
    ...SKILL_GROUPS.map((group) =>
      numericRow(students, group, group, (s) => s.groups[group], {
        title: `${group} (${snapshot.weights[group]}%)`,
      }),
    ),
    buildLevelsRow(students),
    buildCompletedRow(students),
    numericRow(students, "pmScore", "PM score", (s) => pmAverage(s), {
      title: "Mean of P1–P4 criteria across scenarios as PM",
    }),
    buildExperienceRow(students),
    buildPercentRow(students, "attendance", "Attendance (average)", studentAttendanceAverage),
    buildPercentRow(
      students,
      "evidence",
      "Evidence",
      (s) => s.coverage,
      (s) => `${s.evidenceKpiCount} KPI values`,
    ),
    buildNextStepRow(students),
  ]
}
