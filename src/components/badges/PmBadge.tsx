import { pmRuns, pmSummary } from "@/domain/pm"
import type { Student } from "@/types"
import { TonePill } from "./TonePill"

export interface PmBadgeProps {
  student: Student
}

export function PmBadge({ student }: PmBadgeProps) {
  if (!pmRuns(student).length) return null

  return (
    <TonePill tone="purple" title={pmSummary(student)}>
      PM
    </TonePill>
  )
}
