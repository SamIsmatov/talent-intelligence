import type { ReactNode } from "react"

export interface BulletListProps {
  items: ReactNode[]
}

export function BulletList({ items }: BulletListProps) {
  return (
    <ul className="flex flex-col gap-2 text-base text-foreground">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-info" />
          <div className="min-w-0 flex-1">{item}</div>
        </li>
      ))}
    </ul>
  )
}
