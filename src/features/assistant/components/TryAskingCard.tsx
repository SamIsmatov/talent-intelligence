import { SectionCard } from "@/components/cards/SectionCard"
import { SuggestionList } from "@/components/visuals/SuggestionList"
import { useChatStore } from "@/store/useChatStore"
import { SUGGESTED_QUESTIONS } from "../lib/assistant"

export function TryAskingCard() {
  const ask = useChatStore((state) => state.ask)

  return (
    <SectionCard title="Try asking">
      <SuggestionList suggestions={SUGGESTED_QUESTIONS} onSelect={ask} />
    </SectionCard>
  )
}
