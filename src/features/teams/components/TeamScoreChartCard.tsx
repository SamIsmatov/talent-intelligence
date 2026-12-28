import { SectionCard } from "@/components/cards/SectionCard"
import { CategoryBarChart } from "@/components/charts/CategoryBarChart"
import type { ScoreCategory } from "@/types"
import { buildTeamScoreChartData, type TeamCardSummary } from "../lib/teams"

export interface TeamScoreChartCardProps {
  summaries: TeamCardSummary[]
  category: ScoreCategory
  hoveredTeam: string | null
}

export function TeamScoreChartCard({ summaries, category, hoveredTeam }: TeamScoreChartCardProps) {
  const data = buildTeamScoreChartData(summaries, hoveredTeam)
  const title = category === "Overall" ? "Overall score by team" : `${category} score by team`
  const description =
    category === "Overall"
      ? "Overall score · members' own scores on the team's completed scenarios"
      : `${category} score · members' own scores on the team's completed scenarios`

  return (
    <SectionCard title={title} info={description} fill>
      <CategoryBarChart data={data} label={title} max={100} />
    </SectionCard>
  )
}
