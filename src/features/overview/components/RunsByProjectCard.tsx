import { SectionCard } from "@/components/cards/SectionCard"
import { SeriesBarChart } from "@/components/charts/SeriesBarChart"
import type { RunsByProjectChartData } from "../lib/overview"

export interface RunsByProjectCardProps {
  chart: RunsByProjectChartData
  unverifiedDemoCount: number
}

export function RunsByProjectCard({ chart, unverifiedDemoCount }: RunsByProjectCardProps) {
  const info = [
    chart.series.length === 1 ? chart.series[0].label : "By scenario status",
    unverifiedDemoCount > 0 ? "DEMO not counted" : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <SectionCard title="Scenario runs by project" info={info} fill>
      <SeriesBarChart
        data={chart.data}
        series={chart.series}
        label="Scenario runs by project"
        layout="horizontal"
        stacked
        height="md"
      />
    </SectionCard>
  )
}
