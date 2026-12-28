import type { ReactNode } from "react"

export interface ToolbarProps {
  children: ReactNode
}

/** Bar with the main controls of a page that has no filters. */
export function Toolbar({ children }: ToolbarProps) {
  return (
    <div data-vt="filter-bar" className="flex flex-wrap items-center gap-2 rounded-xl bg-card px-3 py-2.5">
      {children}
    </div>
  )
}
