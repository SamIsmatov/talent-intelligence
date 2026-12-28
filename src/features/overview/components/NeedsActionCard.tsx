import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { ItemRow } from "@/components/data-display/ItemRow"
import { TextLink } from "@/components/entities/TextLink"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { MotionList } from "@/components/motion/MotionList"
import { Text } from "@/components/text/Text"
import { paths } from "@/config/paths"
import type { Issue } from "@/domain/issues"
import { issueSeverityTone } from "../lib/overview"

export interface NeedsActionCardProps {
  totalCount: number
  issues: Issue[]
}

export function NeedsActionCard({ totalCount, issues }: NeedsActionCardProps) {
  return (
    <SectionCard
      title={
        <>
          Needs action (<AnimatedNumber value={totalCount} />)
        </>
      }
      info="The most important open issues, and who has to act."
      action={totalCount > issues.length ? <TextLink to={paths.issues}>All issues</TextLink> : undefined}
    >
      {issues.length === 0 ? (
        <EmptyState>Nothing needs action in this view.</EmptyState>
      ) : (
        <MotionList
          items={issues}
          itemKey={(issue: Issue) => issue.id}
          as="div"
          className="flex flex-col gap-1"
          render={(issue: Issue) => (
            <ItemRow
              title={
                <span className="flex items-start gap-2">
                  <span className="flex h-5 shrink-0 items-center">
                    <TonePill tone={issueSeverityTone(issue.severity)} dot />
                  </span>
                  <Text as="span" variant="strong">
                    {issue.title}
                  </Text>
                </span>
              }
              detail={issue.owner}
            />
          )}
        />
      )}
    </SectionCard>
  )
}
