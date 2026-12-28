import { Children, isValidElement, type ReactNode } from "react"
import { TonePill } from "@/components/badges/TonePill"
import { EmptyState } from "@/components/data-display/EmptyState"
import { MotionList } from "@/components/motion/MotionList"
import { Heading } from "@/components/text/Heading"

export interface KanbanColumnProps {
  title: string
  count: ReactNode
  children?: ReactNode
  isEmpty?: boolean
}

type KanbanChild = ReturnType<typeof Children.toArray>[number]

interface KanbanEntry {
  key: string
  node: KanbanChild
}

function toKanbanEntry(node: KanbanChild, index: number): KanbanEntry {
  const key = isValidElement(node) && node.key != null ? String(node.key) : String(index)
  return { key, node }
}

/** Status column for pipeline cards; scrolls its cards inside fit layouts. */
export function KanbanColumn({ title, count, children, isEmpty = false }: KanbanColumnProps) {
  const entries = Children.toArray(children).map(toKanbanEntry)
  const empty = isEmpty || entries.length === 0

  return (
    <div className="flex min-h-30 min-w-0 flex-col gap-2 rounded-xl bg-muted p-3 fit:min-h-0">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <Heading level="section">{title}</Heading>
        <TonePill tone="neutral">{count}</TonePill>
      </div>
      <div className="-m-1 flex flex-col p-1 fit:min-h-0 fit:flex-1 fit:overflow-y-auto">
        <MotionList
          items={empty ? [] : entries}
          itemKey={(entry) => entry.key}
          render={(entry) => entry.node}
          as="div"
          className="flex flex-col gap-2"
        />
        {empty && <EmptyState>None</EmptyState>}
      </div>
    </div>
  )
}
