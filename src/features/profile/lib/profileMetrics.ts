import { experienceOf } from "@/domain/experience"
import { readinessRules, type ReadinessRule } from "@/domain/readiness"
import { REQUIRED_LEVELS } from "@/domain/runs"
import { levelProgress, nextStep } from "@/domain/scoring"
import { historyNewestFirst, isActive, roleLabel } from "@/domain/students"
import { SNAPSHOT_TIME } from "@/domain/time"
import { formatAge, formatNumber } from "@/lib/format"
import type { Student, Tone } from "@/types"

export function skillBarTone(score: number | null): Tone {
  return score != null && score < 50 ? "danger" : "info"
}

export interface IdentityDetails {
  active: boolean
  statusText: string
  /** strongest track, or the latest role when there is no track yet */
  expertise: string | null
}

export function getIdentityDetails(student: Student): IdentityDetails {
  const active = isActive(student)
  const lastSeen = formatAge(student.current.lastActivity, SNAPSHOT_TIME)
  const latestRun = historyNewestFirst(student)[0]

  return {
    active,
    statusText: `${active ? "Active" : "Not active"}${lastSeen ? ` · last seen ${lastSeen}` : ""}`,
    expertise: experienceOf(student)[0]?.label ?? (latestRun ? roleLabel(latestRun.role) : null),
  }
}

export interface ReadinessTargetRow {
  key: ReadinessRule["key"]
  label: string
  value: number | null
  target: number
  max: number
  display: string
  met: boolean
}

export function getReadinessTargets(student: Student): ReadinessTargetRow[] {
  return readinessRules(student).map((rule) => {
    if (rule.key === "levels") {
      return {
        key: rule.key,
        label: rule.label,
        value: rule.value,
        target: rule.target,
        max: rule.target,
        display: `${rule.value ?? 0} of ${rule.target}`,
        met: rule.met,
      }
    }
    if (rule.key === "blockers") {
      return {
        key: rule.key,
        label: rule.label,
        value: rule.met ? 1 : 0,
        target: 1,
        max: 1,
        display: rule.met ? "None" : (rule.gap ?? `${student.blockers.length} open`),
        met: rule.met,
      }
    }
    return {
      key: rule.key,
      label: rule.label,
      value: rule.value,
      target: rule.target,
      max: 100,
      display: rule.value == null ? `n/a of ${rule.target}` : `${rule.display} of ${rule.target}`,
      met: rule.met,
    }
  })
}

export interface SummaryDetails {
  active: boolean
  completedCount: number
  passedRequiredCount: number
  totalRequiredCount: number
  overallDetail: string | null
  step: ReturnType<typeof nextStep>
  steps: ReturnType<typeof levelProgress>
}

export function getSummaryDetails(student: Student): SummaryDetails {
  const completedCount = student.history.filter((entry) => entry.completed).length
  const passedRequiredCount = REQUIRED_LEVELS.filter((level) => student.passedLevels.includes(level)).length
  const overallDetail =
    student.overall == null
      ? null
      : student.facilitatorScore == null
        ? "facilitator mark pending"
        : `facilitator ${formatNumber(student.facilitatorScore)} · index ${formatNumber(student.index)}`

  return {
    active: isActive(student),
    completedCount,
    passedRequiredCount,
    totalRequiredCount: REQUIRED_LEVELS.length,
    overallDetail,
    step: nextStep(student),
    steps: levelProgress(student),
  }
}
