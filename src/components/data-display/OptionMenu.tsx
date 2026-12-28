import { useId, useRef, useState, type KeyboardEvent } from "react"
import { ChevronDown } from "lucide-react"
import { motion, useReducedMotionConfig } from "motion/react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverTrigger } from "@/components/ui/popover"
import { SPRING } from "@/lib/motion"
import { MenuPopup } from "./MenuPopup"
import { OptionLabel } from "./OptionLabel"
import { OptionMenuList } from "./OptionMenuList"
import { nextMenuOptionIndex } from "./optionMenuNavigation"

export interface OptionMenuItem<T extends string> {
  value: T
  label: string
  count?: number
  hint?: string
}

export interface OptionMenuProps<T extends string> {
  label: string
  /** the card title already says what this chooses */
  hideLabel?: boolean
  options: OptionMenuItem<T>[]
  value: T
  onChange: (value: T) => void
}

export function OptionMenu<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
}: OptionMenuProps<T>) {
  const reduced = Boolean(useReducedMotionConfig())
  const menuId = useId()
  const [open, setOpen] = useState(false)
  const selectedIndex = options.findIndex((option) => option.value === value)
  const initialIndex = selectedIndex >= 0 ? selectedIndex : 0
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [roll, setRoll] = useState<{ index: number; direction: 1 | -1 }>({
    index: initialIndex,
    direction: 1,
  })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([])

  if (roll.index !== initialIndex) {
    setRoll({ index: initialIndex, direction: initialIndex >= roll.index ? 1 : -1 })
  }

  const currentLabel = options[selectedIndex]?.label ?? value
  const highlightedIndex = hoveredIndex ?? activeIndex

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)
    if (nextOpen) {
      setActiveIndex(initialIndex)
      setHoveredIndex(null)
    }
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    handleOpenChange(true)
  }

  function selectOption(nextValue: T) {
    onChange(nextValue)
    setOpen(false)
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const nextIndex = nextMenuOptionIndex(event.key, activeIndex, options.length)
    if (nextIndex == null) return
    event.preventDefault()
    setActiveIndex(nextIndex)
    setHoveredIndex(null)
    optionRefs.current[nextIndex]?.focus()
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            ref={triggerRef}
            type="button"
            variant="outline"
            aria-haspopup="listbox"
            onKeyDown={handleTriggerKeyDown}
            className="h-8 max-w-full justify-between gap-2 px-2.5 text-sm font-medium"
          />
        }
      >
        <span className="inline-flex min-w-0 items-baseline gap-1 truncate">
          <span className={hideLabel ? "sr-only" : "shrink-0 text-muted-foreground"}>{label}:</span>
          <OptionLabel valueKey={value} text={currentLabel} direction={roll.direction} />
        </span>
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ rotate: open ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : SPRING.snappy}
          className="inline-flex shrink-0 text-muted-foreground"
        >
          <ChevronDown className="size-4" />
        </motion.span>
      </PopoverTrigger>
      <MenuPopup
        label={label}
        initialFocus={(openType) =>
          openType === "touch" ? false : (optionRefs.current[initialIndex] ?? true)
        }
        finalFocus={triggerRef}
      >
        <OptionMenuList
          menuId={menuId}
          label={label}
          options={options}
          value={value}
          activeIndex={activeIndex}
          highlightedIndex={highlightedIndex}
          optionRefs={optionRefs}
          onSelect={selectOption}
          onFocusIndex={setActiveIndex}
          onHoverIndex={setHoveredIndex}
          onKeyDown={handleListKeyDown}
        />
      </MenuPopup>
    </Popover>
  )
}
