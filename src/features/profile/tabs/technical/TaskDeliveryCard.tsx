import { SectionCard } from "@/components/cards/SectionCard"
import { SeriesBarChart, type SeriesBarDefinition } from "@/components/charts/SeriesBarChart"
import { EmptyState } from "@/components/data-display/EmptyState"
import { runsByCode } from "@/data"
import { historyNewestFirst, runKpiScore } from "@/domain/students"
import type { Student } from "@/types"

export interface TaskDeliveryCardProps {
  student: Student
}

/** "Easy", and "Easy 2" when the student did the level again. */
function runLabels(runCodes: string[]): string[] {
  const levels = runCodes.map((code) => runsByCode[code]?.level ?? code)
  return levels.map((level, index) => {
    const attempt = levels.slice(0, index + 1).filter((other) => other === level).length
    return attempt > 1 ? `${level} ${attempt}` : level
  })
}

const SERIES: SeriesBarDefinition[] = [
  { key: "D1", label: "Delivered", tone: "info" },
  { key: "Q1", label: "First pass", tone: "teal" },
  { key: "C1", label: "Reviews", tone: "purple" },
]

export function TaskDeliveryCard({ student }: TaskDeliveryCardProps) {
  const runs = [...historyNewestFirst(student)].reverse()
  const labels = runLabels(runs.map((run) => run.runCode))

  return (
    <SectionCard
      title="Delivery by scenario"
      info="Delivered: share of the work done. First pass: tickets approved on the first review. Reviews: reviews done for others."
      fill
    >
      {runs.length === 0 ? (
        <EmptyState>No scenario yet.</EmptyState>
      ) : (
        <SeriesBarChart
          data={runs.map((run, index) => ({
            label: labels[index],
            values: Object.fromEntries(SERIES.map(({ key }) => [key, runKpiScore(run, key)])),
          }))}
          series={SERIES}
          label="Delivery by scenario"
          max={100}
          height="tall"
        />
      )}
    </SectionCard>
  )
}
