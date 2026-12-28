import { TonePill } from "@/components/badges/TonePill"
import type { DataColumn } from "@/components/data-display/dataColumn"
import { DataTable } from "@/components/data-display/DataTable"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { Text } from "@/components/text/Text"
import { SNAPSHOT_TIME } from "@/domain/time"
import { formatAge, formatNumber, parseUtc } from "@/lib/format"
import type { DataSource } from "@/types"
import { SOURCE_STATUS_ORDER, sourceStatusTone } from "../lib/trust"

export interface DataSourcesTableProps {
  rows: DataSource[]
}

const COLUMNS: DataColumn<DataSource>[] = [
  {
    key: "source",
    header: "Source",
    nowrap: true,
    cell: (row) => row.name,
    sortValue: (row) => row.name,
  },
  {
    key: "status",
    header: "Status",
    nowrap: true,
    cell: (row) => (
      <TonePill tone={sourceStatusTone(row.status)} dot>
        {row.status}
      </TonePill>
    ),
    sortValue: (row) => SOURCE_STATUS_ORDER[row.status] ?? 9,
  },
  {
    key: "loaded",
    header: "Loaded",
    nowrap: true,
    cell: (row) => {
      const age = formatAge(row.loadedAt, SNAPSHOT_TIME)
      return age ? (
        <Text as="span" variant="muted">
          {age}
        </Text>
      ) : (
        <NotAvailable>–</NotAvailable>
      )
    },
    sortValue: (row) => (row.loadedAt ? parseUtc(row.loadedAt) : null),
    sortFirst: "desc",
  },
  {
    key: "rows",
    header: "Rows",
    align: "right",
    nowrap: true,
    cell: (row) => (row.rowCount != null ? formatNumber(row.rowCount) : <NotAvailable>–</NotAvailable>),
    sortValue: (row) => row.rowCount,
  },
  {
    key: "detail",
    header: "Detail",
    cell: (row) =>
      row.detail ? (
        <Text as="span" variant="muted">
          {row.detail}
        </Text>
      ) : (
        <NotAvailable>–</NotAvailable>
      ),
    sortValue: (row) => row.detail || null,
  },
]

export function DataSourcesTable({ rows }: DataSourcesTableProps) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      rowKey={(row) => row.name}
      emptyText="No load status in this snapshot."
    />
  )
}
