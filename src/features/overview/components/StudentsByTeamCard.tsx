import { SectionCard } from "@/components/cards/SectionCard"
import { SeriesBarChart, type SeriesBarDatum } from "@/components/charts/SeriesBarChart"
import { TEAM_ACTIVITY_SERIES } from "../lib/overview"

export interface StudentsByTeamCardProps {
  data: SeriesBarDatum[]
}

export function StudentsByTeamCard({ data }: StudentsByTeamCardProps) {
  return (
    <SectionCard title="Students by team" info="Latest team · active now or not" fill>
      <SeriesBarChart
        data={data}
        series={TEAM_ACTIVITY_SERIES}
        label="Students by team"
        stacked
        height="md"
      />
    </SectionCard>
  )
}
