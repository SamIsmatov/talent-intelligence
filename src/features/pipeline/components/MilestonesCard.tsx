import { DemoBadge } from "@/components/badges/DemoBadge"
import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ItemRow } from "@/components/data-display/ItemRow"
import { MotionList } from "@/components/motion/MotionList"
import type { LinkedDemoScenario } from "@/domain/demo"
import { runTitle } from "@/domain/runs"
import { formatDay, formatNumber } from "@/lib/format"
import type { DemoMilestone, Run } from "@/types"
import { buildMilestoneItems } from "../lib/pipelineData"
import { ReconcileList } from "./ReconcileList"

export interface MilestonesCardProps {
  liveMilestones: Run[]
  demoMilestones: DemoMilestone[]
  reconcileScenarios: LinkedDemoScenario[]
}

export function MilestonesCard({ liveMilestones, demoMilestones, reconcileScenarios }: MilestonesCardProps) {
  const items = buildMilestoneItems(liveMilestones, demoMilestones)

  return (
    <SectionCard title="Upcoming milestones" info="Final facilitator assessment follows each end date" scroll>
      <div className="flex flex-col gap-3">
        {items.length === 0 ? (
          <EmptyState>Nothing upcoming in view.</EmptyState>
        ) : (
          <MotionList
            items={items}
            itemKey={(item) => item.key}
            className="flex flex-col gap-1"
            render={(item) =>
              item.kind === "live" ? (
                <ItemRow
                  title={`${runTitle(item.run.code)} (${item.run.teamCode}) ends`}
                  detail={formatDay(item.run.end)}
                  trailing={<TonePill tone="neutral">{formatNumber(item.run.daysLeft)} days</TonePill>}
                />
              ) : (
                <ItemRow
                  title={
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span>{item.milestone.label}</span>
                      <DemoBadge />
                    </span>
                  }
                  detail={item.milestone.when}
                />
              )
            }
          />
        )}
        {reconcileScenarios.length > 0 && <ReconcileList scenarios={reconcileScenarios} />}
      </div>
    </SectionCard>
  )
}
