import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { usePageFilters } from "@/store/usePageFilters"
import { MilestonesCard } from "./components/MilestonesCard"
import { PipelineBoard } from "./components/PipelineBoard"
import { PipelineTimelineCard } from "./components/PipelineTimelineCard"
import {
  PIPELINE_NOTES,
  buildLiveMilestones,
  buildTimelineItems,
  filterDemoMilestones,
  formatRunFilterSummary,
  groupDemoScenariosByStatus,
  groupRunsByStatus,
  sortReconcileScenarios,
} from "./lib/pipelineData"

export function PipelinePage() {
  const { filters } = usePageFilters("pipeline")
  const { runs, demoScenarios } = filterView(filters)

  const filterSummary = formatRunFilterSummary(runs.length, snapshot.runs.length, demoScenarios.length)
  const runsByStatus = groupRunsByStatus(runs)
  const demoByStatus = groupDemoScenariosByStatus(demoScenarios)
  const timelineItems = buildTimelineItems(runs)
  const liveMilestones = buildLiveMilestones(runs)
  const demoMilestones = filterDemoMilestones(snapshot.demoMilestones, demoScenarios)
  const reconcileScenarios = sortReconcileScenarios(demoScenarios)

  return (
    <PageLayout
      page="pipeline"
      filterSummary={filterSummary}
      notes={PIPELINE_NOTES}
      className="fit:grid-rows-[minmax(240px,1fr)_minmax(240px,1fr)]"
    >
      <Reveal index={0} className="min-h-0 fit:h-full">
        <PipelineBoard runsByStatus={runsByStatus} demoByStatus={demoByStatus} />
      </Reveal>
      <div className="grid min-h-0 grid-cols-1 gap-4 *:min-h-0 *:min-w-0 fit:h-full fit:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] fit:grid-rows-[minmax(0,1fr)]">
        <Reveal index={1} className="min-h-0 fit:h-full">
          <PipelineTimelineCard items={timelineItems} />
        </Reveal>
        <Reveal index={2} className="min-h-0 fit:h-full">
          <MilestonesCard
            liveMilestones={liveMilestones}
            demoMilestones={demoMilestones}
            reconcileScenarios={reconcileScenarios}
          />
        </Reveal>
      </div>
    </PageLayout>
  )
}
