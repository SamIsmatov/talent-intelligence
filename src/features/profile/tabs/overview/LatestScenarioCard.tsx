import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { FactGrid } from "@/components/data-display/FactGrid"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { TeamLink } from "@/components/entities/TeamLink"
import { runsByCode } from "@/data"
import { LEVEL_LABEL } from "@/domain/runs"
import { historyNewestFirst, participation, roleLabel } from "@/domain/students"
import { formatDay, formatNumber } from "@/lib/format"
import type { Student } from "@/types"

export interface LatestScenarioCardProps {
  student: Student
}

export function LatestScenarioCard({ student }: LatestScenarioCardProps) {
  const latest = historyNewestFirst(student)[0]
  const run = latest ? runsByCode[latest.runCode] : undefined

  if (!latest || !run) {
    return (
      <SectionCard title="Latest scenario">
        <EmptyState>No scenario started yet.</EmptyState>
      </SectionCard>
    )
  }

  const status = participation(latest)

  return (
    <SectionCard title="Latest scenario" description={`${formatDay(run.start)} – ${formatDay(run.end)}`}>
      <FactGrid
        columns={4}
        facts={[
          { label: LEVEL_LABEL[run.level], value: run.project },
          {
            label: "team and role",
            value: (
              <>
                <TeamLink code={run.teamCode} /> · {roleLabel(latest.role)}
              </>
            ),
          },
          {
            label: "status",
            value: (
              <TonePill tone={status.tone} dot>
                {status.label}
              </TonePill>
            ),
          },
          {
            label: "own KPI index",
            value: latest.index == null ? <NotAvailable /> : formatNumber(latest.index),
          },
        ]}
      />
    </SectionCard>
  )
}
