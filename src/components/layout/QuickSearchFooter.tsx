const HINTS = [
  { key: "↑↓", label: "move" },
  { key: "↵", label: "open" },
  { key: "esc", label: "close" },
]

export function QuickSearchFooter() {
  return (
    <div aria-hidden="true" className="flex h-8 items-center gap-3 px-2.5 text-xs text-muted-foreground">
      {HINTS.map((hint) => (
        <span key={hint.label} className="inline-flex items-center gap-1">
          <kbd className="rounded-md bg-field px-1.5 py-0.5 text-xs font-medium text-foreground">
            {hint.key}
          </kbd>
          <span>{hint.label}</span>
        </span>
      ))}
    </div>
  )
}
