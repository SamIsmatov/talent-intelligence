import type { ComponentProps, ReactNode } from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { motion, useReducedMotionConfig } from "motion/react"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

type PopupProps = ComponentProps<typeof PopoverPrimitive.Popup>

export interface MenuPopupProps {
  label: string
  initialFocus: PopupProps["initialFocus"]
  finalFocus: PopupProps["finalFocus"]
  children: ReactNode
}

/** Floating list that grows out of its button. */
export function MenuPopup({ label, initialFocus, finalFocus, children }: MenuPopupProps) {
  const reduced = Boolean(useReducedMotionConfig())

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner align="start" side="bottom" sideOffset={4} className="isolate z-50">
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          aria-label={label}
          initialFocus={initialFocus}
          finalFocus={finalFocus}
          className={cn(
            "z-50 w-72 origin-(--transform-origin) outline-hidden",
            !reduced && "duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          )}
        >
          <motion.div
            style={{ transformOrigin: "var(--transform-origin)" }}
            initial={reduced ? false : { opacity: 0, scale: 0.94, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : SPRING.snappy}
            className="flex flex-col rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md"
          >
            {children}
          </motion.div>
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}
