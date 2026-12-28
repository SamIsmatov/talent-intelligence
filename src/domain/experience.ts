import { runsByCode } from "@/data"
import type { Student, StudentRun, Track, TrackWork } from "@/types"
import { runTitle } from "./runs"

export const EXPERIENCE_MIN_TICKETS = 3

export const TRACKS: Track[] = ["Data engineering", "Analytics & BI", "Whole team"]

const EMPTY_TRACK_WORK: TrackWork = { tickets: 0, points: 0, areas: {} }

export function trackWork(student: Student, track: Track): TrackWork {
  return student.work[track] ?? EMPTY_TRACK_WORK
}

function sortedAreas(work: TrackWork): [string, number][] {
  return Object.entries(work.areas).sort((first, second) => second[1] - first[1])
}

export function areaCounts(work: TrackWork): string {
  return sortedAreas(work)
    .map(([area, count]) => `${area} ${count}`)
    .join(", ")
}

export function areaNames(work: TrackWork): string {
  return sortedAreas(work)
    .map(([area]) => area)
    .join(", ")
}

function aiScenarioRuns(student: Student): StudentRun[] {
  return student.history.filter((entry) => {
    const run = runsByCode[entry.runCode]
    return run ? /\bAI\b/.test(run.level) || /\bAI\b/.test(run.project) : false
  })
}

export function experienceOf(
  student: Student,
): { label: "Engineering" | "Analytics" | "AI"; evidence: string }[] {
  const items: { label: "Engineering" | "Analytics" | "AI"; evidence: string }[] = []
  const engineeringWork = trackWork(student, "Data engineering")
  if (engineeringWork.tickets >= EXPERIENCE_MIN_TICKETS) {
    items.push({
      label: "Engineering",
      evidence: `Data engineering work: ${areaNames(engineeringWork)}`,
    })
  }
  const analyticsWork = trackWork(student, "Analytics & BI")
  if (analyticsWork.tickets >= EXPERIENCE_MIN_TICKETS) {
    items.push({
      label: "Analytics",
      evidence: `Analytics & BI work: ${areaNames(analyticsWork)}`,
    })
  }
  const aiRuns = aiScenarioRuns(student)
  if (aiRuns.length > 0) {
    items.push({
      label: "AI",
      evidence: `AI scenario: ${aiRuns.map((entry) => runTitle(entry.runCode)).join(", ")}`,
    })
  }
  return items
}
