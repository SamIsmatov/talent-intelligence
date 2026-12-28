import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { TextLink } from "@/components/entities/TextLink"
import { Reveal } from "@/components/motion/Reveal"
import { paths } from "@/config/paths"
import { ALL_TEAMS } from "@/domain/runs"
import type { Run, ScoreCategory, Student } from "@/types"
import { buildTeamReadinessSummary, getTeamRuns, type TeamCardSummary } from "../lib/teams"
import { TeamDetailCard } from "./TeamDetailCard"
import { TeamHeatmapCard } from "./TeamHeatmapCard"
import { TeamMemberScoreChartCard } from "./TeamMemberScoreChartCard"
import { TeamRunsCard } from "./TeamRunsCard"

export interface TeamDetailViewProps {
  teamCode: string
  summary: TeamCardSummary | null
  runs: Run[]
  students: Student[]
  category: ScoreCategory
}

export function TeamDetailView({ teamCode, summary, runs, students, category }: TeamDetailViewProps) {
  const isKnownTeam = ALL_TEAMS.includes(teamCode)

  if (!summary) {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <TextLink to={paths.teams}>← All teams</TextLink>
        </div>
        <SectionCard>
          <EmptyState>
            {isKnownTeam ? "No team data matches the filters." : `Team ${teamCode} was not found.`}
          </EmptyState>
        </SectionCard>
      </div>
    )
  }

  const teamRuns = getTeamRuns(teamCode, runs)
  const readinessSummary = buildTeamReadinessSummary(teamCode, runs, students)

  return (
    <>
      <div>
        <TextLink to={paths.teams}>← All teams</TextLink>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 *:min-w-0 xl:grid-cols-[minmax(20rem,1fr)_minmax(0,1.75fr)]">
        <Reveal index={0} className="h-full min-h-0">
          <TeamDetailCard summary={summary} readinessSummary={readinessSummary} category={category} />
        </Reveal>
        <Reveal index={1} className="h-full min-h-0">
          <TeamRunsCard runs={teamRuns} />
        </Reveal>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 *:min-w-0 xl:grid-cols-[minmax(0,1fr)_minmax(34rem,1.25fr)]">
        <Reveal index={2} className="h-72 xl:h-full">
          <TeamMemberScoreChartCard teamCode={teamCode} runs={runs} students={students} category={category} />
        </Reveal>
        <Reveal index={3} className="h-full min-h-0">
          <TeamHeatmapCard teams={[teamCode]} runs={runs} students={students} category={category} />
        </Reveal>
      </div>
    </>
  )
}
