import { useState } from "react"
import { SectionCard } from "@/components/cards/SectionCard"
import { EmptyState } from "@/components/data-display/EmptyState"
import { OptionMenu } from "@/components/data-display/OptionMenu"
import { Reveal } from "@/components/motion/Reveal"
import { SwapView } from "@/components/motion/SwapView"
import { PageLayout } from "@/components/layout/PageLayout"
import { findIssues } from "@/domain/issues"
import { usePageFilters } from "@/store/usePageFilters"
import { IssueGroupCard } from "./components/IssueGroupCard"
import { IssuesKpiRow } from "./components/IssuesKpiRow"
import {
  groupIssues,
  ISSUE_GROUP_OPTIONS,
  ISSUE_GROUP_ORDER,
  ISSUES_NOTES,
  summarizeIssues,
  type IssueGroupBy,
} from "./lib/issues"

export function IssuesPage() {
  const [{ groupBy, direction }, setGroupState] = useState<{ groupBy: IssueGroupBy; direction: 1 | -1 | 0 }>({
    groupBy: "Severity",
    direction: 0,
  })
  const { filters, isFiltered } = usePageFilters("issues")
  const issues = findIssues(filters)
  const summary = summarizeIssues(issues)
  const groups = groupIssues(issues, groupBy)

  function handleGroupChange(next: IssueGroupBy) {
    const nextDirection = ISSUE_GROUP_ORDER.indexOf(next) >= ISSUE_GROUP_ORDER.indexOf(groupBy) ? 1 : -1
    setGroupState({ groupBy: next, direction: nextDirection })
  }

  return (
    <PageLayout
      page="issues"
      filterSummary={`${issues.length} of ${summary.allTotal} issues`}
      notes={ISSUES_NOTES}
      controls={
        <OptionMenu
          label="Group"
          options={ISSUE_GROUP_OPTIONS}
          value={groupBy}
          onChange={handleGroupChange}
        />
      }
    >
      <IssuesKpiRow summary={summary} isFiltered={isFiltered} />
      <Reveal index={3}>
        <SwapView viewKey={groupBy} direction={direction}>
          {groups.length === 0 ? (
            <SectionCard>
              <EmptyState>Nothing needs action in this view.</EmptyState>
            </SectionCard>
          ) : (
            <div className="flex flex-col gap-4">
              {groups.map((group) => (
                <IssueGroupCard key={group.key} group={group} />
              ))}
            </div>
          )}
        </SwapView>
      </Reveal>
    </PageLayout>
  )
}
