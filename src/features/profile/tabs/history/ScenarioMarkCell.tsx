import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { NotAvailable } from "@/components/data-display/NotAvailable"

export interface ScenarioMarkCellProps {
  value: number | null
  missingLabel?: string
  title?: string
}

export function ScenarioMarkCell({ value, missingLabel = "–", title }: ScenarioMarkCellProps) {
  if (value == null) return <NotAvailable>{missingLabel}</NotAvailable>
  return <ScoreBadge value={value} digits={1} title={title} />
}
