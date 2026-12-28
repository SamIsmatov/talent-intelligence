import type { ReactNode } from "react"
import { DemoBadge } from "@/components/badges/DemoBadge"
import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { Text } from "@/components/text/Text"
import { snapshot } from "@/data"
import { formatDay } from "@/lib/format"
import { usePageFilters } from "@/store/usePageFilters"
import { NeedsActionCard } from "./components/NeedsActionCard"
import { OverviewKpiRow } from "./components/OverviewKpiRow"
import { PathToReadyCard } from "./components/PathToReadyCard"
import { ReadinessCard } from "./components/ReadinessCard"
import { ReadinessGapsCard } from "./components/ReadinessGapsCard"
import { RunningScenariosCard } from "./components/RunningScenariosCard"
import { RunsByProjectCard } from "./components/RunsByProjectCard"
import { ScoreBandsCard } from "./components/ScoreBandsCard"
import { SkillGroupsCard } from "./components/SkillGroupsCard"
import { StudentsByTeamCard } from "./components/StudentsByTeamCard"
import { OVERVIEW_STATIC_NOTES, overviewPageData } from "./lib/overview"

const OVERVIEW_NOTES: ReactNode[] = [
  <>
    Snapshot of{" "}
    <Text as="span" variant="strong">
      {snapshot.source}
    </Text>{" "}
    taken {snapshot.generatedAt} UTC. KPI scores last computed {formatDay(snapshot.kpiComputedAt)}.
  </>,
  ...OVERVIEW_STATIC_NOTES,
  <>
    <DemoBadge /> rows (the brief&apos;s Team 01 history) are counted only when they match a live record.
  </>,
]

export function OverviewPage() {
  const { filters, isFiltered } = usePageFilters("overview")
  const data = overviewPageData(filters, isFiltered)
  const { totals, topIssues } = data

  return (
    <PageLayout
      page="overview"
      filterSummary={`${totals.studentCount} of ${totals.allStudentCount} students`}
      notes={OVERVIEW_NOTES}
    >
      <OverviewKpiRow totals={totals} isFiltered={isFiltered} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5 *:min-w-0">
        <Reveal index={6} className="h-full min-w-0 md:col-span-3">
          <PathToReadyCard students={totals.students} />
        </Reveal>
        <Reveal index={7} className="h-full min-w-0 md:col-span-2">
          <NeedsActionCard totalCount={topIssues.totalCount} issues={topIssues.topIssues} />
        </Reveal>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 *:min-w-0">
        <Reveal index={8} className="h-full min-w-0">
          <ReadinessCard data={data.readiness} />
        </Reveal>
        <Reveal index={9} className="h-full min-w-0">
          <ScoreBandsCard data={data.scoreBands} />
        </Reveal>
        <Reveal index={10} className="h-full min-w-0 md:col-span-2 xl:col-span-1">
          <SkillGroupsCard data={data.skillGroups} />
        </Reveal>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 *:min-w-0">
        <Reveal index={11} className="h-full min-w-0">
          <ReadinessGapsCard data={data.readinessGaps} />
        </Reveal>
        <Reveal index={12} className="h-full min-w-0">
          <RunningScenariosCard rows={data.runningScenarios} />
        </Reveal>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 *:min-w-0">
        <Reveal index={13} className="h-full min-w-0">
          <StudentsByTeamCard data={data.studentsByTeam} />
        </Reveal>
        <Reveal index={14} className="h-full min-w-0">
          <RunsByProjectCard chart={data.runsByProject} unverifiedDemoCount={totals.unverifiedDemoCount} />
        </Reveal>
      </div>
    </PageLayout>
  )
}
