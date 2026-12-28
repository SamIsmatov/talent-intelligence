import { useEffect, useRef, useState, type ReactNode } from "react"
import { SwapView } from "@/components/motion/SwapView"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { EdgeHighlight } from "./EdgeHighlight"
import { useEdgeHighlight } from "./useEdgeHighlight"

export interface TabItem<T extends string> {
  value: T
  label: string
}

export interface TabViewProps<T extends string> {
  label: string
  tabs: TabItem<T>[]
  value: T
  onChange: (value: T) => void
  resetKey?: string
  /** the panel scrolls down to the edge of the window, through the page padding */
  toEdge?: boolean
  children?: ReactNode
}

export function TabView<T extends string>({
  label,
  tabs,
  value,
  onChange,
  resetKey,
  toEdge = false,
  children,
}: TabViewProps<T>) {
  const panelRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const activeIndex = tabs.findIndex((tab) => tab.value === value)
  const [nav, setNav] = useState<{ index: number; direction: 1 | -1 }>({
    index: activeIndex,
    direction: 1,
  })

  if (nav.index !== activeIndex) {
    setNav({ index: activeIndex, direction: activeIndex >= nav.index ? 1 : -1 })
  }

  const { ready, size, clipPath } = useEdgeHighlight(listRef, tabRefs, activeIndex, tabs.length, true)

  useEffect(() => {
    panelRef.current?.scrollTo(0, 0)
  }, [value, resetKey])

  function handleValueChange(nextValue: unknown) {
    const match = tabs.find((tab) => tab.value === nextValue)
    if (match && match.value !== value) onChange(match.value)
  }

  return (
    <Tabs
      value={value}
      onValueChange={handleValueChange}
      className="grid min-h-0 w-full min-w-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3"
    >
      <TabsList
        ref={listRef}
        variant="default"
        data-variant="segmented"
        aria-label={label}
        className="relative w-fit max-w-full justify-start gap-1 overflow-x-auto rounded-lg bg-field p-1 group-data-horizontal/tabs:h-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <EdgeHighlight ready={ready} clipPath={clipPath} scrollSize={size} />
        {tabs.map((tab, index) => (
          <TabsTrigger
            key={tab.value}
            ref={(node) => {
              tabRefs.current[index] = node
            }}
            value={tab.value}
            className={cn(
              "relative z-10 h-7 flex-none cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-muted-foreground after:hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none data-active:bg-transparent data-active:text-heading data-active:shadow-none dark:data-active:bg-transparent dark:data-active:text-heading",
              !ready && "data-active:bg-card dark:data-active:bg-card",
            )}
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent
        ref={panelRef}
        value={value}
        className={cn(
          "@container -m-1 min-h-0 min-w-0 p-1 focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring fit:overflow-auto",
          toEdge && "fit:-mb-6 fit:pb-6",
        )}
      >
        <div className="grid min-w-0 grid-cols-1 fit:min-h-full">
          <SwapView viewKey={value} direction={nav.direction} grow>
            {children}
          </SwapView>
        </div>
      </TabsContent>
    </Tabs>
  )
}
