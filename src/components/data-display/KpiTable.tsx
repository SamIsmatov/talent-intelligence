import { ScoreBadge } from "@/components/badges/ScoreBadge"
import { Text } from "@/components/text/Text"
import { snapshot } from "@/data"
import { kpiScore } from "@/domain/students"
import type { Student } from "@/types"
import type { DataColumn } from "./dataColumn"
import { DataTable } from "./DataTable"
import { NotAvailable } from "./NotAvailable"

export interface KpiTableProps {
  student: Student
  codes: string[]
}

export function KpiTable({ student, codes }: KpiTableProps) {
  const columns: DataColumn<string>[] = [
    {
      key: "kpi",
      header: "KPI",
      sortValue: (code) => `${code} ${snapshot.kpis[code]?.name ?? ""}`,
      cell: (code) => {
        const definition = snapshot.kpis[code]
        return (
          <span>
            <span className="font-semibold text-foreground">{code}</span>
            {definition?.name ? ` ${definition.name}` : ""}
            {definition?.aiRated && (
              <>
                {" "}
                <NotAvailable>(AI-rated)</NotAvailable>
              </>
            )}
          </span>
        )
      },
    },
    {
      key: "definition",
      header: "What it measures",
      cell: (code) => (
        <Text variant="muted" as="span">
          {snapshot.kpis[code]?.definition ?? ""}
        </Text>
      ),
    },
    {
      key: "score",
      header: "Score",
      align: "right",
      sortValue: (code) => kpiScore(student, code),
      cell: (code) => <ScoreBadge value={kpiScore(student, code)} title="No data on completed scenarios" />,
    },
  ]

  return <DataTable columns={columns} rows={codes} rowKey={(code) => code} />
}
