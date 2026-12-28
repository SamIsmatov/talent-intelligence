import { SectionCard } from "@/components/cards/SectionCard"
import { SeriesBarChart } from "@/components/charts/SeriesBarChart"
import type { Run } from "@/types"
import { buildComparisonChartData, COMPARISON_SERIES } from "../lib/scenarioData"

export interface ScenarioComparisonCardProps {
  runs: Run[]
}

export function ScenarioComparisonCard({ runs }: ScenarioComparisonCardProps) {
  const chartData = buildComparisonChartData(runs)

  return (
    <SectionCard title="Scenario comparison" info="Average KPI index and facilitator score">
      <SeriesBarChart
        data={chartData}
        series={COMPARISON_SERIES}
        label="Scenario comparison"
        max={100}
        hideCategories
        height="lg"
      />
    </SectionCard>
  )
}
