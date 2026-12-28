import { Children, isValidElement, type ReactNode } from "react"
import { MotionList } from "@/components/motion/MotionList"
import { EmptyState } from "./EmptyState"

export interface ItemListProps {
  children?: ReactNode
  emptyText?: string
}

export function ItemList({ children, emptyText = "No items" }: ItemListProps) {
  const items = Children.toArray(children)

  if (items.length === 0) {
    return <EmptyState>{emptyText}</EmptyState>
  }

  const keyed = items.map((node, index) => ({
    node,
    key: isValidElement(node) && node.key != null ? String(node.key) : String(index),
  }))

  return (
    <MotionList
      items={keyed}
      itemKey={(item) => item.key}
      render={(item) => item.node}
      className="flex flex-col gap-1"
    />
  )
}
