import { useState } from "react"
import { Search } from "lucide-react"
import { motion } from "motion/react"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface SidebarSearchButtonProps {
  collapsed: boolean
  onOpen: () => void
}

function getShortcutHint(): string {
  if (typeof navigator !== "undefined" && /Mac|iPhone|iPad/i.test(navigator.platform)) {
    return "⌘K"
  }
  return "Ctrl K"
}

export function SidebarSearchButton({ collapsed, onOpen }: SidebarSearchButtonProps) {
  const [hovered, setHovered] = useState(false)
  const shortcut = getShortcutHint()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip={`Quick search (${shortcut})`}
          aria-label="Quick search"
          onClick={onOpen}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className={cn(
            "sidebar-sliding-btn h-8 rounded-lg bg-field text-muted-foreground hover:bg-field-hover hover:text-foreground active:scale-98",
            collapsed && "h-8!",
          )}
        >
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={hovered ? { scale: 1.12, rotate: -6 } : { scale: 1, rotate: 0 }}
            transition={SPRING.snappy}
            className="inline-flex shrink-0 items-center justify-center"
          >
            <Search className="size-4 shrink-0" aria-hidden="true" />
          </motion.span>
          <motion.span
            initial={false}
            animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
            transition={SPRING.snappy}
            aria-hidden={collapsed || undefined}
            className={cn(
              "flex min-w-0 flex-1 items-center justify-between gap-2 overflow-hidden",
              collapsed && "pointer-events-none",
            )}
          >
            <span className="truncate text-sm">Quick search...</span>
            <kbd className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
              {shortcut}
            </kbd>
          </motion.span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
