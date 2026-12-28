import { TonePill } from "@/components/badges/TonePill"
import { SectionCard } from "@/components/cards/SectionCard"
import { DataTable } from "@/components/data-display/DataTable"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { Text } from "@/components/text/Text"
import { buildComparisonRows, type ComparisonRow } from "@/features/compare/lib/compareData"
import type { Student } from "@/types"

export interface CompareTableCardProps {
  students: Student[]
}

export function CompareTableCard({ students }: CompareTableCardProps) {
  const rows = buildComparisonRows(students)

  const columns: DataColumn<ComparisonRow>[] = [
    {
      key: "metric",
      header: "Metric",
      nowrap: true,
      cell: (row) => (
        <Text variant="muted" as="span" title={row.title}>
          {row.label}
        </Text>
      ),
    },
    ...students.map((student): DataColumn<ComparisonRow> => ({
      key: student.id,
      header: student.name,
      cell: (row) => {
        const cell = row.cells[student.id]
        if (!cell || cell.kind === "missing") {
          return <NotAvailable title={cell?.title}>{cell?.text}</NotAvailable>
        }
        if (cell.kind === "nextStep") {
          return (
            <TonePill tone={cell.tone ?? "neutral"} dot>
              {cell.text}
            </TonePill>
          )
        }
        return (
          <Text as="span" variant={cell.best ? "strong" : "body"} title={cell.title}>
            {cell.text}
          </Text>
        )
      },
    })),
  ]

  return (
    <SectionCard title="Comparison" info="Best value in each row is strong text">
      <DataTable columns={columns} rows={rows} rowKey={(row) => row.key} />
    </SectionCard>
  )
}
