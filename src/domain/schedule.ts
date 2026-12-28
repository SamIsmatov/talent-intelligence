import { parseUtc } from "@/lib/format"
import type { Run, Tone } from "@/types"
import { SNAPSHOT_TIME } from "./time"

const DAY_MS = 86_400_000
const PACE_GAP_POINTS = 10

export interface RunSchedule {
  elapsed: number
  progress: number
  label: "On track" | "Behind" | "Ahead"
  tone: Tone
  note: string
}

function clampUnit(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function schedule(run: Run): RunSchedule | null {
  if (run.status !== "active" || run.progress == null) {
    return null
  }
  const startMs = parseUtc(run.start)
  const endMs = parseUtc(run.end) + DAY_MS
  const duration = endMs - startMs
  const elapsed = duration > 0 ? clampUnit((SNAPSHOT_TIME - startMs) / duration) : 1
  const progress = clampUnit(run.progress)
  const donePct = Math.round(progress * 100)
  const elapsedPct = Math.round(elapsed * 100)
  const delta = donePct - elapsedPct
  const label = delta <= -PACE_GAP_POINTS ? "Behind" : delta >= PACE_GAP_POINTS ? "Ahead" : "On track"
  const tone: Tone = label === "Behind" ? "warning" : "success"

  return {
    elapsed,
    progress,
    label,
    tone,
    note: `${donePct}% done · ${elapsedPct}% of time`,
  }
}
