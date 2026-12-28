import type { ReactNode } from "react"
import { Text } from "@/components/text/Text"
import { cn } from "@/lib/utils"

export interface FactItem {
  label: string
  value: ReactNode
  detail?: ReactNode
  title?: string
}

export interface FactGridProps {
  facts: FactItem[]
  columns?: 2 | 3 | 4
  /** two by two, value and label on one line */
  compact?: boolean
}

const GRID_COLUMNS: Record<2 | 3 | 4, string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-4",
}

export function FactGrid({ facts, columns = 4, compact = false }: FactGridProps) {
  return (
    <div
      className={cn(
        "grid only:h-full only:flex-1",
        compact ? "grid-cols-2 gap-1.5" : ["gap-2", GRID_COLUMNS[columns]],
      )}
    >
      {facts.map((fact) => (
        <div
          key={fact.label}
          title={fact.title}
          className={cn(
            "min-w-0 rounded-lg bg-muted",
            compact ? "flex items-baseline gap-1.5 px-2 py-1" : "px-2.5 py-2",
          )}
        >
          <div className="text-base font-semibold text-heading tabular-nums">{fact.value}</div>
          <Text variant="caption" as="div">
            {fact.label}
          </Text>
          {fact.detail}
        </div>
      ))}
    </div>
  )
}
