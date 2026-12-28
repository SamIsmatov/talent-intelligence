import type { Readiness, RunStatusLabel, SkillGroup, Tone } from "@/types"

interface ToneClasses {
  /** pill or panel: soft background, readable text, matching border */
  soft: string
  /** text only */
  text: string
  /** small solid mark: dot, bar fill */
  solid: string
}

export const TONE_CLASSES: Record<Tone, ToneClasses> = {
  neutral: {
    soft: "bg-neutral-soft text-neutral-text",
    text: "text-neutral-text",
    solid: "bg-neutral",
  },
  info: { soft: "bg-info-soft text-info-text", text: "text-info-text", solid: "bg-info" },
  success: {
    soft: "bg-success-soft text-success-text",
    text: "text-success-text",
    solid: "bg-success",
  },
  warning: {
    soft: "bg-warning-soft text-warning-text",
    text: "text-warning-text",
    solid: "bg-warning",
  },
  danger: {
    soft: "bg-danger-soft text-danger-text",
    text: "text-danger-text",
    solid: "bg-danger",
  },
  teal: { soft: "bg-teal-soft text-teal-text", text: "text-teal-text", solid: "bg-teal" },
  purple: {
    soft: "bg-purple-soft text-purple-text",
    text: "text-purple-text",
    solid: "bg-purple",
  },
}

/** CSS colour for SVG marks (charts), which cannot use classes. */
export const TONE_COLOR: Record<Tone, string> = {
  neutral: "var(--neutral)",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  teal: "var(--teal)",
  purple: "var(--purple)",
}

/** Fixed order for charts with several unrelated series. Never cycle or reorder it. */
export const SERIES_TONES: Tone[] = ["info", "teal", "purple", "warning"]

export const READINESS_TONE: Record<Readiness, Tone> = {
  Proficient: "success",
  "Near Proficient": "info",
  "In Development": "warning",
  "Insufficient Evidence": "neutral",
}

export const RUN_STATUS_TONE: Record<RunStatusLabel, Tone> = {
  Planned: "teal",
  Running: "info",
  Completed: "success",
  "On Hold": "warning",
}

export const GROUP_SHORT_LABEL: Record<SkillGroup, string> = {
  Technical: "Tech",
  "Problem solving": "Problem",
  "Comm & Collab": "Comm",
  "Own & Adapt": "Own",
}

/** Score bands used by every score in the app; the band follows the rounded number shown. */
export function scoreTone(score: number | null): Tone {
  if (score == null) return "neutral"
  const shown = Math.round(score)
  if (shown < 50) return "danger"
  return shown >= 75 ? "success" : "info"
}
