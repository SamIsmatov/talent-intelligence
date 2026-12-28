import { SectionCard } from "@/components/cards/SectionCard"
import { ChatComposer } from "@/components/visuals/ChatComposer"
import { ChatThread } from "@/components/visuals/ChatThread"
import { useChatStore } from "@/store/useChatStore"
import { GREETING_MESSAGE } from "../lib/assistant"

export function AssistantChatCard() {
  const messages = useChatStore((state) => state.messages)
  const ask = useChatStore((state) => state.ask)
  const visibleMessages = messages.length > 0 ? messages : [GREETING_MESSAGE]

  return (
    <SectionCard
      title="Chat"
      info="For HR and the PM. Answers come from the SimLab talent model and say where each fact comes from."
      fill
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <ChatThread messages={visibleMessages} />
        <ChatComposer placeholder="Ask a question" label="Ask" onSend={ask} />
      </div>
    </SectionCard>
  )
}
