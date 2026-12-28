import { useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { MotionList } from "@/components/motion/MotionList"
import { SPRING } from "@/lib/motion"
import type { FilterKey, Filters } from "@/types"
import { FilterChip } from "./FilterChip"
import { formatFilterChipText } from "./filterFormat"

export interface FilterChipsRowProps {
  activeKeys: FilterKey[]
  filters: Filters
  onResetKey: (key: FilterKey) => void
}

export function FilterChipsRow({ activeKeys, filters, onResetKey }: FilterChipsRowProps) {
  const innerRef = useRef<HTMLDivElement>(null)
  const [measuredHeight, setMeasuredHeight] = useState<number | "auto">(() =>
    activeKeys.length > 0 ? "auto" : 0,
  )

  useEffect(() => {
    const node = innerRef.current
    if (!node || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => {
      setMeasuredHeight(node.offsetHeight)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const hasChips = activeKeys.length > 0

  return (
    <motion.div
      initial={false}
      animate={{ height: hasChips ? measuredHeight : 0, opacity: hasChips ? 1 : 0 }}
      transition={SPRING.smooth}
      className="overflow-hidden"
    >
      <div ref={innerRef} className="pt-2">
        <MotionList
          as="div"
          items={activeKeys}
          itemKey={(key: FilterKey) => key}
          className="flex flex-wrap items-center gap-1.5"
          render={(key: FilterKey) => (
            <FilterChip label={formatFilterChipText(key, filters)} onRemove={() => onResetKey(key)} />
          )}
        />
      </div>
    </motion.div>
  )
}
