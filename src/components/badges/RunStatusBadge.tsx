import { runStatusLabel } from "@/domain/runs"
import { RUN_STATUS_TONE } from "@/lib/tones"
import type { Run } from "@/types"
import { TonePill } from "./TonePill"

export interface RunStatusBadgeProps {
  run: Run
}

export function RunStatusBadge({ run }: RunStatusBadgeProps) {
  const label = runStatusLabel(run)

  return (
    <TonePill tone={RUN_STATUS_TONE[label]} dot>
      {label}
    </TonePill>
  )
}
