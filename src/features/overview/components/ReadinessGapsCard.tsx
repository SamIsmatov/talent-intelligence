import { SectionCard } from "@/components/cards/SectionCard"
import { CategoryBarChart, type CategoryBarDatum } from "@/components/charts/CategoryBarChart"

export interface ReadinessGapsCardProps {
  data: CategoryBarDatum[]
}

export function ReadinessGapsCard({ data }: ReadinessGapsCardProps) {
  return (
    <SectionCard
      title="What holds students back"
      info="Assessed, not-yet-proficient students missing each rule"
      fill
    >
      <CategoryBarChart data={data} label="What holds students back" layout="horizontal" height="lg" />
    </SectionCard>
  )
}
