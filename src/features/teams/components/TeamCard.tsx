import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { SectionCard } from "@/components/cards/SectionCard"
import { StudentLink } from "@/components/entities/StudentLink"
import { TeamLink } from "@/components/entities/TeamLink"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { SharedElement } from "@/components/motion/SharedElement"
import { useOpenTransition } from "@/components/motion/useOpenTransition"
import { Text } from "@/components/text/Text"
import { paths } from "@/config/paths"
import { plural } from "@/lib/format"
import type { ScoreCategory } from "@/types"
import type { TeamCardSummary } from "../lib/teams"
import { TeamFacts } from "./TeamFacts"

export interface TeamCardProps {
  summary: TeamCardSummary
  category: ScoreCategory
}

export function TeamCard({ summary, category }: TeamCardProps) {
  const isOpening = useOpenTransition(paths.team(summary.teamCode))
  const scoreTitle =
    summary.averageScore == null
      ? "No completed scenario in this team yet"
      : `${category} average across members' completed scenarios`

  return (
    <SectionCard
      title={
        <SharedElement name="team-title" active={isOpening}>
          <span>
            Team <TeamLink code={summary.teamCode} />
          </span>
        </SharedElement>
      }
      description={category === "Overall" ? undefined : `${category} score`}
      action={
        <SharedElement name="team-score" active={isOpening}>
          <ScoreBadge value={summary.averageScore} title={scoreTitle} />
        </SharedElement>
      }
    >
      <div className="flex flex-col gap-3">
        <TeamFacts summary={summary} compact />
        {summary.topMember && (
          <Text variant="muted" as="div" title={plural(summary.memberCount, "member")} truncate>
            {"Top "}
            <StudentLink student={summary.topMember.student} />{" "}
            <AnimatedNumber value={summary.topMember.score} digits={1} />
          </Text>
        )}
      </div>
    </SectionCard>
  )
}
