import { SectionCard } from "@/components/cards/SectionCard"
import { SeriesBarChart } from "@/components/charts/SeriesBarChart"
import { buildSkillGroupsChart } from "@/features/compare/lib/compareData"
import type { Student } from "@/types"

export interface SkillGroupsCompareCardProps {
  students: Student[]
}

export function SkillGroupsCompareCard({ students }: SkillGroupsCompareCardProps) {
  const { data, series } = buildSkillGroupsChart(students)

  return (
    <SectionCard title="Skill groups" fill>
      <SeriesBarChart data={data} series={series} label="Skill groups" max={100} height="lg" />
    </SectionCard>
  )
}
