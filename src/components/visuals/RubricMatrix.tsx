import { InfoTip } from "@/components/data-display/InfoTip"
import { NotAvailable } from "@/components/data-display/NotAvailable"
import { Text } from "@/components/text/Text"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import type { Tone } from "@/types"

export interface RubricCell {
  level: string
  tone: Tone
  /** why this level, on hover */
  title?: string
}

export interface RubricColumn {
  key: string
  label: string
  detail: string
  summary: string | null
}

export interface RubricRow {
  name: string
  /** one per column */
  cells: (RubricCell | null)[]
}

export interface RubricMatrixProps {
  columns: RubricColumn[]
  rows: RubricRow[]
}

/** Criteria down, scenarios across: shows at a glance what improves from one scenario to the next. */
export function RubricMatrix({ columns, rows }: RubricMatrixProps) {
  return (
    <div className="flex-1 overflow-x-auto">
      <div
        role="table"
        className="grid h-full gap-1"
        style={{
          gridTemplateColumns: `minmax(8rem, 13rem) repeat(${columns.length}, minmax(7rem, 1fr))`,
          gridTemplateRows: "max-content",
          gridAutoRows: "minmax(2.5rem, 4rem)",
        }}
      >
        <div role="row" className="contents">
          <span role="columnheader" className="sr-only">
            Criterion
          </span>
          {columns.map((column, index) => (
            <div
              key={column.key}
              role="columnheader"
              className="flex min-w-0 flex-col items-center pb-1 text-center"
              style={{ gridColumn: index + 2, gridRow: 1 }}
            >
              <span className="inline-flex max-w-full items-center gap-1">
                <Text variant="strong" as="span" truncate>
                  {column.label}
                </Text>
                {column.summary && <InfoTip label={`Summary of ${column.label}`}>{column.summary}</InfoTip>}
              </span>
              <Text variant="caption" as="span">
                {column.detail}
              </Text>
            </div>
          ))}
        </div>
        {rows.map((row, rowIndex) => (
          <div key={row.name} role="row" className="contents">
            <div
              role="rowheader"
              className="sticky left-0 z-10 flex min-w-0 items-center bg-card pr-2 text-sm text-foreground"
              style={{ gridColumn: 1, gridRow: rowIndex + 2 }}
            >
              {row.name}
            </div>
            {row.cells.map((cell, index) => (
              <div
                key={columns[index].key}
                role="cell"
                style={{ gridColumn: index + 2, gridRow: rowIndex + 2 }}
                title={cell?.title}
                className={cn(
                  "grid place-items-center rounded-md px-2 text-sm font-medium",
                  cell ? TONE_CLASSES[cell.tone].soft : "bg-hatch",
                )}
              >
                {cell ? cell.level : <NotAvailable>–</NotAvailable>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
