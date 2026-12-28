import { DemoBadge } from "@/components/badges/DemoBadge"
import { TonePill } from "@/components/badges/TonePill"
import { InfoTip } from "@/components/data-display/InfoTip"
import { ItemRow } from "@/components/data-display/ItemRow"
import { TeamLink } from "@/components/entities/TeamLink"
import { MotionList } from "@/components/motion/MotionList"
import { Heading } from "@/components/text/Heading"
import { Text } from "@/components/text/Text"
import type { LinkedDemoScenario } from "@/domain/demo"
import { reconcileRelationDetail } from "../lib/pipelineData"

export interface ReconcileListProps {
  scenarios: LinkedDemoScenario[]
}

export function ReconcileList({ scenarios }: ReconcileListProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1">
        <Heading level="sub">Data to reconcile</Heading>
        <InfoTip label="About reconciling">
          DEMO rows matched to live runs by team, scenario and difficulty. They are never merged.
        </InfoTip>
      </div>
      <MotionList
        items={scenarios}
        itemKey={(scenario) => scenario.id}
        className="flex flex-col gap-1"
        render={(scenario) => (
          <ItemRow
            title={
              <span className="flex flex-wrap items-center gap-1.5">
                {scenario.relation === "conflict" ? (
                  <TonePill tone="danger" dot>
                    Conflict
                  </TonePill>
                ) : scenario.relation === "duplicate" ? (
                  <TonePill tone="neutral">Same record</TonePill>
                ) : (
                  <DemoBadge />
                )}
                <Text variant="strong" as="span">
                  {scenario.project} {scenario.level}
                </Text>
                <span>·</span>
                <TeamLink code={scenario.teamCode} />
              </span>
            }
            detail={reconcileRelationDetail(scenario)}
          />
        )}
      />
    </div>
  )
}
