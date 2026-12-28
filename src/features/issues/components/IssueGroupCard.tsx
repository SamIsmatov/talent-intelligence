import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { TeamLink } from "@/components/entities/TeamLink"
import { MotionList } from "@/components/motion/MotionList"
import type { Issue } from "@/domain/issues"
import type { IssueGroup } from "../lib/issues"
import { IssueRow } from "./IssueRow"

export interface IssueGroupCardProps {
  group: IssueGroup
}

export function IssueGroupCard({ group }: IssueGroupCardProps) {
  const title = group.teamCode ? (
    <>
      Team <TeamLink code={group.teamCode} /> ({group.issues.length})
    </>
  ) : group.tone ? (
    <span className="inline-flex items-center gap-2">
      <TonePill tone={group.tone} dot />
      <span>
        {group.label} ({group.issues.length})
      </span>
    </span>
  ) : (
    `${group.label} (${group.issues.length})`
  )

  return (
    <SectionCard title={title} info={group.description}>
      <MotionList
        items={group.issues}
        itemKey={(issue: Issue) => issue.id}
        as="div"
        className="flex flex-col gap-1"
        render={(issue: Issue) => <IssueRow issue={issue} />}
      />
    </SectionCard>
  )
}
