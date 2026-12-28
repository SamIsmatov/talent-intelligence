import { DemoBadge } from "@/components/badges/DemoBadge"
import { LevelBadge } from "@/components/badges/LevelBadge"
import { TonePill } from "@/components/badges/TonePill"
import { Text } from "@/components/text/Text"
import { KanbanCard } from "@/components/visuals/KanbanCard"
import type { LinkedDemoScenario } from "@/domain/demo"
import { runStatusLabel } from "@/domain/runs"

export interface DemoKanbanCardProps {
  scenario: LinkedDemoScenario
}

export function DemoKanbanCard({ scenario }: DemoKanbanCardProps) {
  const liveStatus = scenario.liveRun ? runStatusLabel(scenario.liveRun) : "–"

  return (
    <KanbanCard
      variant="demo"
      title={
        <span className="flex flex-wrap items-center gap-1.5">
          <span>
            {scenario.project} · {scenario.teamCode}
          </span>
          <DemoBadge />
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <LevelBadge level={scenario.level} />
        <Text variant="caption" as="span">
          {scenario.plannedWeeks} wk planned
        </Text>
      </div>
      {scenario.relation === "conflict" ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <TonePill tone="danger" dot>
            Conflict
          </TonePill>
          <Text variant="caption" as="span">
            live: {liveStatus}
          </Text>
        </div>
      ) : (
        <Text variant="caption">
          {scenario.relation === "duplicate" ? "same as live record" : "no live record · not counted"}
        </Text>
      )}
    </KanbanCard>
  )
}
