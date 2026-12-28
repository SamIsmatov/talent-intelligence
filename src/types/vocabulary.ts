export type Level = "Easy" | "Medium" | "Hard" | "AI"
export type RunStatus = "planned" | "active" | "completed" | "on_hold"
export type Readiness = "Proficient" | "Near Proficient" | "In Development" | "Insufficient Evidence"
export type SkillGroup = "Technical" | "Problem solving" | "Comm & Collab" | "Own & Adapt"
export type Track = "Data engineering" | "Analytics & BI" | "Whole team"
export type Role = "engineer" | "pm_technical" | "pm_non_technical"
export type KpiCode = string
/** Meaning of a colour. Every coloured element picks one of these; see src/lib/tones.ts. */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "teal" | "purple"
