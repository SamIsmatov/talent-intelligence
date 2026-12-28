import { useRef } from "react"
import { X } from "lucide-react"
import { motion, useReducedMotionConfig } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface FieldChipProps {
  field: string
  placed: boolean
  /** id of the well under the pointer, or null */
  onDrop: (wellId: string | null) => void
  onPress?: () => void
  onRemove?: () => void
}

function wellAt(event: MouseEvent | TouchEvent | PointerEvent): string | null {
  const point = "changedTouches" in event ? event.changedTouches[0] : event
  // The well itself, not the parent of the dragged chip, which is still the old well.
  const well = document
    .elementsFromPoint(point.clientX, point.clientY)
    .find((element) => element instanceof HTMLElement && element.dataset.well)
  return well instanceof HTMLElement ? (well.dataset.well ?? null) : null
}

/** A field that can be dragged between wells. It travels to its new place by itself. */
export function FieldChip({ field, placed, onDrop, onPress, onRemove }: FieldChipProps) {
  const reduced = Boolean(useReducedMotionConfig())
  // Letting go of a dragged chip also fires a click, which must not count as a press.
  const dragged = useRef(false)

  return (
    <motion.div
      layout={!reduced}
      layoutId={reduced ? undefined : `field-${field}`}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 50 }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING.morph}
      onPointerDownCapture={() => {
        dragged.current = false
      }}
      onDragStart={() => {
        dragged.current = true
      }}
      onDragEnd={(event) => onDrop(wellAt(event))}
      className={cn(
        "relative inline-flex h-8 cursor-grab touch-none items-center rounded-lg text-sm font-medium select-none active:cursor-grabbing",
        placed ? "bg-primary text-primary-foreground" : "bg-field text-foreground hover:bg-field-hover",
      )}
    >
      {onPress ? (
        <button
          type="button"
          onClick={() => {
            if (!dragged.current) onPress()
          }}
          aria-label={`Add ${field}`}
          className="h-full cursor-pointer rounded-lg px-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {field}
        </button>
      ) : (
        <span className="px-3">{field}</span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${field}`}
          className="mr-1 grid size-6 cursor-pointer place-items-center rounded-md opacity-80 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-none"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </motion.div>
  )
}
