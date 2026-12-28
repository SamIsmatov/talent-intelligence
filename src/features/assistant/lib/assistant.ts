import { snapshot } from "@/data"
import { INDEX_WEIGHT_LABEL } from "@/domain/scoring"
import type { ChatMessage } from "@/store/useChatStore"

export const GREETING_MESSAGE: ChatMessage = {
  id: 0,
  author: "assistant",
  text: "Ask me about students, teams or scenarios.",
  note: "Preview: not connected yet.",
}

export const SUGGESTED_QUESTIONS: string[] = [
  "Who is close to Proficient, and what is missing?",
  "Who should retake a scenario?",
  "Who has analytics experience and scores over 70?",
  "Compare T02 and T03 on technical skills.",
  "Which scenarios wait for marks?",
  "How did the project managers do?",
]

export const HOW_IT_WORKS_POINTS: string[] = [
  "Each user sees only what they may see.",
  `Same rules as these pages: ${INDEX_WEIGHT_LABEL.facilitator} facilitator + ${INDEX_WEIGHT_LABEL.index} index, pass at ${snapshot.passMark}.`,
  "Missing evidence is never shown as a low score.",
]
