import { useState, type MouseEvent } from "react"
import type { LucideIcon } from "lucide-react"
import { motion } from "motion/react"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SidebarFooterButtonProps {
  icon: LucideIcon
  label: string
  collapsed: boolean
  ariaPressed?: boolean
  ariaExpanded?: boolean
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
}

export function SidebarFooterButton({
  icon: Icon,
  label,
  collapsed,
  ariaPressed,
  ariaExpanded,
  onClick,
}: SidebarFooterButtonProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={label}
        aria-label={label}
        aria-pressed={ariaPressed}
        aria-expanded={ariaExpanded}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn("sidebar-sliding-btn active:scale-98", collapsed && "h-8!")}
      >
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={hovered ? { scale: 1.12, rotate: -6 } : { scale: 1, rotate: 0 }}
          transition={SPRING.snappy}
          className="inline-flex shrink-0 items-center justify-center"
        >
          <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </motion.span>
        <motion.span
          initial={false}
          animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
          transition={SPRING.snappy}
          aria-hidden={collapsed || undefined}
          className={cn("truncate", collapsed && "pointer-events-none")}
        >
          {label}
        </motion.span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
