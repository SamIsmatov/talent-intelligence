import { SectionCard } from "@/components/cards/SectionCard"
import { CategoryBarChart, type CategoryBarDatum } from "@/components/charts/CategoryBarChart"

export interface SkillGroupsCardProps {
  data: CategoryBarDatum[]
}

export function SkillGroupsCard({ data }: SkillGroupsCardProps) {
  return (
    <SectionCard title="Skill groups" info="Average of assessed students · grey = same for all" fill>
      <CategoryBarChart data={data} label="Skill groups" layout="horizontal" max={100} height="md" />
    </SectionCard>
  )
}
