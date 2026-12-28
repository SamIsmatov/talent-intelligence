import { DemoBadge } from "@/components/badges/DemoBadge"
import { LevelBadge } from "@/components/badges/LevelBadge"
import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { FactGrid } from "@/components/data-display/FactGrid"
import { TeamLink } from "@/components/entities/TeamLink"
import { Text } from "@/components/text/Text"
import type { LinkedDemoScenario } from "@/domain/demo"
import { runStatusLabel } from "@/domain/runs"
import { buildDemoFacts } from "../lib/scenarioData"

export interface DemoScenarioDetailCardProps {
  scenario: LinkedDemoScenario
}

export function DemoScenarioDetailCard({ scenario }: DemoScenarioDetailCardProps) {
  const facts = buildDemoFacts(scenario)

  const title = (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span>{scenario.project}</span>
      <DemoBadge />
    </span>
  )

  const description = (
    <>
      {scenario.team} (<TeamLink code={scenario.teamCode} />) · dates not supplied
    </>
  )

  const action = (
    <div className="flex flex-col items-end gap-1 text-right">
      <LevelBadge level={scenario.level} />
      <Text variant="caption" as="div">
        {scenario.status}
      </Text>
    </div>
  )

  return (
    <SectionCard
      variant="demo"
      title={title}
      description={description}
      action={action}
      scroll
      resetKey={scenario.id}
    >
      <div className="flex flex-col gap-3">
        {scenario.context && <Text variant="muted">{scenario.context}</Text>}
        <FactGrid facts={facts} />
        <Text variant="muted">
          {scenario.relation === "conflict" ? (
            <>
              <TonePill tone="danger" dot>
                Conflict
              </TonePill>{" "}
              Live data says {scenario.liveRun ? runStatusLabel(scenario.liveRun) : "unknown"} for this
              scenario; this DEMO row says {scenario.status}. Not counted; to reconcile.{" "}
            </>
          ) : scenario.relation === "duplicate" ? (
            "Same as the live record, counted once. "
          ) : (
            "No live record, not counted. "
          )}
        </Text>
      </div>
    </SectionCard>
  )
}
