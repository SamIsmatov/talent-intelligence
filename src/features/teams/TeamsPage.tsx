import { useParams } from "react-router-dom"
import { PageLayout } from "@/components/layout/PageLayout"
import { snapshot } from "@/data"
import { filterView } from "@/domain/filters"
import { usePageFilters } from "@/store/usePageFilters"
import { TeamDetailView } from "./components/TeamDetailView"
import { TeamsOverview } from "./components/TeamsOverview"
import { buildTeamCardSummary, getVisibleTeams, TEAMS_DATA_NOTES } from "./lib/teams"

export function TeamsPage() {
  const { teamCode } = useParams()
  const { filters } = usePageFilters("teams")
  const { students, runs } = filterView(filters)

  const visibleTeams = getVisibleTeams(runs, filters.teams, teamCode)
  const summaries = visibleTeams.map((code) => buildTeamCardSummary(code, runs, students, filters.category))

  const teamTotalRuns = teamCode ? snapshot.runs.filter((run) => run.teamCode === teamCode).length : 0
  const teamShownRuns = teamCode ? runs.filter((run) => run.teamCode === teamCode).length : 0
  const filterSummary =
    teamCode && teamTotalRuns > 0
      ? `${teamShownRuns} of ${teamTotalRuns} scenario runs`
      : `${runs.length} of ${snapshot.runs.length} scenario runs`

  return (
    <PageLayout
      page="teams"
      filterSummary={filterSummary}
      notes={TEAMS_DATA_NOTES}
      className={
        summaries.length === 0
          ? undefined
          : teamCode
            ? "fit:grid-rows-[max-content_max-content_minmax(max-content,1fr)]"
            : "fit:grid-rows-[minmax(32rem,94%)_max-content]"
      }
    >
      {teamCode ? (
        <TeamDetailView
          teamCode={teamCode}
          summary={summaries[0] ?? null}
          runs={runs}
          students={students}
          category={filters.category}
        />
      ) : (
        <TeamsOverview
          summaries={summaries}
          teams={visibleTeams}
          runs={runs}
          students={students}
          category={filters.category}
        />
      )}
    </PageLayout>
  )
}
