import { Fragment } from "react"
import { TonePill } from "@/components/badges/TonePill"
import { InfoTip } from "@/components/data-display/InfoTip"
import { ItemRow } from "@/components/data-display/ItemRow"
import { StudentLink } from "@/components/entities/StudentLink"
import { TeamLink } from "@/components/entities/TeamLink"
import { Text } from "@/components/text/Text"
import type { Issue } from "@/domain/issues"
import { issueSeverityTone } from "../lib/issues"
import { IssueCheckLink } from "./IssueCheckLink"

const MAX_SHOWN_STUDENTS = 4

export interface IssueRowProps {
  issue: Issue
}

export function IssueRow({ issue }: IssueRowProps) {
  const shownStudents = issue.students.slice(0, MAX_SHOWN_STUDENTS)
  const hiddenStudents = issue.students.slice(MAX_SHOWN_STUDENTS)
  const hiddenTitle = hiddenStudents.map((student) => student.name).join(", ")

  return (
    <ItemRow
      title={
        <div className="flex items-start gap-2">
          <span className="flex h-5 shrink-0 items-center">
            <TonePill tone={issueSeverityTone(issue.severity)} dot />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-1">
              <Text as="span" variant="strong">
                {issue.title}
              </Text>
              <InfoTip label="What to do">
                <Text as="span" variant="body">
                  {issue.action}
                </Text>
                <Text as="span" variant="muted">
                  {issue.detail}
                </Text>
              </InfoTip>
            </div>
            <Text as="div" variant="caption">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{issue.owner}</span>
                {issue.teamCode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <TeamLink code={issue.teamCode} />
                  </>
                )}
                {shownStudents.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {shownStudents.map((student, index) => (
                        <Fragment key={student.id}>
                          {index > 0 && ", "}
                          <StudentLink student={student} />
                        </Fragment>
                      ))}
                      {hiddenStudents.length > 0 && (
                        <span title={hiddenTitle}> +{hiddenStudents.length}</span>
                      )}
                    </span>
                  </>
                )}
              </span>
            </Text>
          </div>
        </div>
      }
      trailing={<IssueCheckLink issue={issue} />}
    />
  )
}
