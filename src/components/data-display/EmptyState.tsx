import type { ReactNode } from "react"

export interface EmptyStateProps {
  children: ReactNode
}

export function EmptyState({ children }: EmptyStateProps) {
  return <div className="px-3 py-3 text-center text-sm text-muted-foreground">{children}</div>
}
