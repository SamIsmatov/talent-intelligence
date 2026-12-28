import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

export interface IconFactProps {
  icon: LucideIcon
  children: ReactNode
}

export function IconFact({ icon: Icon, children }: IconFactProps) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      <span>{children}</span>
    </span>
  )
}
