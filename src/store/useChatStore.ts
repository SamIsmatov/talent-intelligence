import { create } from "zustand"

export interface ChatMessage {
  id: number
  author: "user" | "assistant"
  text: string
  note?: string
}

interface ChatState {
  messages: ChatMessage[]
  ask: (question: string) => void
}

let nextMessageId = 1

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  ask: (question) => {
    const trimmed = question.trim()
    if (!trimmed) return
    set((state) => ({
      messages: [
        ...state.messages,
        { id: nextMessageId++, author: "user", text: trimmed },
        {
          id: nextMessageId++,
          author: "assistant",
          text: "The data agent is not connected in this preview, so I can't answer yet.",
          note: "Once connected, the answer will come from the SimLab talent model.",
        },
      ],
    }))
  },
}))
