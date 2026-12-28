import { useEffect, useRef } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Text } from "@/components/text/Text"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface ChatMessage {
  id: number
  author: "user" | "assistant"
  text: string
  note?: string
}

export interface ChatThreadProps {
  messages: ChatMessage[]
}

/** Scrollable message feed that stays pinned to the newest message. */
export function ChatThread({ messages }: ChatThreadProps) {
  const listRef = useRef<HTMLDivElement>(null)
  const mountedCountRef = useRef<number | null>(null)
  const reduced = Boolean(useReducedMotion())

  useEffect(() => {
    const element = listRef.current
    if (!element) return
    const isInitial = mountedCountRef.current == null
    mountedCountRef.current = messages.length
    if (isInitial || reduced) {
      element.scrollTop = element.scrollHeight
    } else {
      element.scrollTo({ top: element.scrollHeight, behavior: "smooth" })
    }
  }, [messages.length, reduced])

  return (
    <div
      ref={listRef}
      className="-mx-1 flex min-h-56 flex-1 flex-col gap-3 overflow-x-hidden overflow-y-auto px-1"
    >
      <AnimatePresence initial={false}>
        {messages.map((message) => {
          const isUser = message.author === "user"
          const initial = reduced
            ? false
            : isUser
              ? { opacity: 0, y: 20, scale: 0.94 }
              : { opacity: 0, scale: 0.85, y: 6 }
          const transition = reduced
            ? { duration: 0 }
            : isUser
              ? SPRING.snappy
              : { ...SPRING.smooth, delay: 0.08 }

          return (
            <motion.div
              key={message.id}
              initial={initial}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={transition}
              style={{ transformOrigin: isUser ? "bottom right" : "bottom left" }}
              className={cn(
                "max-w-4/5 rounded-xl px-3 py-2 text-base break-words",
                isUser ? "self-end bg-accent text-accent-foreground" : "self-start bg-muted text-foreground",
              )}
            >
              <div>{message.text}</div>
              {message.note && (
                <div className="mt-1">
                  <Text variant="caption" as="span">
                    {message.note}
                  </Text>
                </div>
              )}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
