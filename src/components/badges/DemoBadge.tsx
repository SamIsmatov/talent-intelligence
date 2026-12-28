import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"

export interface DemoBadgeProps {
  children?: ReactNode
}

export function DemoBadge({ children = "DEMO" }: DemoBadgeProps) {
  return (
    <Badge
      variant="outline"
      className="h-5 rounded-md bg-demo px-1.5 text-xs font-semibold tracking-wider text-demo-text"
    >
      {children}
    </Badge>
  )
}
