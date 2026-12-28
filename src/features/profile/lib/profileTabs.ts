export type ProfileTabKey = "overview" | "skills" | "history" | "tech" | "comm" | "feedback"

export const PROFILE_TABS: { value: ProfileTabKey; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "skills", label: "Skills" },
  { value: "history", label: "History" },
  { value: "tech", label: "Technical" },
  { value: "comm", label: "Communication" },
  { value: "feedback", label: "Feedback" },
]

export function isProfileTabKey(value: string): value is ProfileTabKey {
  return PROFILE_TABS.some((tab) => tab.value === value)
}
