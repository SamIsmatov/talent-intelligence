import { DemoBadge } from "@/components/badges/DemoBadge"
import { LevelBadge } from "@/components/badges/LevelBadge"
import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { SelectableRow } from "@/components/data-display/SelectableRow"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { MotionList } from "@/components/motion/MotionList"
import { runStatusLabel } from "@/domain/runs"
import type { ScenarioItem } from "../lib/scenarioData"

export interface ScenarioListCardProps {
  items: ScenarioItem[]
  selectedKey: string | null
  onSelect: (key: string) => void
}

export function ScenarioListCard({ items, selectedKey, onSelect }: ScenarioListCardProps) {
  return (
    <SectionCard
      title={
        <>
          Scenarios (<AnimatedNumber value={items.length} />)
        </>
      }
      info="The number on the right is the facilitator score."
      scroll
    >
      {items.length === 0 ? (
        <EmptyState>No scenario matches the filters.</EmptyState>
      ) : (
        <MotionList
          items={items}
          itemKey={(item) => item.key}
          className="flex flex-col gap-1"
          render={(item) => {
            if (item.kind === "run") {
              const { run } = item
              return (
                <SelectableRow
                  selected={item.key === selectedKey}
                  onSelect={() => onSelect(item.key)}
                  title={
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <span>{run.project}</span>
                      <LevelBadge level={run.level} />
                    </span>
                  }
                  detail={`${run.teamCode} · ${runStatusLabel(run)}`}
                  trailing={
                    run.facilitatorScore == null ? (
                      <NotAvailable>–</NotAvailable>
                    ) : (
                      <ScoreBadge value={run.facilitatorScore} digits={1} />
                    )
                  }
                />
              )
            }

            const { scenario } = item
            return (
              <SelectableRow
                selected={item.key === selectedKey}
                onSelect={() => onSelect(item.key)}
                title={
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span>{scenario.project}</span>
                    <LevelBadge level={scenario.level} />
                    <DemoBadge />
                  </span>
                }
                detail={`${scenario.teamCode} · ${scenario.status}`}
                trailing={<NotAvailable>–</NotAvailable>}
              />
            )
          }}
        />
      )}
    </SectionCard>
  )
}
