import { Pressable } from "@/components/motion/Pressable"

export interface SuggestionListProps {
  suggestions: string[]
  onSelect: (text: string) => void
}

/** Clickable sample questions stacked vertically. */
export function SuggestionList({ suggestions, onSelect }: SuggestionListProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {suggestions.map((suggestion) => (
        <Pressable key={suggestion}>
          <button
            type="button"
            onClick={() => onSelect(suggestion)}
            className="w-full cursor-pointer rounded-lg bg-field px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:bg-field-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {suggestion}
          </button>
        </Pressable>
      ))}
    </div>
  )
}
