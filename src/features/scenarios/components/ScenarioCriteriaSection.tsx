import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { Disclosure } from "@/components/data-display/Disclosure"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import type { Criterion } from "@/types"
import { CRITERION_LEVEL_RANK } from "../lib/scenarioData"

export interface ScenarioCriteriaSectionProps {
  criteria: Criterion[]
}

const CRITERIA_COLUMNS: DataColumn<Criterion>[] = [
  {
    key: "name",
    header: "Criterion",
    cell: (row) => row.name,
    sortValue: (row) => row.name,
  },
  {
    key: "level",
    header: "Level",
    nowrap: true,
    cell: (row) => row.level,
    sortValue: (row) => CRITERION_LEVEL_RANK[row.level] ?? 9,
  },
  {
    key: "justification",
    header: "Justification",
    cell: (row) => (row.justification ? row.justification : <NotAvailable>–</NotAvailable>),
  },
]

export function ScenarioCriteriaSection({ criteria }: ScenarioCriteriaSectionProps) {
  return (
    <Disclosure title={`Acceptance criteria (${criteria.length})`} defaultOpen>
      <DataTable columns={CRITERIA_COLUMNS} rows={criteria} rowKey={(row) => row.id} />
    </Disclosure>
  )
}
