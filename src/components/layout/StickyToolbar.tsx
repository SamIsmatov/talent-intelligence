import type { ReactNode } from "react"

export interface StickyToolbarProps {
  children: ReactNode
}

/** Keeps the filters of a page in reach while the page scrolls under them. */
export function StickyToolbar({ children }: StickyToolbarProps) {
  return (
    <div className="sticky top-0 z-20 -mx-4 -my-2 shrink-0 bg-background px-4 py-2 md:-mx-6 md:px-6">
      {children}
    </div>
  )
}
