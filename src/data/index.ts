import type { Run, Snapshot, Student } from "@/types"
import { readSnapshot, type ReadData } from "./snapshot"

// Filled once by `loadSnapshot`. Pages and `domain` are only imported after that (see app/router.ts),
// so they can read these as plain values.
export let snapshot: Snapshot
export let runsByCode: Record<string, Run> = {}
export let studentsById: Record<string, Student> = {}

let pending: Promise<void> | null = null

export function loadSnapshot(read?: ReadData): Promise<void> {
  pending ??= readSnapshot(read).then(
    (loaded) => {
      snapshot = loaded
      runsByCode = Object.fromEntries(loaded.runs.map((run) => [run.code, run]))
      studentsById = Object.fromEntries(loaded.students.map((student) => [student.id, student]))
    },
    (error) => {
      pending = null
      throw error
    },
  )
  return pending
}
