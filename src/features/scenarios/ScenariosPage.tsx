import { useState } from "react"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { PageLayout } from "@/components/layout/PageLayout"
import { Reveal } from "@/components/motion/Reveal"
import { SwapView } from "@/components/motion/SwapView"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { usePageFilters } from "@/store/usePageFilters"
import { useViewStore } from "@/store/useViewStore"
import { DemoScenarioDetailCard } from "./components/DemoScenarioDetailCard"
import { ScenarioComparisonCard } from "./components/ScenarioComparisonCard"
import { ScenarioDetailCard } from "./components/ScenarioDetailCard"
import { ScenarioListCard } from "./components/ScenarioListCard"
import {
  buildScenarioItems,
  formatRunFilterSummary,
  SCENARIO_DATA_NOTES,
  sortScenarioRuns,
} from "./lib/scenarioData"

export function ScenariosPage() {
  const { filters } = usePageFilters("scenarios")
  const scenarioKey = useViewStore((state) => state.scenarioKey)
  const setView = useViewStore((state) => state.set)
  const [direction, setDirection] = useState<1 | -1 | 0>(0)

  const { students, runs, demoScenarios } = filterView(filters)
  const sortedRuns = sortScenarioRuns(runs)
  const items = buildScenarioItems(sortedRuns, demoScenarios)
  const selectedItem = items.find((item) => item.key === scenarioKey) ?? items[0] ?? null
  const filterSummary = formatRunFilterSummary(runs.length, snapshot.runs.length, demoScenarios.length)

  function handleSelect(key: string) {
    const currentIndex = items.findIndex((item) => item.key === selectedItem?.key)
    const nextIndex = items.findIndex((item) => item.key === key)
    setDirection(nextIndex >= currentIndex ? 1 : -1)
    setView({ scenarioKey: key })
  }

  return (
    <PageLayout
      page="scenarios"
      filterSummary={filterSummary}
      notes={SCENARIO_DATA_NOTES}
      className="fit:grid-cols-[380px_minmax(0,1fr)] fit:grid-rows-[minmax(30rem,88%)_max-content]"
    >
      <Reveal index={0} className="min-h-0 fit:h-full">
        <ScenarioListCard items={items} selectedKey={selectedItem?.key ?? null} onSelect={handleSelect} />
      </Reveal>
      <Reveal index={1} className="min-h-0 fit:h-full">
        <SwapView viewKey={selectedItem?.key ?? "empty"} direction={direction}>
          {selectedItem == null ? (
            <SectionCard>
              <EmptyState>No scenario matches the filters.</EmptyState>
            </SectionCard>
          ) : selectedItem.kind === "run" ? (
            <ScenarioDetailCard run={selectedItem.run} students={students} />
          ) : (
            <DemoScenarioDetailCard scenario={selectedItem.scenario} />
          )}
        </SwapView>
      </Reveal>
      <Reveal index={2} className="fit:col-span-2">
        <ScenarioComparisonCard runs={sortedRuns} />
      </Reveal>
    </PageLayout>
  )
}
