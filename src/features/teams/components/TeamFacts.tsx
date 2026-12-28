import { FactGrid, type FactItem } from "@/components/data-display/FactGrid"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import type { TeamCardSummary } from "../lib/teams"

export interface TeamFactsProps {
  summary: TeamCardSummary
  compact?: boolean
  extended?: boolean
}

function percentOrNull(value: number | null): number | null {
  return value == null ? null : Math.round(value * 100)
}

export function TeamFacts({ summary, compact = false, extended = false }: TeamFactsProps) {
  const facts: FactItem[] = [
    {
      label: "done",
      value: (
        <>
          <AnimatedNumber value={summary.completedCount} /> /{" "}
          <AnimatedNumber value={summary.totalRunsCount} />
        </>
      ),
    },
    {
      label: "goals met",
      value: <AnimatedNumber value={percentOrNull(summary.goalsMetAverage)} suffix="%" />,
    },
    {
      label: "on plan",
      value: <AnimatedNumber value={percentOrNull(summary.predictabilityAverage)} suffix="%" />,
      title: "Story-point predictability",
    },
    {
      label: "facilitator",
      value: <AnimatedNumber value={summary.facilitatorAverage} digits={1} />,
    },
  ]

  if (extended) {
    facts.push(
      {
        label: "KPI index",
        value: <AnimatedNumber value={summary.kpiIndexAverage} digits={1} />,
      },
      {
        label: "attendance",
        value: <AnimatedNumber value={percentOrNull(summary.attendanceAverage)} suffix="%" />,
      },
    )
  }

  return <FactGrid facts={facts} compact={compact} columns={extended ? 3 : 4} />
}
