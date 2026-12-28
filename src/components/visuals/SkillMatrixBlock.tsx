import { Fragment, useState } from "react"
import { Heading } from "@/components/text/Heading"
import { cn } from "@/lib/utils"
import { HeatCell } from "./HeatCell"
import type { SkillMatrixColumn, SkillMatrixGroup } from "./SkillMatrix"

export interface SkillMatrixBlockProps {
  columns: SkillMatrixColumn[]
  group: SkillMatrixGroup
  groupIndex: number
  animateWave: boolean
}

export function SkillMatrixBlock({ columns, group, groupIndex, animateWave }: SkillMatrixBlockProps) {
  const [hovered, setHovered] = useState<{ rowKey: string; colKey: string } | null>(null)

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Heading level="sub">{group.title}</Heading>
      <div className="-m-1 overflow-x-auto p-1">
        <div
          onPointerLeave={() => setHovered(null)}
          className="grid items-center gap-1 text-xs"
          style={{
            gridTemplateColumns: `minmax(8rem, 1.5fr) repeat(${columns.length}, minmax(2.5rem, 1fr))`,
          }}
        >
          <div className="sticky left-0 z-20 h-full bg-card" aria-hidden="true" />
          {columns.map((column) => {
            const isColActive = hovered?.colKey === column.key
            return (
              <div
                key={column.key}
                title={column.title ?? column.label}
                className={cn(
                  "min-w-0 truncate text-center transition-colors duration-150",
                  isColActive ? "font-semibold text-heading" : "font-medium text-muted-foreground",
                )}
              >
                {column.label}
              </div>
            )
          })}
          {group.rows.map((row, rowIndex) => {
            const isRowActive = hovered?.rowKey === row.key
            return (
              <Fragment key={row.key}>
                <div
                  className={cn(
                    "sticky left-0 z-20 truncate bg-card py-1.5 pr-2 text-sm transition-colors duration-150 [&>a]:block [&>a]:truncate",
                    isRowActive ? "font-semibold text-heading [&>a]:text-heading" : "text-foreground",
                  )}
                >
                  {row.label}
                </div>
                {columns.map((column, colIndex) => {
                  const isHovered = hovered?.rowKey === row.key && hovered?.colKey === column.key
                  const waveDelay = Math.min(0.4, (rowIndex + colIndex) * 0.018 + groupIndex * 0.03)
                  return (
                    <HeatCell
                      key={column.key}
                      value={row.values[colIndex] ?? null}
                      waveDelay={waveDelay}
                      animateWave={animateWave}
                      isHovered={isHovered}
                      onHoverStart={() => setHovered({ rowKey: row.key, colKey: column.key })}
                      onHoverEnd={() =>
                        setHovered((current) =>
                          current?.rowKey === row.key && current?.colKey === column.key ? null : current,
                        )
                      }
                    />
                  )
                })}
              </Fragment>
            )
          })}
        </div>
      </div>
    </div>
  )
}
