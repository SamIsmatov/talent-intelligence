import { useState } from "react"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { MotionList } from "@/components/motion/MotionList"
import { Reveal } from "@/components/motion/Reveal"
import type { Run, ScoreCategory, Student } from "@/types"
import type { TeamCardSummary } from "../lib/teams"
import { TeamCard } from "./TeamCard"
import { TeamHeatmapCard } from "./TeamHeatmapCard"
import { TeamScoreChartCard } from "./TeamScoreChartCard"

export interface TeamsOverviewProps {
  summaries: TeamCardSummary[]
  teams: string[]
  runs: Run[]
  students: Student[]
  category: ScoreCategory
}

export function TeamsOverview({ summaries, teams, runs, students, category }: TeamsOverviewProps) {
  const [hoveredTeam, setHoveredTeam] = useState<string | null>(null)

  if (summaries.length === 0) {
    return (
      <SectionCard>
        <EmptyState>No team matches the filters.</EmptyState>
      </SectionCard>
    )
  }

  return (
    <>
      <div className="grid min-h-0 min-w-0 grid-cols-1 gap-4 *:min-h-0 *:min-w-0 md:h-128 md:grid-cols-[minmax(260px,1fr)_minmax(0,4fr)] fit:h-full fit:min-h-128">
        <div className="max-h-96 min-h-0 overflow-y-auto md:h-full md:max-h-none">
          <MotionList
            items={summaries}
            itemKey={(summary: TeamCardSummary) => summary.teamCode}
            className="grid grid-cols-1 gap-3"
            as="div"
            render={(summary: TeamCardSummary) => (
              <div
                onMouseEnter={() => setHoveredTeam(summary.teamCode)}
                onMouseLeave={() =>
                  setHoveredTeam((current) => (current === summary.teamCode ? null : current))
                }
              >
                <TeamCard summary={summary} category={category} />
              </div>
            )}
          />
        </div>
        <Reveal index={1} className="h-80 md:h-full">
          <TeamScoreChartCard summaries={summaries} category={category} hoveredTeam={hoveredTeam} />
        </Reveal>
      </div>
      <Reveal index={2}>
        <TeamHeatmapCard teams={teams} runs={runs} students={students} category={category} />
      </Reveal>
    </>
  )
}
