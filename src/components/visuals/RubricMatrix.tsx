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

export interface RubricRow {
  key: string
  label: string
  detail: string
  summary: string | null
  /** one per criterion */
  cells: (RubricCell | null)[]
}

export interface RubricMatrixProps {
  criteria: string[]
  rows: RubricRow[]
}

/** Scenarios down, criteria across: read a column to see how one criterion develops. */
export function RubricMatrix({ criteria, rows }: RubricMatrixProps) {
  return (
    <div className="overflow-x-auto">
      <div
        role="table"
        className="grid gap-1"
        style={{ gridTemplateColumns: `minmax(9rem, 13rem) repeat(${criteria.length}, minmax(5.5rem, 1fr))` }}
      >
        <div role="row" className="col-span-full grid grid-cols-subgrid items-end pb-1">
          <div role="columnheader">
            <span className="sr-only">Scenario</span>
          </div>
          {criteria.map((criterion) => (
            <div
              key={criterion}
              role="columnheader"
              className="px-1 text-center text-xs font-medium text-muted-foreground"
            >
              {criterion}
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.key} role="row" className="col-span-full grid min-h-14 grid-cols-subgrid">
            <div
              role="rowheader"
              className="sticky left-0 z-10 flex min-w-0 flex-col justify-center bg-card pr-2"
            >
              <span className="flex min-w-0 items-center gap-1">
                <Text variant="strong" as="span" truncate title={row.label}>
                  {row.label}
                </Text>
                {row.summary && <InfoTip label={`Summary of ${row.label}`}>{row.summary}</InfoTip>}
              </span>
              <Text variant="caption" as="span">
                {row.detail}
              </Text>
            </div>
            {row.cells.map((cell, index) => (
              <div
                key={criteria[index]}
                role="cell"
                title={cell?.title}
                className={cn(
                  "grid place-items-center rounded-md px-1 text-sm font-medium",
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
