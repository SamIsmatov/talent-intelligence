import { DemoBadge } from "@/components/badges/DemoBadge"
import { KpiCard } from "@/components/cards/KpiCard"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { Reveal } from "@/components/motion/Reveal"
import { Text } from "@/components/text/Text"
import type { OverviewTotals } from "../lib/overview"

export interface OverviewKpiRowProps {
  totals: OverviewTotals
  isFiltered: boolean
}

export function OverviewKpiRow({ totals, isFiltered }: OverviewKpiRowProps) {
  const runsNote =
    totals.unverifiedDemoCount > 0 ? (
      <>
        {totals.runningCount} running · {totals.completedCount} done ·{" "}
        <DemoBadge>+{totals.unverifiedDemoCount} DEMO</DemoBadge>
      </>
    ) : (
      `${totals.runningCount} running · ${totals.completedCount} done`
    )

  const averageValue =
    totals.averageScore == null ? (
      <Text variant="body" as="span">
        <NotAvailable>Not assessed</NotAvailable>
      </Text>
    ) : (
      <AnimatedNumber value={totals.averageScore} digits={1} />
    )

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      <Reveal index={0} className="h-full min-w-0">
        <KpiCard
          label="Students"
          value={<AnimatedNumber value={totals.studentCount} />}
          total={isFiltered ? totals.allStudentCount : undefined}
          note={`${totals.activeCount} active`}
        />
      </Reveal>
      <Reveal index={1} className="h-full min-w-0">
        <KpiCard
          label="Teams"
          value={<AnimatedNumber value={totals.teamCount} />}
          total={isFiltered ? totals.allTeamCount : undefined}
        />
      </Reveal>
      <Reveal index={2} className="h-full min-w-0">
        <KpiCard label="Scenario runs" value={<AnimatedNumber value={totals.runCount} />} note={runsNote} />
      </Reveal>
      <Reveal index={3} className="h-full min-w-0">
        <KpiCard label="Average score" value={averageValue} note={`${totals.assessedCount} assessed`} />
      </Reveal>
      <Reveal index={4} className="h-full min-w-0">
        <KpiCard
          label="Proficient"
          value={<AnimatedNumber value={totals.proficientCount} />}
          tone="success"
          note={`${totals.labCompletedCount} finished the lab`}
        />
      </Reveal>
      <Reveal index={5} className="h-full min-w-0">
        <KpiCard
          label="Not yet assessed"
          value={<AnimatedNumber value={totals.unassessedCount} />}
          tone="neutral"
          info="No completed, assessed scenario yet. Not ranked, and not counted as a low score."
        />
      </Reveal>
    </div>
  )
}
