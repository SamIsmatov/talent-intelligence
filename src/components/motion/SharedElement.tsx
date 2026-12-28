import type { ReactNode } from "react"
import { useReducedMotionConfig } from "motion/react"
import { cn } from "@/lib/utils"

export interface SharedElementProps {
  name: string
  active: boolean
  children: ReactNode
  className?: string
}

const DISPLAY_PATTERN = /\b(?:block|inline-block|flex|inline-flex|grid|inline-grid)\b/

export function SharedElement({ name, active, children, className }: SharedElementProps) {
  const reduced = Boolean(useReducedMotionConfig())
  const hasDisplay = Boolean(className && DISPLAY_PATTERN.test(className))

  return (
    <span
      className={cn(!hasDisplay && "inline-block", className)}
      style={active && !reduced ? { viewTransitionName: name } : undefined}
    >
      {children}
    </span>
  )
}
