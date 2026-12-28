import { useId, useMemo, useRef, useState } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { motion, useReducedMotionConfig } from "motion/react"
import { useLocation, useNavigate } from "react-router-dom"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useViewStore } from "@/store/useViewStore"
import { QuickSearchFooter } from "./QuickSearchFooter"
import { QuickSearchInput } from "./QuickSearchInput"
import { QuickSearchRow } from "./QuickSearchRow"
import {
  buildQuickSearchItems,
  SEARCH_ROW_STRIDE,
  useQuickSearchList,
  type QuickSearchItem,
} from "./quickSearch"

export interface QuickSearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const INSTANT = { duration: 0 } as const

export function QuickSearchDialog({ open, onOpenChange }: QuickSearchDialogProps) {
  const uid = useId()
  const reduced = Boolean(useReducedMotionConfig())
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const setView = useViewStore((state) => state.set)
  const inputRef = useRef<HTMLInputElement>(null)
  const [navigating, setNavigating] = useState(false)

  const items = useMemo(() => buildQuickSearchItems(), [])

  function selectItem(item: QuickSearchItem) {
    setNavigating(true)
    if (item.scenarioKey) {
      setView({ scenarioKey: item.scenarioKey })
    }
    onOpenChange(false)
    navigate(item.path, { viewTransition: pathname !== item.path })
  }

  const {
    query,
    updateQuery,
    reset,
    results,
    activeId,
    activeIndex,
    glides,
    listRef,
    handlePointerMove,
    handleKeyDown,
  } = useQuickSearchList(items, selectItem)

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setNavigating(false)
        onOpenChange(nextOpen)
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) reset()
      }}
      modal
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          className={cn(
            "fixed inset-0 z-50 bg-background/60 backdrop-blur-xs",
            !navigating &&
              "transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0",
          )}
        />
        <DialogPrimitive.Popup
          initialFocus={inputRef}
          aria-label="Quick search"
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex w-full max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-popover p-2 text-popover-foreground shadow-lg outline-none",
            !navigating &&
              "transition duration-200 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0",
          )}
        >
          <DialogPrimitive.Title className="sr-only">Quick search</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Search students, teams, scenarios and pages.
          </DialogPrimitive.Description>
          <QuickSearchInput
            inputRef={inputRef}
            listId={`${uid}-list`}
            activeDescendant={activeId ? `${uid}-${activeId}` : undefined}
            query={query}
            count={results.length}
            onQueryChange={updateQuery}
            onKeyDown={handleKeyDown}
          />
          <div className="relative h-72">
            <ul
              ref={listRef}
              id={`${uid}-list`}
              role="listbox"
              aria-label="Search results"
              onMouseDown={(event) => event.preventDefault()}
              className="absolute inset-0 flex flex-col gap-1 overflow-y-auto overscroll-contain px-1 py-1"
            >
              <motion.li
                role="presentation"
                aria-hidden="true"
                initial={false}
                animate={{
                  y: Math.max(0, activeIndex) * SEARCH_ROW_STRIDE,
                  opacity: activeIndex < 0 ? 0 : 1,
                }}
                transition={{ y: glides && !reduced ? SPRING.morph : INSTANT, opacity: INSTANT }}
                className="pointer-events-none absolute inset-x-1 top-1 h-9 rounded-lg bg-field"
              />
              {results.map((item, index) => (
                <QuickSearchRow
                  key={item.id}
                  item={item}
                  rowId={`${uid}-${item.id}`}
                  index={index}
                  active={item.id === activeId}
                  onPointerMove={handlePointerMove}
                  onSelect={selectItem}
                />
              ))}
            </ul>
            {results.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                No matching results
              </div>
            )}
          </div>
          <QuickSearchFooter />
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
