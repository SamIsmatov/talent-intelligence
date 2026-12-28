import { SectionCard } from "@/components/cards/SectionCard"
import { CategoryBarChart } from "@/components/charts/CategoryBarChart"
import type { Run, ScoreCategory, Student } from "@/types"
import { buildMemberScoreChartData } from "../lib/teams"

export interface TeamMemberScoreChartCardProps {
  teamCode: string
  runs: Run[]
  students: Student[]
  category: ScoreCategory
}

export function TeamMemberScoreChartCard({
  teamCode,
  runs,
  students,
  category,
}: TeamMemberScoreChartCardProps) {
  const data = buildMemberScoreChartData(teamCode, runs, students, category)
  const title = category === "Overall" ? "Overall score by member" : `${category} score by member`
  const description =
    category === "Overall"
      ? `Members' own overall scores on team ${teamCode}'s completed scenarios`
      : `Members' own ${category.toLowerCase()} scores on team ${teamCode}'s completed scenarios`

  return (
    <SectionCard title={title} info={description} fill>
      <CategoryBarChart data={data} label={title} layout="horizontal" max={100} />
    </SectionCard>
  )
}
