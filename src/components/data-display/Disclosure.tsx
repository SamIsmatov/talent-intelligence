import { useState, type ReactNode } from "react"
import { ChevronRight } from "lucide-react"
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { SPRING } from "@/lib/motion"
import { SurfaceContext } from "./surface"

export interface DisclosureProps {
  title: string
  defaultOpen?: boolean
  children?: ReactNode
}

export function Disclosure({ title, defaultOpen = false, children }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)
  const reduced = Boolean(useReducedMotionConfig())

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg bg-muted px-3 py-2.5">
      <CollapsibleTrigger className="group flex w-full cursor-pointer items-center gap-1.5 text-left text-sm font-semibold text-heading focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ rotate: open ? 90 : 0 }}
          transition={reduced ? { duration: 0 } : SPRING.snappy}
          className="inline-flex shrink-0 text-muted-foreground"
        >
          <ChevronRight className="size-4" />
        </motion.span>
        <span>{title}</span>
      </CollapsibleTrigger>
      <AnimatePresence initial={false}>
        {open && (
          <CollapsibleContent
            key="content"
            keepMounted
            render={({ hidden: _hidden, ...panelProps }) => <div {...panelProps} />}
          >
            <motion.div
              initial={reduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
              transition={reduced ? { duration: 0 } : SPRING.smooth}
              className="overflow-hidden"
            >
              <motion.div
                initial={reduced ? false : { y: -8 }}
                animate={{ y: 0 }}
                exit={reduced ? undefined : { y: -8 }}
                transition={reduced ? { duration: 0 } : SPRING.smooth}
                className="pt-2"
              >
                <SurfaceContext value="muted">{children}</SurfaceContext>
              </motion.div>
            </motion.div>
          </CollapsibleContent>
        )}
      </AnimatePresence>
    </Collapsible>
  )
}
