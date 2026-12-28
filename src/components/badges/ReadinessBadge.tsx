import { READINESS_TONE } from "@/lib/tones"
import type { Readiness } from "@/types"
import { TonePill } from "./TonePill"

export interface ReadinessBadgeProps {
  readiness: Readiness
  /** what is missing, shown on hover */
  reason?: string
}

export function ReadinessBadge({ readiness, reason }: ReadinessBadgeProps) {
  return (
    <TonePill tone={READINESS_TONE[readiness]} dot title={reason}>
      {readiness}
    </TonePill>
  )
}
