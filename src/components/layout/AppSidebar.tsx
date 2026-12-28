import type { MouseEvent } from "react"
import { Moon, PanelLeftClose, PanelLeftOpen, Sun } from "lucide-react"
import { motion } from "motion/react"
import { useLocation } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  useSidebar,
} from "@/components/ui/sidebar"
import { SECTION_GROUPS } from "@/config/sections"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { usePreferencesStore } from "@/store/usePreferencesStore"
import { SidebarFooterButton } from "./SidebarFooterButton"
import { SidebarSearchButton } from "./SidebarSearchButton"
import { SidebarSectionItem } from "./SidebarSectionItem"

export interface AppSidebarProps {
  onOpenSearch: () => void
}

export function AppSidebar({ onOpenSearch }: AppSidebarProps) {
  const { pathname } = useLocation()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const theme = usePreferencesStore((store) => store.theme)
  const sidebarOpen = usePreferencesStore((store) => store.sidebarOpen)
  const toggleTheme = usePreferencesStore((store) => store.toggleTheme)
  const setSidebarOpen = usePreferencesStore((store) => store.setSidebarOpen)

  const collapsed = !isMobile && state === "collapsed"
  const themeLabel = theme === "dark" ? "Light mode" : "Dark mode"
  const collapseLabel = collapsed ? "Expand sidebar" : "Collapse sidebar"

  const handleThemeToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-3 px-2 py-3 pb-3">
        <div className="flex items-center gap-2 overflow-hidden">
          <div
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand text-base font-semibold text-brand-foreground"
          >
            FL
          </div>
          <motion.div
            initial={false}
            animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -8 : 0 }}
            transition={SPRING.snappy}
            aria-hidden={collapsed || undefined}
            className={cn("min-w-0 overflow-hidden whitespace-nowrap", collapsed && "pointer-events-none")}
          >
            <div className="truncate text-base font-semibold leading-tight text-heading">Fabric Labs</div>
            <div className="truncate text-xs text-muted-foreground">Talent intelligence</div>
          </motion.div>
        </div>
        <SidebarSearchButton
          collapsed={collapsed}
          onOpen={() => {
            if (isMobile) setOpenMobile(false)
            onOpenSearch()
          }}
        />
      </SidebarHeader>
      <SidebarContent className="py-1">
        <nav aria-label="Sections" className="flex flex-col gap-2">
          {SECTION_GROUPS.map((group) => (
            <SidebarGroup key={group.label || "core"} className="py-0.5">
              {group.label && (
                <SidebarGroupLabel className="text-muted-foreground">{group.label}</SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.sections.map((section) => {
                    const active = pathname === section.path || pathname.startsWith(`${section.path}/`)
                    return (
                      <SidebarSectionItem
                        key={section.page}
                        section={section}
                        active={active}
                        collapsed={collapsed}
                        onNavigate={() => {
                          if (isMobile) setOpenMobile(false)
                        }}
                      />
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      <SidebarFooter className="pt-4 pb-3">
        <SidebarMenu>
          <SidebarFooterButton
            icon={theme === "dark" ? Sun : Moon}
            label={themeLabel}
            collapsed={collapsed}
            ariaPressed={theme === "dark"}
            onClick={handleThemeToggle}
          />
          {!isMobile && (
            <SidebarFooterButton
              icon={collapsed ? PanelLeftOpen : PanelLeftClose}
              label={collapseLabel}
              collapsed={collapsed}
              ariaExpanded={!collapsed}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            />
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
