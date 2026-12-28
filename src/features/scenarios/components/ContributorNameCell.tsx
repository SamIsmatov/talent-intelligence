import { NotAvailable } from "@/components/data-display/NotAvailable"
import { StudentLink } from "@/components/entities/StudentLink"
import type { ScenarioContribution } from "../lib/scenarioData"

export interface ContributorNameCellProps {
  contribution: ScenarioContribution
}

export function ContributorNameCell({ contribution }: ContributorNameCellProps) {
  return (
    <>
      <StudentLink student={contribution.student} />
      {!contribution.entry.memberAtEnd && (
        <>
          {" "}
          <NotAvailable>(left)</NotAvailable>
        </>
      )}
    </>
  )
}
