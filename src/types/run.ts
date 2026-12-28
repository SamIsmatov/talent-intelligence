import type { Level, RunStatus } from "./vocabulary"

/** One scenario run: a team working one project at one difficulty level. */
export interface Run {
  code: string
  name: string
  status: RunStatus
  start: string
  end: string
  sprintCount: number
  currentSprint: number
  studentCount: number
  /** 0-1, only while running */
  progress: number | null
  daysLeft: number | null
  /** 0-1 */
  goalsMet: number | null
  /** 0-1 */
  predictability: number | null
  facilitatorScore: number | null
  criteriaPercent: number | null
  /** 0-1 */
  attendance: number | null
  kpiIndex: number | null
  project: string
  level: Level
  plannedWeeks: number | null
  title: string
  description: string
  teamCode: string
  ticketCount: number
  unassignedTicketCount: number
}
