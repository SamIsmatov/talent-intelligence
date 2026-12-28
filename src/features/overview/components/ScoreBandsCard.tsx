import { SectionCard } from "@/components/cards/SectionCard"
import { CategoryBarChart, type CategoryBarDatum } from "@/components/charts/CategoryBarChart"

export interface ScoreBandsCardProps {
  data: CategoryBarDatum[]
}

export function ScoreBandsCard({ data }: ScoreBandsCardProps) {
  return (
    <SectionCard title="Overall score" info="Assessed students by score band" fill>
      <CategoryBarChart data={data} label="Overall score" height="md" />
    </SectionCard>
  )
}
