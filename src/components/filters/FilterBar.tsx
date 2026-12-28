import { useRef, useState, type ReactNode } from "react"
import { SlidersHorizontal } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { AnimatedNumber } from "@/components/motion/AnimatedNumber"
import { Button } from "@/components/ui/button"
import { PAGE_FILTERS } from "@/config/pageFilters"
import { isFilterSet, resetFilter } from "@/domain/filters"
import { SPRING } from "@/lib/motion"
import { TONE_CLASSES } from "@/lib/tones"
import { cn } from "@/lib/utils"
import { usePageFilters } from "@/store/usePageFilters"
import type { FilterKey, PageKey } from "@/types"
import { FilterChipsRow } from "./FilterChipsRow"
import { FilterControl } from "./FilterControl"
import { FilterPanel } from "./FilterPanel"
import { QuickFilterButton } from "./QuickFilterButton"
import { RollingSummary } from "./RollingSummary"
import { applyFilterPatch } from "./filterFormat"

export interface FilterBarProps {
  page: PageKey
  summary?: string
  /** extra controls of the page, such as sorting */
  children?: ReactNode
}

export function FilterBar({ page, summary, children }: FilterBarProps) {
  const [panelOpen, setPanelOpen] = useState(false)
  const filtersButtonRef = useRef<HTMLButtonElement>(null)
  const config = PAGE_FILTERS[page]
  const { filters, setFilter, reset } = usePageFilters(page)

  if (config.all.length === 0) return null

  const hasSearch = config.all.includes("search")
  const quickOtherKeys = config.quick.filter((key) => key !== "search")
  const activeKeys = config.all.filter((key) => isFilterSet(key, filters))
  const activeCount = activeKeys.length
  const handleResetKey = (key: FilterKey) => applyFilterPatch(resetFilter(key), setFilter)

  return (
    <div data-vt="filter-bar" className="flex flex-col rounded-xl bg-card px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {hasSearch && (
          <FilterControl
            filterKey="search"
            filters={filters}
            onChange={setFilter}
            className="min-w-36 flex-1 md:w-52 md:flex-none"
          />
        )}
        {quickOtherKeys.length > 0 && (
          <div className="hidden md:flex md:flex-wrap md:items-center md:gap-2">
            {quickOtherKeys.map((key) => (
              <QuickFilterButton
                key={key}
                filterKey={key}
                filters={filters}
                onChange={setFilter}
                onResetKey={handleResetKey}
              />
            ))}
          </div>
        )}
        <Button
          ref={filtersButtonRef}
          type="button"
          variant="outline"
          aria-expanded={panelOpen}
          aria-label={activeCount > 0 ? `Filters, ${activeCount} active` : "Filters"}
          onClick={() => setPanelOpen(true)}
          className="h-8 gap-1.5 px-2.5 active:scale-98"
        >
          <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden="true" />
          <span>Filters</span>
          <AnimatePresence initial={false}>
            {activeCount > 0 && (
              <motion.span
                key="active-count"
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={SPRING.snappy}
                aria-hidden="true"
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-md px-1 text-xs font-semibold tabular-nums",
                  TONE_CLASSES.info.soft,
                )}
              >
                <AnimatedNumber value={activeCount} />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
        {children}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {summary && (
            <RollingSummary text={summary} className="text-sm text-muted-foreground tabular-nums" />
          )}
          {activeCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={reset}
              className="text-info-text active:scale-98"
            >
              Clear all
            </Button>
          )}
        </div>
      </div>
      <FilterChipsRow activeKeys={activeKeys} filters={filters} onResetKey={handleResetKey} />
      <FilterPanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        page={page}
        filters={filters}
        summary={summary}
        activeCount={activeCount}
        onChange={setFilter}
        onResetKey={handleResetKey}
        onResetAll={reset}
        returnFocusRef={filtersButtonRef}
      />
    </div>
  )
}
