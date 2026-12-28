import type { PointerEvent } from "react"
import { CornerDownLeft, FileText, Target, User, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import type { QuickSearchItem, QuickSearchKind } from "./quickSearch"

export interface QuickSearchRowProps {
  item: QuickSearchItem
  rowId: string
  index: number
  active: boolean
  onPointerMove: (id: string, event: PointerEvent) => void
  onSelect: (item: QuickSearchItem) => void
}

const KIND_ICON: Record<QuickSearchKind, typeof User> = {
  Page: FileText,
  Student: User,
  Team: Users,
  Scenario: Target,
}

export function QuickSearchRow({ item, rowId, index, active, onPointerMove, onSelect }: QuickSearchRowProps) {
  const Icon = KIND_ICON[item.kind]

  return (
    <li
      id={rowId}
      data-row-index={index}
      role="option"
      aria-selected={active}
      onPointerMove={(event) => onPointerMove(item.id, event)}
      onClick={() => onSelect(item)}
      className="relative flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2.5"
    >
      <Icon
        className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
        aria-hidden="true"
      />
      <span className="min-w-0 truncate text-sm font-medium text-heading">{item.label}</span>
      <span className="hidden truncate text-xs text-muted-foreground sm:inline">{item.hint}</span>
      <span className="ml-auto flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
        <span>{item.kind}</span>
        {active && <CornerDownLeft className="size-3.5 text-foreground" aria-hidden="true" />}
      </span>
    </li>
  )
}
