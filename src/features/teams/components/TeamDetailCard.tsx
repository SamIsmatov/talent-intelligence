import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { StudentLink } from "@/components/entities/StudentLink"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { SharedElement } from "@/components/motion/SharedElement"
import { Text } from "@/components/text/Text"
import type { ScoreCategory } from "@/types"
import type { TeamCardSummary } from "../lib/teams"
import { TeamFacts } from "./TeamFacts"

export interface TeamDetailCardProps {
  summary: TeamCardSummary
  readinessSummary: string | null
  category: ScoreCategory
}

export function TeamDetailCard({ summary, readinessSummary, category }: TeamDetailCardProps) {
  const description =
    category === "Overall"
      ? "Members' own overall scores on completed scenarios"
      : `${category} score · members' own scores on completed scenarios`
  const scoreTitle =
    summary.averageScore == null
      ? "No completed scenario in this team yet"
      : `${category} average across members' completed scenarios`

  return (
    <SectionCard
      title={
        <SharedElement name="team-title" active>
          <span>Team {summary.teamCode}</span>
        </SharedElement>
      }
      info={description}
      action={
        <SharedElement name="team-score" active>
          <ScoreBadge value={summary.averageScore} title={scoreTitle} />
        </SharedElement>
      }
    >
      <div className="flex flex-col gap-3">
        <TeamFacts summary={summary} extended />
        <div className="flex flex-col gap-1">
          <Text variant="muted" as="div">
            <AnimatedNumber value={summary.memberCount} /> {summary.memberCount === 1 ? "member" : "members"}{" "}
            · <AnimatedNumber value={summary.evidencedMemberCount} /> with evidence
            {summary.topMember ? (
              <>
                {" · top "}
                <StudentLink student={summary.topMember.student} />{" "}
                <AnimatedNumber value={summary.topMember.score} digits={1} />
              </>
            ) : (
              " · no completed scenario yet"
            )}
          </Text>
          {readinessSummary && (
            <Text variant="muted" as="div">
              {readinessSummary}
            </Text>
          )}
        </div>
      </div>
    </SectionCard>
  )
}
