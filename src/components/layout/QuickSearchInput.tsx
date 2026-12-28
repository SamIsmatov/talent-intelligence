import type { KeyboardEvent, RefObject } from "react"
import { Search } from "lucide-react"

export interface QuickSearchInputProps {
  inputRef: RefObject<HTMLInputElement | null>
  listId: string
  activeDescendant?: string
  query: string
  count: number
  onQueryChange: (value: string) => void
  onKeyDown: (event: KeyboardEvent) => void
}

export function QuickSearchInput({
  inputRef,
  listId,
  activeDescendant,
  query,
  count,
  onQueryChange,
  onKeyDown,
}: QuickSearchInputProps) {
  return (
    <div className="flex h-11 items-center gap-2 px-2.5">
      <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search students, teams, scenarios and pages"
        aria-expanded={true}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeDescendant}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Search students, teams, scenarios, pages..."
        className="h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
      />
      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-field px-2 text-xs font-medium text-muted-foreground tabular-nums">
        {count}
      </span>
    </div>
  )
}
