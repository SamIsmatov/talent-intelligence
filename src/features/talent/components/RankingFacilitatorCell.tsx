import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { NotAvailable } from "@/components/data-display/NotAvailable"

export interface RankingFacilitatorCellProps {
  score: number | null
}

export function RankingFacilitatorCell({ score }: RankingFacilitatorCellProps) {
  if (score == null) {
    return (
      <NotAvailable title="Overall uses the index alone until the facilitator marks this student">
        pending
      </NotAvailable>
    )
  }
  return <ScoreBadge value={score} />
}
