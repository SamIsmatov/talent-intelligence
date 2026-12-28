import { useId, useRef, useState } from "react"
import { Calendar as CalendarIcon, X } from "lucide-react"
import type { Matcher } from "react-day-picker"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { SNAPSHOT_TIME } from "@/domain/time"
import { formatDay } from "@/lib/format"
import { cn } from "@/lib/utils"
import { dateFromTimestamp, formatIsoDate, parseIsoDate } from "./dateUtils"

export interface PeriodDateButtonProps {
  label: string
  accessibleLabel: string
  value: string
  min?: string
  max?: string
  onChange: (value: string) => void
}

export function PeriodDateButton({
  label,
  accessibleLabel,
  value,
  min,
  max,
  onChange,
}: PeriodDateButtonProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const calendarWrapRef = useRef<HTMLDivElement>(null)
  const triggerId = useId()

  const selected = value ? parseIsoDate(value) : undefined
  const minDate = min ? parseIsoDate(min) : undefined
  const maxDate = max ? parseIsoDate(max) : undefined
  const snapshotToday = dateFromTimestamp(SNAPSHOT_TIME)

  const disabledMatchers: Matcher[] = []
  if (minDate) disabledMatchers.push({ before: minDate })
  if (maxDate) disabledMatchers.push({ after: maxDate })

  const fallbackDay =
    minDate && snapshotToday < minDate
      ? minDate
      : maxDate && snapshotToday > maxDate
        ? maxDate
        : snapshotToday

  return (
    <div className="relative flex min-w-0 items-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              ref={triggerRef}
              id={triggerId}
              type="button"
              variant="outline"
              aria-label={value ? `${accessibleLabel}: ${formatDay(value)}` : accessibleLabel}
              className={cn(
                "h-8 w-full justify-start gap-2 px-2.5 text-sm font-medium active:scale-98",
                value ? "pr-8 text-foreground" : "text-muted-foreground",
              )}
            />
          }
        >
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">{value ? formatDay(value) : label}</span>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={accessibleLabel}
          className="filter-popover w-auto p-0"
          initialFocus={(openType) => {
            if (openType === "touch") return false
            return (
              calendarWrapRef.current?.querySelector<HTMLElement>(
                '[data-focused="true"] button, button[tabindex="0"][data-day]',
              ) ?? true
            )
          }}
          finalFocus={triggerRef}
        >
          <div ref={calendarWrapRef}>
            <Calendar
              mode="single"
              autoFocus
              today={snapshotToday}
              selected={selected}
              defaultMonth={selected ?? fallbackDay}
              disabled={disabledMatchers.length > 0 ? disabledMatchers : undefined}
              onSelect={(day) => {
                onChange(day ? formatIsoDate(day) : "")
                setOpen(false)
              }}
            />
          </div>
          {value && (
            <div className="flex justify-end px-2 py-1.5">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="text-info-text"
                onClick={() => {
                  onChange("")
                  setOpen(false)
                }}
              >
                Clear
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`Clear ${accessibleLabel}`}
          className="absolute right-1 text-muted-foreground hover:text-foreground"
          onClick={() => {
            onChange("")
            setOpen(false)
            triggerRef.current?.focus()
          }}
        >
          <X className="size-3.5" aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}
