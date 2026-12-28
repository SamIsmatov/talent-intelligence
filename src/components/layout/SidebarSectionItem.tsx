import { useContext, useState } from "react"
import { motion } from "motion/react"
import { NavLink, useLocation } from "react-router-dom"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { TravelHighlight } from "@/components/motion/TravelHighlight"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import type { Section } from "@/config/sections"
import { SPRING } from "@/lib/motion"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import { useOpenBlockerCount } from "./useOpenBlockerCount"
import { NavigationPreloadContext } from "./NavigationPreloadContext"

export interface SidebarSectionItemProps {
  section: Section
  active: boolean
  collapsed: boolean
  onNavigate: () => void
}

export function SidebarSectionItem({ section, active, collapsed, onNavigate }: SidebarSectionItemProps) {
  const { pathname } = useLocation()
  const preload = useContext(NavigationPreloadContext)
  const openBlockerCount = useOpenBlockerCount()
  const [hovered, setHovered] = useState(false)

  const Icon = section.icon
  const showBlockers = section.page === "issues" && openBlockerCount > 0
  const accessibleLabel = showBlockers
    ? `${section.title}, ${openBlockerCount} open ${openBlockerCount === 1 ? "blocker" : "blockers"}`
    : section.title

  const handleWarmup = () => preload(section.path)

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active}
        tooltip={accessibleLabel}
        onMouseEnter={() => {
          setHovered(true)
          handleWarmup()
        }}
        onMouseLeave={() => setHovered(false)}
        onFocus={handleWarmup}
        className={cn(
          "sidebar-sliding-btn relative isolate active:scale-98 data-active:bg-transparent",
          collapsed && "h-8!",
        )}
        render={
          <NavLink
            to={section.path}
            viewTransition={pathname !== section.path}
            aria-label={accessibleLabel}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
          />
        }
      >
        {active && <TravelHighlight id="sidebar-active" className="rounded-md bg-sidebar-accent" />}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={hovered ? { scale: 1.12, rotate: -6 } : { scale: 1, rotate: 0 }}
          transition={SPRING.snappy}
          className="relative z-10 inline-flex shrink-0 items-center justify-center"
        >
          <Icon
            className={cn(
              "size-4 shrink-0 transition-colors",
              active ? "text-primary" : "text-muted-foreground",
            )}
            aria-hidden="true"
          />
        </motion.span>
        <motion.span
          initial={false}
          animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
          transition={SPRING.snappy}
          aria-hidden={collapsed || undefined}
          className={cn("relative z-10 truncate", collapsed && "pointer-events-none")}
        >
          {section.title}
        </motion.span>
        {showBlockers && !collapsed && (
          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 ml-auto shrink-0 text-xs font-semibold tabular-nums",
              TONE_CLASSES.danger.text,
            )}
          >
            <AnimatedNumber value={openBlockerCount} />
          </span>
        )}
        {showBlockers && collapsed && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1.5 right-1.5 z-10 size-1.5 rounded-full",
              TONE_CLASSES.danger.solid,
            )}
          />
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
